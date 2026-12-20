-- =====================================================================
-- Butter & Banana: placing an order
-- Runs in the Supabase SQL Editor, after schema.sql.
--
-- Customers can't insert into orders directly (no INSERT policy).
-- They call this function instead. It runs as one transaction:
-- if anything fails, nothing is saved and no stock is taken.
-- =====================================================================

create or replace function public.place_order(items jsonb, delivery jsonb)
returns uuid
language plpgsql
security definer          -- runs with the owner's rights, so it can write orders and stock
set search_path = ''      -- safer with security definer: ignores the caller's search_path
as $$
declare
  buyer uuid := auth.uid();
  new_order_id uuid;
  item record;
  bought_name text;
  bought_price numeric(10, 2);
  left_in_stock integer;
  total numeric(10, 2) := 0;
begin
  -- 1. Who is ordering, and is the request complete?
  if buyer is null then
    raise exception 'Please sign in to place an order.';
  end if;

  if jsonb_typeof(items) is distinct from 'array' or jsonb_array_length(items) = 0 then
    raise exception 'Your cart is empty.';
  end if;

  if coalesce(trim(delivery ->> 'name'), '') = ''
     or coalesce(trim(delivery ->> 'email'), '') = ''
     or coalesce(trim(delivery ->> 'phone'), '') = ''
     or coalesce(trim(delivery ->> 'address'), '') = ''
     or coalesce(trim(delivery ->> 'city'), '') = ''
     or coalesce(trim(delivery ->> 'zip'), '') = '' then
    raise exception 'Please fill in all the delivery details.';
  end if;

  -- 2. Create the order (subtotal is filled in at the end)
  insert into public.orders (
    user_id, subtotal,
    delivery_name, delivery_email, delivery_phone,
    delivery_address, delivery_city, delivery_zip, notes
  ) values (
    buyer, 0,
    trim(delivery ->> 'name'), trim(delivery ->> 'email'), trim(delivery ->> 'phone'),
    trim(delivery ->> 'address'), trim(delivery ->> 'city'), trim(delivery ->> 'zip'),
    nullif(trim(delivery ->> 'notes'), '')
  )
  returning id into new_order_id;

  -- 3. Each treat: the stock is taken and the line recorded.
  --    Sorted by treat id so two orders always lock rows in the same order
  --    (otherwise they could wait on each other forever: a "deadlock").
  for item in
    select (value ->> 'treatId')::bigint as treat_id,
           (value ->> 'quantity')::integer as quantity
    from jsonb_array_elements(items)
    order by 1
  loop
    if item.treat_id is null or item.quantity is null or item.quantity < 1 then
      raise exception 'Something in your cart looks wrong. Please refresh and try again.';
    end if;

    -- Race condition fix: the check and the subtraction are one statement.
    -- Postgres locks this row while updating it, so a second order for the
    -- same treat waits, then sees the new stock, and its WHERE no longer matches.
    update public.treats
       set stock = stock - item.quantity
     where id = item.treat_id
       and stock >= item.quantity
    returning name, price into bought_name, bought_price;

    if not found then
      -- Looks up why, so the customer gets a useful message.
      -- "raise" cancels the whole transaction: the order and any stock taken above are undone.
      select name, stock into bought_name, left_in_stock
        from public.treats where id = item.treat_id;

      if not found then
        raise exception 'A treat in your cart is no longer on the menu. Please update your cart.';
      elsif left_in_stock = 0 then
        raise exception '% just sold out. Please update your cart.', bought_name;
      else
        raise exception 'Only % % left. Please update your cart.', left_in_stock, bought_name;
      end if;
    end if;

    -- Price and name come from the database, never from the browser
    insert into public.order_items (order_id, treat_id, name, price, quantity)
    values (new_order_id, item.treat_id, bought_name, bought_price, item.quantity);

    total := total + bought_price * item.quantity;
  end loop;

  update public.orders set subtotal = total where id = new_order_id;
  return new_order_id;
end;
$$;

-- Only signed-in users may call it (Supabase lets everyone call new functions by default)
revoke execute on function public.place_order(jsonb, jsonb) from public, anon;
grant execute on function public.place_order(jsonb, jsonb) to authenticated;
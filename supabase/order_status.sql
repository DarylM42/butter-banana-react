-- =====================================================================
-- Butter & Banana: changing an order's status
-- Runs in the Supabase SQL Editor, after schema.sql and place_order.sql.
-- Safe to run more than once.
-- =====================================================================

-- Remembers whether a cancelled order's treats went back in stock,
-- so reopening the order knows whether to take them out again.
alter table public.orders
  add column if not exists stock_returned boolean not null default false;

-- Status changes go through the function below, so nobody can skip its stock rules.
revoke update on public.orders from authenticated;

create or replace function public.set_order_status(
  target_order uuid,
  from_status text,       -- the status the admin was looking at
  to_status text,
  return_stock boolean    -- only matters when cancelling
)
returns void
language plpgsql
security definer          -- runs with the owner's rights, so it checks for an admin itself
set search_path = ''
as $$
declare
  current_status text;
  was_returned boolean;
  item record;
begin
  if not public.is_admin() then
    raise exception 'Only an admin can change an order.';
  end if;

  -- "for update" locks this order, so two clicks can't both get past the next check
  select status, stock_returned into current_status, was_returned
    from public.orders where id = target_order for update;

  if not found then
    raise exception 'That order no longer exists.';
  end if;

  -- Changed since the page loaded (a double click, or another admin), so it stops here.
  -- This is what keeps a second "cancel" from putting the stock back twice.
  if current_status is distinct from from_status then
    raise exception 'This order was already changed. Press Refresh to see its current status.';
  end if;

  if to_status = current_status then
    return;
  end if;

  if to_status = 'cancelled' and return_stock then
    -- The treats go back in stock. (treat_id is null if the treat was removed from the menu.)
    for item in
      select treat_id, quantity from public.order_items
       where order_id = target_order and treat_id is not null order by treat_id
    loop
      update public.treats set stock = stock + item.quantity where id = item.treat_id;
    end loop;

  elsif current_status = 'cancelled' and was_returned then
    -- Reopening takes them out again, but only if they're still there
    for item in
      select treat_id, name, quantity from public.order_items
       where order_id = target_order and treat_id is not null order by treat_id
    loop
      update public.treats set stock = stock - item.quantity
       where id = item.treat_id and stock >= item.quantity;
      if not found then
        raise exception 'Can''t reopen this order: there isn''t enough % in stock.', item.name;
      end if;
    end loop;
  end if;

  update public.orders
     set status = to_status,
         stock_returned = (to_status = 'cancelled' and return_stock)
   where id = target_order;
end;
$$;

revoke execute on function public.set_order_status(uuid, text, text, boolean) from public, anon;
grant execute on function public.set_order_status(uuid, text, text, boolean) to authenticated;  -- it checks for admin itself
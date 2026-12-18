import { supabase } from "../lib/supabase";
import type { DeliveryDetails, Order, OrderStatus } from "../types";

// The one place orders are read and placed.

export interface OrderRow {
    id: string;
    user_id: string;
    status: OrderStatus;
    stock_returned: boolean;
    subtotal: number;
    delivery_name: string;
    delivery_email: string;
    delivery_phone: string;
    delivery_address: string;
    delivery_city: string;
    delivery_zip: string;
    notes: string | null;
    created_at: string;
    order_items: { treat_id: number | null; name: string; price: number; quantity: number }[];
}

// "order_items(...)" asks Supabase to nest each order's items
// inside it (one request instead of one per order).
export const ORDER_COLUMNS = `id, user_id, status, stock_returned, subtotal, delivery_name, delivery_email, delivery_phone,
    delivery_address, delivery_city, delivery_zip, notes, created_at,
    order_items (treat_id, name, price, quantity)`;

export function toOrder(row: OrderRow): Order {
    return {
        id: row.id,
        userId: row.user_id,
        createdAt: row.created_at,
        status: row.status,
        stockReturned: row.stock_returned,
        subtotal: Number(row.subtotal),
        items: row.order_items.map((item) => ({
            treatId: item.treat_id,
            name: item.name,
            price: Number(item.price),
            quantity: item.quantity,
        })),
        delivery: {
            name: row.delivery_name,
            email: row.delivery_email,
            phone: row.delivery_phone,
            address: row.delivery_address,
            city: row.delivery_city,
            zip: row.delivery_zip,
            notes: row.notes ?? undefined,
        },
    };
}

// One customer's orders, newest first
export async function fetchOrders(userId: string, signal?: AbortSignal): Promise<Order[]> {
    let query = supabase
        .from("orders")
        .select(ORDER_COLUMNS)
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .order("id", { referencedTable: "order_items" });
    if (signal) query = query.abortSignal(signal);

    const { data, error } = await query;
    if (error) throw error;
    return (data as OrderRow[]).map(toOrder);
}

export interface NewOrderItem {
    treatId: number;
    quantity: number;
}

// Calls the place_order function in the database (supabase/place_order.sql).
// Only IDs and quantities are sent: the database looks up the real prices
// and takes the stock in one step. Returns the new order's ID.
export async function placeOrder(items: NewOrderItem[], delivery: DeliveryDetails): Promise<string> {
    const { data, error } = await supabase.rpc("place_order", { items, delivery });
    if (error) {
        // P0001 = a message our function raised on purpose ("Only 1 Pecan Squares left...")
        // so it's safe and useful to show. Anything else gets a general message.
        if (error.code === "P0001") throw new Error(error.message, { cause: error });
        throw new Error("Sorry, we couldn't place your order. Please try again.", { cause: error });
    }
    return data as string;
}
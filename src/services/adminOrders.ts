import { supabase } from "../lib/supabase";
import type { Order, OrderStatus } from "../types";
import { ORDER_COLUMNS, toOrder, type OrderRow } from "./orders";

// Every customer's orders, newest first. The database only gives
// a customer their own, no matter what the browser asks for.
export async function fetchAllOrders(signal: AbortSignal): Promise<Order[]> {
    const { data, error } = await supabase
        .from("orders")
        .select(ORDER_COLUMNS)
        .order("created_at", { ascending: false })
        .order("id", { referencedTable: "order_items" })
        .abortSignal(signal);
    if (error) throw error;
    return (data as OrderRow[]).map(toOrder);
}

// Calls set_order_status in the database (supabase/order_status.sql), which checks
// for an admin and changes the status and the stock together.
// returnStock only matters when cancelling.
export async function setOrderStatus(order: Order, toStatus: OrderStatus, returnStock: boolean): Promise<void> {
    const { error } = await supabase.rpc("set_order_status", {
        target_order: order.id,
        from_status: order.status,
        to_status: toStatus,
        return_stock: returnStock,
    });
    if (error) {
        // P0001 = a message our function wrote on purpose, so it's safe to show
        if (error.code === "P0001") throw new Error(error.message, { cause: error });
        throw new Error("Couldn't change the status. Please try again.", { cause: error });
    }
}
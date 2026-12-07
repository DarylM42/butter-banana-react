import { useState, type ReactNode } from "react";
import type { Order } from "../types";
import { useAuth } from "../hooks/useAuth";
import { readJson, writeJson } from "../utils/storage";
import { OrdersContext, type NewOrder } from "./ordersContext";

// MOCK: every user's orders in one list, each tagged with userId.
// This mirrors the Supabase "orders" table, where RLS will only return your own rows.
const ORDERS_KEY = "bb-orders";

function fakeNetworkDelay(ms = 600) {
    return new Promise((res) => setTimeout(res, ms));
}

export function OrdersProvider({ children }: { children: ReactNode }) {
    const { user } = useAuth();
    const [allOrders, setAllOrders] = useState<Order[]>(() => readJson<Order[]>(ORDERS_KEY, []));

    // only the signed-in user's orders
    const orders = user ? allOrders.filter((order) => order.userId === user.id) : [];

    async function placeOrder(newOrder: NewOrder): Promise<Order> {
        if (!user) throw new Error("Please sign in to place an order.");

        await fakeNetworkDelay(); // pretending we're talking to a server

        const order: Order = {
            ...newOrder,
            id: crypto.randomUUID(),
            userId: user.id,
            createdAt: new Date().toISOString(),
            status: "placed",
        };

        const updated = [order, ...allOrders]; // newest first
        setAllOrders(updated);
        writeJson(ORDERS_KEY, updated);
        return order;
    }

    function getOrder(orderId: string) {
        return orders.find((order) => order.id === orderId);
    }

    return (
        <OrdersContext.Provider value={{ orders, placeOrder, getOrder }}>
            {children}
        </OrdersContext.Provider>
    );
}
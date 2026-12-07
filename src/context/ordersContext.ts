import { createContext } from "react";
import type { DeliveryDetails, Order, OrderItem } from "../types";

export interface NewOrder {
    items: OrderItem[];
    subtotal: number;
    delivery: DeliveryDetails;
}

export interface OrdersContextValue {
    orders: Order[]; // the signed-in users orders, newest first ([] when signed out)
    placeOrder: (newOrder: NewOrder) => Promise<Order>;
    getOrder: (orderId: string) => Order | undefined;
}

export const OrdersContext = createContext<OrdersContextValue | undefined>(undefined);

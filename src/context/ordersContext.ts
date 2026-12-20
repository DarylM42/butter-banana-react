import { createContext } from "react";
import type { DeliveryDetails, Order } from "../types";
import type { NewOrderItem } from "../services/orders";

export interface NewOrder {
    items: NewOrderItem[]; // just IDs and quantities: the database sets the prices
    delivery: DeliveryDetails;
}

export interface OrdersContextValue {
    orders: Order[]; // the signed-in user's orders, newest first ([] when signed out)
    isLoading: boolean;
    error: string | null;
    reload: () => void;
    placeOrder: (newOrder: NewOrder) => Promise<string>; // resolves to the new order's ID; throws a customer-friendly message
    getOrder: (orderId: string) => Order | undefined;
}

export const OrdersContext = createContext<OrdersContextValue | undefined>(undefined);

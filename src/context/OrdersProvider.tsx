import { useEffect, useState, type ReactNode } from "react";
import type { Order } from "../types";
import { useAuth } from "../hooks/useAuth";
import { fetchOrders, placeOrder as placeOrderInDb } from "../services/orders";
import { OrdersContext, type NewOrder } from "./ordersContext";

// Same pattern as FavoritesProvider: state remembers which user it belongs to.
type Loaded = { userId: string; orders: Order[] };
type LoadError = { userId: string; message: string };

export function OrdersProvider({ children }: { children: ReactNode }) {
    const { user } = useAuth();
    const userId = user?.id ?? null;

    const [loaded, setLoaded] = useState<Loaded | null>(null);
    const [loadError, setLoadError] = useState<LoadError | null>(null);
    const [requestId, setRequestId] = useState(0);

    const orders = loaded && loaded.userId === userId ? loaded.orders : [];
    const error = loadError && loadError.userId === userId ? loadError.message : null;
    const isLoading = userId !== null && loaded?.userId !== userId && error === null;

    useEffect(() => {
        if (!userId) return;
        const controller = new AbortController();

        fetchOrders(userId, controller.signal)
            .then((list) => {
                if (!controller.signal.aborted) setLoaded({ userId, orders: list });
            })
            .catch((err) => {
                if (controller.signal.aborted) return;
                console.error(err);
                setLoadError({ userId, message: "Sorry, we couldn't load your orders." });
            });

        return () => controller.abort();
    }, [userId, requestId]);

    function reload() {
        setLoadError(null);
        setLoaded(null);
        setRequestId((id) => id + 1);
    }

    async function placeOrder(newOrder: NewOrder): Promise<string> {
        if (!userId) throw new Error("Please sign in to place an order.");

        // Throws a friendly message if it fails (sold out, signed out...). Nothing is saved then.
        const orderId = await placeOrderInDb(newOrder.items, newOrder.delivery);

        // The order is placed now, so the list is fetched again to include it
        // before Checkout opens its page. If only this refresh fails, the order still
        // went through, so the list just loads again in the background.
        try {
            setLoaded({ userId, orders: await fetchOrders(userId) });
        } catch (err) {
            console.error(err);
            reload();
        }
        return orderId;
    }

    function getOrder(orderId: string) {
        return orders.find((order) => order.id === orderId);
    }

    return (
        <OrdersContext.Provider value={{ orders, isLoading, error, reload, placeOrder, getOrder }}>
            {children}
        </OrdersContext.Provider>
    );
}
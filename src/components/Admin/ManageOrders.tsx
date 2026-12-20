import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { Order } from "../../types";
import { fetchAllOrders } from "../../services/adminOrders";
import { isFinished } from "../../utils/orderStatus";
import LoadError from "../Layout/LoadError";
import AdminOrderCard from "./AdminOrderCard";

// Admin only. /admin/orders
export default function ManageOrders() {
    const [orders, setOrders] = useState<Order[] | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [message, setMessage] = useState<string | null>(null); // "#3F9A1C2B is now Baking."
    const [requestId, setRequestId] = useState(0);
    const [newestFirst, setNewestFirst] = useState(false); // false = whoever has waited longest is on top

    useEffect(() => {
        const controller = new AbortController();

        async function loadOrders() {
            try {
                const data = await fetchAllOrders(controller.signal);
                if (!controller.signal.aborted) setOrders(data);
            } catch (err) {
                if (controller.signal.aborted) return; // we cancelled it on purpose
                console.error(err);
                setError("Sorry, we couldn't load the orders.");
            }
        }

        loadOrders();
        return () => controller.abort();
    }, [requestId]);

    function reload() {
        setError(null);
        setMessage(null);
        setRequestId((id) => id + 1);
    }

    // Keeps the list on screen in step with the saved change
    function handleChanged(changed: Order, newMessage: string) {
        setOrders((list) => list && list.map((order) => (order.id === changed.id ? changed : order)));
        setMessage(newMessage);
    }

    function renderList(list: Order[]) {
        return (
            <ul className="flex flex-col gap-space-md">
                {list.map((order) => (
                    // Status in the key: the card starts fresh whenever the status changes
                    <AdminOrderCard key={`${order.id}-${order.status}`} order={order} onChanged={handleChanged} />
                ))}
            </ul>
        );
    }

    // Orders arrive newest first. Sorting a copy keeps the original state unchanged,
    // because reverse() flips the array it's called on.
    const sorted = [...(orders ?? [])];
    if (!newestFirst) sorted.reverse();
    const open = sorted.filter((order) => !isFinished(order.status));
    const finished = sorted.filter((order) => isFinished(order.status));

    return (
        <div className="flex flex-col gap-space-lg">
            <header className="flex flex-wrap items-end justify-between gap-space-md">
                <div className="space-y-2">
                    <Link to="/admin" className="font-label-md text-label-md text-secondary hover:underline">
                        ← Manage Menu
                    </Link>
                    <h1 className="font-headline-lg text-headline-lg text-primary">Manage Orders</h1>
                </div>
                <div className="flex flex-wrap gap-space-sm">
                    <button
                        type="button"
                        onClick={() => setNewestFirst(!newestFirst)}
                        className="px-6 py-3 rounded-xl bg-surface-container text-primary font-label-lg text-label-lg hover:bg-surface-container-high transition-colors"
                    >
                        Sort: {newestFirst ? "Newest first" : "Oldest first"}
                    </button>
                    <button
                        type="button"
                        onClick={reload}
                        className="px-6 py-3 rounded-xl bg-surface-container text-primary font-label-lg text-label-lg hover:bg-surface-container-high transition-colors"
                    >
                        Refresh
                    </button>
                </div>
            </header>

            {message && (
                <p role="status" className="font-body-md text-body-md text-on-secondary-fixed bg-secondary-fixed rounded-xl px-4 py-3">
                    {message}
                </p>
            )}

            {error ? (
                <LoadError message={error} onRetry={reload} />
            ) : !orders ? (
                <p role="status" className="font-body-lg text-body-lg text-on-surface-variant">Loading the orders...</p>
            ) : (
                <>
                    <section className="flex flex-col gap-space-sm">
                        <h2 className="font-headline-sm text-headline-sm text-primary">Open ({open.length})</h2>
                        {open.length > 0 ? renderList(open) : (
                            <p className="font-body-md text-body-md text-on-surface-variant">No open orders. All caught up!</p>
                        )}
                    </section>
                    {finished.length > 0 && (
                        <section className="flex flex-col gap-space-sm">
                            <h2 className="font-headline-sm text-headline-sm text-primary">Finished ({finished.length})</h2>
                            {renderList(finished)}
                        </section>
                    )}
                </>
            )}
        </div>
    );
}
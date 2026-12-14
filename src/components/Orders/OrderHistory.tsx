import { useState } from "react";
import { Link } from "react-router-dom";
import { useOrders } from "../../hooks/useOrders";
import { useReorder, type ReorderResult } from "../../hooks/useReorder";
import { formatDate } from "../../utils/formatDate";
import { formatOrderNumber } from "../../utils/formatOrderNumber";
import { formatPrice } from "../../utils/formatPrice";
import OrderStatusBadge from "./OrderStatusBadge";
import OrdersError from "./OrdersError";

// Signed-in only
export default function OrderHistory() {
    const { orders, isLoading, error } = useOrders(); // already newest first
    const { reorder, canReorder } = useReorder();

    // The result of the last "Order again" click, shown under that order
    const [lastReorder, setLastReorder] = useState<(ReorderResult & { orderId: string }) | null>(null);

    return (
        <div className="flex flex-col gap-space-lg">
            <header className="space-y-2">
                <span className="font-label-sm text-label-sm text-secondary uppercase">Your bakery story</span>
                <h1 className="font-headline-lg text-headline-lg text-primary">Order History</h1>
            </header>

            {isLoading ? (
                <p role="status" className="font-body-lg text-body-lg text-on-surface-variant">Loading your orders...</p>
            ) : error ? (
                <OrdersError />
            ) : orders.length === 0 ? (
                <div className="bg-surface-container-lowest rounded-2xl p-8 shadow-sm flex flex-col items-start gap-space-sm">
                    <p className="font-body-lg text-body-lg text-on-surface-variant">You haven't placed any orders yet.</p>
                    <Link
                        to="/menu"
                        className="px-6 py-3 rounded-xl bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors"
                    >
                        Browse the menu
                    </Link>
                </div>
            ) : (
                <ul className="flex flex-col gap-space-md">
                    {orders.map((order) => {
                        const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
                        const result = lastReorder?.orderId === order.id ? lastReorder : null;

                        return (
                            <li key={order.id} className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-col gap-space-sm">
                                <div className="flex flex-wrap items-center justify-between gap-space-sm">
                                    <div className="flex items-center gap-space-sm">
                                        <Link
                                            to={`/orders/${order.id}`}
                                            className="font-headline-sm text-headline-sm text-primary hover:underline"
                                        >
                                            {formatOrderNumber(order.id)}
                                        </Link>
                                        <OrderStatusBadge status={order.status} />
                                    </div>
                                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                                        {formatDate(order.createdAt)}
                                    </span>
                                </div>

                                <p className="font-body-md text-body-md text-on-surface">
                                    {itemCount} {itemCount === 1 ? "item" : "items"} · {formatPrice(order.subtotal)}
                                </p>
                                <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">
                                    {order.items.map((item) => `${item.quantity} × ${item.name}`).join(", ")}
                                </p>

                                <div className="flex flex-wrap gap-space-sm mt-space-xs">
                                    <Link
                                        to={`/orders/${order.id}`}
                                        className="px-4 py-2 rounded-full bg-surface-container text-primary font-label-md text-label-md hover:bg-surface-container-high transition-colors"
                                    >
                                        View details
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => setLastReorder({ ...reorder(order), orderId: order.id })}
                                        disabled={!canReorder}
                                        className="px-4 py-2 rounded-full bg-primary-container text-on-primary font-label-md text-label-md hover:bg-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Order again
                                    </button>
                                </div>

                                {result && (
                                    <div role="status" className="bg-surface-container-low rounded-xl px-4 py-3 flex flex-col gap-space-xs">
                                        <p className="font-body-md text-body-md text-on-surface">
                                            {result.addedCount > 0
                                                ? `Added ${result.addedCount} ${result.addedCount === 1 ? "treat" : "treats"} to your cart.`
                                                : "None of these treats could be added right now."}
                                        </p>
                                        {result.notes.map((note) => (
                                            <p key={note} className="font-body-sm text-body-sm text-on-surface-variant">
                                                {note}
                                            </p>
                                        ))}
                                        {result.addedCount > 0 && (
                                            <Link to="/cart" className="font-label-md text-label-md text-secondary hover:underline">
                                                Go to your cart
                                            </Link>
                                        )}
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
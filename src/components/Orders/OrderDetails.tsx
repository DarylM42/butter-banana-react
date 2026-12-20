import { Link, useLocation, useParams } from "react-router-dom";
import { useOrders } from "../../hooks/useOrders";
import { formatDate } from "../../utils/formatDate";
import { formatOrderNumber } from "../../utils/formatOrderNumber";
import { formatPrice } from "../../utils/formatPrice";
import OrdersError from "./OrdersError";
import OrderStatusBadge from "./OrderStatusBadge";

// Signed-in only. /orders/:orderId
// Checkout sends { justPlaced: true } so we can show the "Thank you" version.
export default function OrderDetails() {
    const { orderId } = useParams();
    const location = useLocation();
    const justPlaced = (location.state as { justPlaced?: boolean } | null)?.justPlaced ?? false;
    const { getOrder, isLoading, error } = useOrders();
    const order = orderId ? getOrder(orderId) : undefined;

    // These come first, so "Order not found" doesn't flash while the orders load
    if (isLoading) {
        return <p role="status" className="font-body-lg text-body-lg text-on-surface-variant">Loading your order...</p>;
    }
    if (error) return <OrdersError />;

    // Wrong ID, or someone else's order
    if (!order) {
        return (
            <div className="bg-surface-container-lowest rounded-2xl p-8 shadow-sm flex flex-col items-start gap-space-sm">
                <h1 className="font-headline-lg text-headline-lg text-primary">Order not found</h1>
                <p className="font-body-lg text-body-lg text-on-surface-variant">
                    We couldn't find that order. Please check the link and try again.
                </p>
                <Link to="/orders" className="font-label-lg text-label-lg text-secondary hover:underline">
                    Back to your orders
                </Link>
            </div>
        );
    }

    const { delivery } = order;
    const firstName = delivery.name.split(" ")[0];

    return (
        <div className="max-w-2xl mx-auto w-full bg-surface-container-lowest rounded-2xl p-space-lg md:p-space-xl shadow-md flex flex-col gap-space-lg">
            {justPlaced ? (
                <div className="flex flex-col items-center text-center gap-space-sm">
                    <span
                        className="material-symbols-outlined text-[56px] text-secondary"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                        aria-hidden="true"
                    >
                        check_circle
                    </span>
                    <h1 className="font-headline-lg text-headline-lg text-primary">Thank you, {firstName}!</h1>
                    <p className="font-body-lg text-body-lg text-on-surface-variant">
                        Your order <strong className="text-on-surface">{formatOrderNumber(order.id)}</strong> has been
                        placed. We'll start baking soon.
                    </p>
                </div>
            ) : (
                <div className="flex flex-col gap-space-xs">
                    <div className="flex flex-wrap items-center gap-space-sm">
                        <h1 className="font-headline-lg text-headline-lg text-primary">
                            Order {formatOrderNumber(order.id)}
                        </h1>
                        <OrderStatusBadge status={order.status} />
                    </div>
                    <p className="font-body-md text-body-md text-on-surface-variant">Placed {formatDate(order.createdAt)}</p>
                </div>
            )}

            <section className="flex flex-col gap-space-sm">
                <h2 className="font-label-md text-label-md text-secondary uppercase">Order</h2>
                <ul className="flex flex-col gap-space-xs">
                    {order.items.map((item, index) => (
                        <li key={index} className="flex justify-between gap-space-sm font-body-md text-body-md text-on-surface">
                            <span>
                                {item.quantity} × {item.name}
                                {/* The treat was removed later. The order still has its name and price. */}
                                {item.treatId === null && (
                                    <span className="block font-body-sm text-body-sm text-on-surface-variant italic">
                                        No longer on the menu
                                    </span>
                                )}
                            </span>
                            <span>{formatPrice(item.price * item.quantity)}</span>
                        </li>
                    ))}
                </ul>
                <div className="flex justify-between border-t border-outline-variant pt-space-sm font-body-lg text-body-lg text-on-surface">
                    <span>Subtotal</span>
                    <span className="font-semibold">{formatPrice(order.subtotal)}</span>
                </div>
            </section>

            <section className="flex flex-col gap-space-xs">
                <h2 className="font-label-md text-label-md text-secondary uppercase">Delivering to</h2>
                <p className="font-body-md text-body-md text-on-surface">
                    {delivery.name}
                    <br />
                    {delivery.address}
                    <br />
                    {delivery.city}, {delivery.zip}
                    <br />
                    {delivery.phone}
                </p>
                {delivery.notes && (
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                        <strong>Notes:</strong> {delivery.notes}
                    </p>
                )}
            </section>

            <p className="font-body-sm text-body-sm text-on-surface-variant bg-surface-container-low rounded-xl px-4 py-3">
                Payment is collected on delivery (cash or card).
            </p>

            <div className="flex flex-wrap justify-center gap-space-sm">
                <Link
                    to="/orders"
                    className="px-6 py-3 rounded-xl bg-surface-container text-primary font-label-lg text-label-lg hover:bg-surface-container-high transition-colors"
                >
                    Your orders
                </Link>
                <Link
                    to="/menu"
                    className="px-6 py-3 rounded-xl bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors"
                >
                    Back to the menu
                </Link>
            </div>
        </div>
    );
}
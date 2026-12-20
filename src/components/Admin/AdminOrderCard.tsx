import { useState } from "react";
import type { Order, OrderStatus } from "../../types";
import { useTreats } from "../../hooks/useTreats";
import { setOrderStatus } from "../../services/adminOrders";
import { formatDate } from "../../utils/formatDate";
import { formatOrderNumber } from "../../utils/formatOrderNumber";
import { formatPrice } from "../../utils/formatPrice";
import { ORDER_STATUSES, STATUS_LABELS } from "../../utils/orderStatus";
import OrderStatusBadge from "../Orders/OrderStatusBadge";

const YES_CLASS = 
    "px-4 py-2 rounded-full bg-primary-container text-on-primary font-label-md text-label-md hover:bg-primary transition-colors disabled:opacity-50";
const NO_CLASS =
    "px-4 py-2 rounded-full bg-surface text-on-surface font-label-md text-label-md hover:bg-surface-container transition-colors disabled:opacity-50";

interface AdminOrderCardProps {
    order: Order;
    onChanged: (order: Order, message: string) => void;
}

// One order in Manage Orders. Picking a status only asks "are you sure?";
// nothing is saved until the admin says yes.
export default function AdminOrderCard({ order, onChanged }: AdminOrderCardProps) {
    const { refresh: refreshTreats } = useTreats();
    const [picked, setPicked] = useState<OrderStatus>(order.status);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const { delivery } = order;
    const orderNumber = formatOrderNumber(order.id);

    function pick(status: OrderStatus) {
        setPicked(status);
        setError(null);
    }

    async function save(returnStock: boolean) {
        setError(null);
        setIsSaving(true);
        try {
            await setOrderStatus(order, picked, returnStock);
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : "Couldn't change the status. Please try again.");
            setIsSaving(false);
            return;
        }
        // Stock moved, so the menu on this device needs the new numbers
        if (returnStock || order.stockReturned) void refreshTreats();
        onChanged({ ...order, status: picked, stockReturned: returnStock }, `${orderNumber} is now ${STATUS_LABELS[picked]}.`);
    }

    return (
        <li className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-col gap-space-md">
            <div className="flex flex-wrap items-center justify-between gap-space-sm">
                <div className="flex flex-wrap items-center gap-space-sm">
                    <h3 className="font-headline-sm text-headline-sm text-primary">{orderNumber}</h3>
                    <OrderStatusBadge status={order.status} />
                </div>
                <span className="font-body-sm text-body-sm text-on-surface-variant">{formatDate(order.createdAt)}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md font-body-md text-body-md text-on-surface">
                <div>
                    <ul>
                        {order.items.map((item, index) => (
                            <li key={index}>{item.quantity} × {item.name}</li>
                        ))}
                    </ul>
                    <p className="font-semibold mt-space-xs">{formatPrice(order.subtotal)}</p>
                </div>
                <div className="min-w-0 wrap-break-word">
                    <p>{delivery.name}</p>
                    <p>{delivery.address}, {delivery.city}, {delivery.zip}</p>
                    <p><a href={`tel:${delivery.phone}`} className="text-secondary hover:underline">{delivery.phone}</a></p>
                    <p><a href={`mailto:${delivery.email}`} className="text-secondary hover:underline">{delivery.email}</a></p>
                    {delivery.notes && <p className="text-on-surface-variant"><strong>Notes:</strong> {delivery.notes}</p>}
                </div>
            </div>

            <label className="flex flex-wrap items-center gap-space-sm font-label-md text-label-md text-on-surface-variant uppercase">
                Change status
                <select
                    value={picked}
                    onChange={(e) => pick(e.target.value as OrderStatus)}
                    disabled={isSaving}
                    aria-label={`Status of ${orderNumber}`}
                    className="px-4 py-2 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md border-2 border-transparent outline-none focus:border-primary-container"
                >
                    {ORDER_STATUSES.map((status) => (
                        <option key={status} value={status}>{STATUS_LABELS[status]}</option>
                    ))}
                </select>
            </label>

            {picked !== order.status && (
                <div className="flex flex-col gap-space-sm bg-surface-container-low rounded-xl px-4 py-3">
                    <p className="font-body-md text-body-md text-on-surface">
                        Change {orderNumber} from <strong>{STATUS_LABELS[order.status]}</strong> to {" "}
                        <strong>{STATUS_LABELS[picked]}</strong>?
                        {picked === "cancelled" && " Choose what happens to the stock:"}
                        {order.stockReturned && " Its treats will be taken back out of stock."}
                    </p>
                    <div className="flex flex-wrap gap-space-sm">
                        {picked === "cancelled" ? (
                            <>
                                <button type="button" onClick={() => save(true)} disabled={isSaving} className={YES_CLASS}>
                                    Cancel it, put treats back in stock
                                </button>
                                <button type="button" onClick={() => save(false)} disabled={isSaving} className={YES_CLASS}>
                                    Cancel it, leave stock alone
                                </button>
                            </>
                        ) : (
                            <button type="button" onClick={() => save(false)} disabled={isSaving} className={YES_CLASS}>
                                {isSaving ? "Saving..." : "Yes, change it"}
                            </button>
                        )}
                        <button type="button" onClick={() => pick(order.status)} disabled={isSaving} className={NO_CLASS}>
                            Never mind
                        </button>
                    </div>
                </div>
            )}

            {error && (
                <p role="alert" className="font-body-sm text-body-sm text-error">
                    {error}
                </p>
            )}
        </li>
    );
}
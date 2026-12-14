import type { OrderStatus } from "../../types";

// Customer-friendly wording for each status
const STATUS_LABELS: Record<OrderStatus, string> = {
    placed: "Placed",
    baking: "Baking",
    out_for_delivery: "Out for delivery",
    delivered: "Delivered",
    cancelled: "Cancelled",
};

export default function OrderStatusBadge({ status }: { status: OrderStatus }) {
    return (
        <span className="px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm uppercase">
            {STATUS_LABELS[status]}
        </span>
    );
}
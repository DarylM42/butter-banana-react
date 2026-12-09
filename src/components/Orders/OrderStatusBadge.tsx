import type { Order } from "../../types";

// Customer-friendly wording for each status. When Supabase adds
// "baking" or "delivered", add them to the Order type and here.
const STATUS_LABELS: Record<Order["status"], string> = {
    placed: "Placed",
};

export default function OrderStatusBadge({ status }: { status: Order["status"] }) {
    return (
        <span className="px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm uppercase">
            {STATUS_LABELS[status]}
        </span>
    );
}
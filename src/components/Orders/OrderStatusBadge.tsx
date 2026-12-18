import type { OrderStatus } from "../../types";
import { STATUS_LABELS } from "../../utils/orderStatus";

export default function OrderStatusBadge({ status }: { status: OrderStatus }) {
    return (
        <span className="px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm uppercase">
            {STATUS_LABELS[status]}
        </span>
    );
}
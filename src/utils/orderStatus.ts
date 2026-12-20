import type { OrderStatus } from "../types";

// Friendly wording for each status, in the order they normally happen
export const STATUS_LABELS: Record<OrderStatus, string> = {
    placed: "Placed",
    baking: "Baking",
    out_for_delivery: "Out for delivery",
    delivered: "Delivered",
    cancelled: "Cancelled",
};

export const ORDER_STATUSES = Object.keys(STATUS_LABELS) as OrderStatus[];

// Nothing left for the bakery to do
export function isFinished(status: OrderStatus): boolean {
    return status === "delivered" || status === "cancelled";
}

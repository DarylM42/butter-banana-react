import { useOrders } from "../../hooks/useOrders";

// Shown when the orders couldn't be loaded
export default function OrdersError() {
    const { error, reload } = useOrders();

    return (
        <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-space-sm bg-error-container text-on-error-container rounded-xl px-4 py-3"
        >
            <p className="font-body-md text-body-md">{error}</p>
            <button
                type="button"
                onClick={reload}
                className="px-4 py-2 rounded-full bg-surface text-on-surface font-label-md text-label-md hover:bg-surface-container transition-colors"
            >
                Try again
            </button>
        </div>
    );
}
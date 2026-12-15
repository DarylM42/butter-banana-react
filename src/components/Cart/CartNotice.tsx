import { useCart } from "../../hooks/useCart";

// A small message at the bottom of every page when the cart couldn't load or save.
// It lives in layout because the cart can be changed from several pages.
export default function CartNotice() {
    const { error, reload, saveError, dismissSaveError } = useCart();
    const message = error ?? saveError;
    if (!message) return null;

    return (
        <div
            role="alert"
            className="fixed bottom-4 inset-x-4 z-50 mx-auto max-w-lg flex items-center justify-between gap-space-sm bg-error-container text-on-error-container rounded-xl px-4 py-3 shadow-lg"
        >
            <p className="font-body-md text-body-md">{message}</p>
            <button
                type="button"
                onClick={error ? reload : dismissSaveError}
                className="shrink-0 px-4 py-2 rounded-full bg-surface text-on-surface font-label-md text-label-md hover:bg-surface-container transition-colors"
            >
                {error ? "Try again" : "OK"}
            </button>
        </div>
    );
}
import { useTreats } from "../../hooks/useTreats";

// Shown when the menu couldn't be loaded. used by every page that needs treats.
export default function TreatsError() {
    const { error, reload } = useTreats();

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
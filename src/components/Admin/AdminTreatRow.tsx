import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import type { Treat } from "../../types";
import { useTreats } from "../../hooks/useTreats";
import { deleteTreat, deleteTreatPhoto, updateTreat, type TreatChanges } from "../../services/adminTreats";
import { parsePrice, parseStock } from "../../utils/parseNumbers";

const INPUT_CLASS =
    "w-24 px-3 py-2 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md border-2 border-transparent outline-none focus:border-primary-container";

// One treat in the Manage Menu list. Price and stock are edited right here.
export default function AdminTreatRow({ treat }: { treat: Treat }) {
    const { refresh } = useTreats();

    // What's being typed. null = not being edited, so show the treat's real value.
    const [priceDraft, setPriceDraft] = useState<string | null>(null);
    const [stockDraft, setStockDraft] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [isConfirming, setIsConfirming] = useState(false); // "Remove ...?" is showing
    const [error, setError] = useState<string | null>(null);

    const hasChanges = priceDraft !== null || stockDraft !== null;

    function cancelEdit() {
        setPriceDraft(null);
        setStockDraft(null);
        setError(null);
    }

    async function handleSave(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!hasChanges) return; // Enter pressed without changing anything
        setError(null);

        // Only send what was edited. Saving a price must not also send back an old
        // stock number: someone may have ordered since this page loaded.
        const changes: TreatChanges = {};
        if (priceDraft !== null) {
            const price = parsePrice(priceDraft);
            if (price === null) return setError("Please enter a price like 12.50.");
            changes.price = price;
        }
        if (stockDraft !== null) {
            const stock = parseStock(stockDraft);
            if (stock === null) return setError("Stock must be a whole number, 0 or more.");
            changes.stock = stock;
        }

        setIsSaving(true);
        try {
            await updateTreat(treat.id, changes);
            await refresh(); // wait for the new numbers, so the old ones don't flash
            cancelEdit();
        } catch (err) {
            console.error(err);
            setError("Couldn't save. Please try again.");
        } finally {
            setIsSaving(false);
        }
    }

    async function handleRemove() {
        setError(null);
        setIsSaving(true);
        try {
            await deleteTreat(treat.id);
            if (treat.imagePath) void deleteTreatPhoto(treat.imagePath);
            await refresh(); // this row disappears
        } catch (err) {
            console.error(err);
            setError("Couldn't remove it. Please try again.");
            setIsSaving(false);
        }
    }

    return (
        <li className="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm flex flex-col gap-space-sm">
            <div className="flex flex-col lg:flex-row lg:items-center gap-space-md">
                <div className="flex items-center gap-space-md flex-1 min-w-0">
                    <div className="w-16 h-16 shrink-0 rounded-xl bg-surface-container flex items-center justify-center overflow-hidden">
                        {treat.image ? (
                            <img src={treat.image} alt="" className="w-full h-full object-cover" />
                        ) : (
                            <span className="material-symbols-outlined text-secondary" aria-hidden="true">bakery_dining</span>
                        )}
                    </div>
                    <div className="min-w-0">
                        <h3 className="font-label-lg text-label-lg text-on-surface">{treat.name}</h3>
                        {treat.isFeatured && (
                            <p className="font-label-sm text-label-sm text-secondary uppercase">Baker's Pick</p>
                        )}
                        {treat.stock === 0 && (
                            <p className="font-label-sm text-label-sm text-error uppercase">Sold out</p>
                        )}
                    </div>
                </div>

                <form onSubmit={handleSave} noValidate className="flex flex-wrap items-end gap-space-sm">
                    <label className="flex flex-col gap-1 font-label-sm text-label-sm text-on-surface-variant uppercase">
                        Price ($)
                        <input
                            inputMode="decimal"
                            value={priceDraft ?? treat.price.toFixed(2)}
                            onChange={(e) => setPriceDraft(e.target.value)}
                            disabled={isSaving}
                            aria-label={`Price of ${treat.name}`}
                            className={INPUT_CLASS}
                        />
                    </label>
                    <label className="flex flex-col gap-1 font-label-sm text-label-sm text-on-surface-variant uppercase">
                        Stock
                        <input
                            inputMode="numeric"
                            value={stockDraft ?? String(treat.stock)}
                            onChange={(e) => setStockDraft(e.target.value)}
                            disabled={isSaving}
                            aria-label={`Stock of ${treat.name}`}
                            className={INPUT_CLASS}
                        />
                    </label>
                    {hasChanges && (
                        <>
                            <button
                                type="submit"
                                disabled={isSaving}
                                className="px-4 py-2.5 rounded-xl bg-primary-container text-on-primary font-label-md text-label-md hover:bg-primary transition-colors disabled:opacity-50"
                            >
                                {isSaving ? "Saving..." : "Save"}
                            </button>
                            <button
                                type="button"
                                onClick={cancelEdit}
                                disabled={isSaving}
                                className="px-2 py-2.5 font-label-md text-label-md text-secondary hover:underline"
                            >
                                Cancel
                            </button>
                        </>
                    )}
                </form>

                <div className="flex gap-space-md">
                    <Link
                        to={`/admin/treats/${treat.id}`}
                        aria-label={`Edit ${treat.name}`}
                        className="font-label-md text-label-md text-secondary hover:underline"
                    >
                        Edit
                    </Link>
                    <button
                        type="button"
                        onClick={() => setIsConfirming(true)}
                        aria-label={`Remove ${treat.name}`}
                        className="font-label-md text-label-md text-error hover:underline"
                    >
                        Remove
                    </button>
                </div>
            </div>

            {isConfirming && (
                <div className="flex flex-wrap items-center justify-between gap-space-sm bg-surface-container-low rounded-xl px-4 py-3">
                    <p className="font-body-sm text-body-sm text-on-surface">
                        Remove <strong>{treat.name}</strong> for good? It also leaves customers' carts and favorites. Past orders
                        keep it. If it's only sold out for now, set the stock to 0 instead.
                    </p>
                    <div className="flex gap-space-sm">
                        <button
                            type="button"
                            onClick={handleRemove}
                            disabled={isSaving}
                            className="px-4 py-2 rounded-full bg-error-container text-on-error-container font-label-md text-label-md disabled:opacity-50"
                        >
                            {isSaving ? "Removing..." : "Yes, remove it"}
                        </button>
                        <button
                            type="button"
                            onClick={() => setIsConfirming(false)}
                            disabled={isSaving}
                            className="px-4 py-2 rounded-full bg-surface text-on-surface font-label-md text-label-md"
                        >
                            Keep it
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
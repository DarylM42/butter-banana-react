import type { Treat, TreatCategory } from "../../types";
import { formatPrice } from "../../utils/formatPrice";

// Placeholder icons per category
const CATEGORY_ICONS: Record<TreatCategory, string> = {
    "Breads": "bakery_dining",
    "Signature Cookies": "cookie",
    "Sandwich Cookies": "cookie",
    "Bars & Squares": "cake",
};

const LOW_STOCK_LIMIT = 3;

export default function TreatCard({ treat }: { treat: Treat }) {
    // Derived from stock, never stored
    const isSoldOut = treat.stock === 0;
    const isLowStock = !isSoldOut && treat.stock <= LOW_STOCK_LIMIT;

    return (
        <article
            className={`flex flex-col bg-surface-container-lowest rounded-2xl p-space-md shadow-sm hover:shadow-md transition-shadow ${
                isSoldOut ? "opacity-60" : ""
            }`}
        >
            <div className="aspect-[4/3] rounded-xl bg-surface-container flex items-center justify-center overflow-hidden mb-space-md">
                {treat.image ? (
                    <img src={treat.image} alt={treat.name} className="w-full h-full object-cover" />
                ) : (
                    <span className="material-symbols-outlined text-[56px] text-secondary" aria-hidden="true">
                        {CATEGORY_ICONS[treat.category]}
                    </span>
                )}
            </div>

            <span className="font-label-sm text-label-sm text-secondary uppercase">{treat.category}</span>
            <h3 className="font-headline-sm text-headline-sm text-primary mt-1">{treat.name}</h3>
            {treat.description && (
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{treat.description}</p>
            )}

            <div className="flex items-center justify-between mt-auto pt-space-md">
                <span className="font-headline-sm text-headline-sm text-on-surface">{formatPrice(treat.price)}</span>
                {isSoldOut ? (
                    <span className="px-2.5 py-1 rounded-full bg-surface-variant text-on-surface-variant font-label-sm text-label-sm uppercase">
                        Sold out
                    </span>
                ) : isLowStock ? (
                    <span className="px-2.5 py-1 rounded-full bg-tertiary-fixed text-tertiary font-label-sm text-label-sm uppercase">
                        Only {treat.stock} left
                    </span>
                ) : (
                    <span className="px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm uppercase">
                        In stock
                    </span>
                )}
            </div>
        </article>
    );
}
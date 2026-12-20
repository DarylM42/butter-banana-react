import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { Treat, TreatCategory } from "../../types";
import { formatPrice } from "../../utils/formatPrice";
import { LOW_STOCK_LIMIT } from "../../data/treats";
import { useAuth } from "../../hooks/useAuth";
import { useCart } from "../../hooks/useCart";
import { useFavorites } from "../../hooks/useFavorites";
import QuantityStepper from "../Cart/QuantityStepper";

// Placeholder icons per category
const CATEGORY_ICONS: Record<TreatCategory, string> = {
    "Breads": "bakery_dining",
    "Signature Cookies": "cookie",
    "Sandwich Cookies": "cookie",
    "Bars & Squares": "cake",
};

export default function TreatCard({ treat }: { treat: Treat }) {
    // Context hooks: no props needed to reach the cart, favorites or user
    const { user } = useAuth();
    const { getQuantity, addToCart, updateQuantity, isLoading: cartLoading, error: cartError } = useCart();
    const { isFavorite, toggleFavorite, isLoading: favoritesLoading } = useFavorites();
    const [favoriteError, setFavoriteError] = useState<string | null>(null);
    const navigate = useNavigate();
    const location = useLocation();

    // From stock and the cart, never stored
    const isSoldOut = treat.stock === 0;
    const isLowStock = !isSoldOut && treat.stock <= LOW_STOCK_LIMIT;
    const quantityInCart = getQuantity(treat.id);
    const isMaxInCart = !isSoldOut && quantityInCart >= treat.stock;
    const isFav = isFavorite(treat.id);

    async function handleFavoriteClick() {
        if (!user) {
            // Signed-out visitors go to Sign In, then come back to this page
            navigate("/signin", { state: { from: location.pathname } });
            return;
        }
        setFavoriteError(null);
        try {
            await toggleFavorite(treat.id); // the heart changes instantly; this waits for the save
        } catch (err) {
            console.error(err); // the full story, including the original "cause"
            setFavoriteError(err instanceof Error ? err.message : "Couldn't save your favorite.");
        }
    }

    return (
        <article
            className={`flex flex-col bg-surface-container-lowest rounded-2xl p-space-md shadow-sm hover:shadow-md transition-shadow ${
                isSoldOut ? "opacity-60" : ""
            }`}
        >
            <div className="relative aspect-[4/3] rounded-xl bg-surface-container flex items-center justify-center overflow-hidden mb-space-md">
                {treat.image ? (
                    <img src={treat.image} alt={treat.name} className="w-full h-full object-cover" />
                ) : (
                    <span className="material-symbols-outlined text-[56px] text-secondary" aria-hidden="true">
                        {CATEGORY_ICONS[treat.category]}
                    </span>
                )}

                <button
                    type="button"
                    onClick={handleFavoriteClick}
                    disabled={favoritesLoading} // off until we know which treats are already hearted
                    aria-pressed={isFav}
                    aria-label={isFav ? `Remove ${treat.name} from favorites` : `Add ${treat.name} to favorites`}
                    className="absolute top-2 right-2 w-10 h-10 rounded-full bg-surface/90 flex items-center justify-center text-secondary hover:bg-surface shadow-sm transition-colors disabled:opacity-50"
                >
                    <span
                        className="material-symbols-outlined text-[22px]"
                        style={{ fontVariationSettings: `'FILL' ${isFav ? 1 : 0}` }}
                        aria-hidden="true"
                    >
                        favorite
                    </span>
                </button>
            </div>

            {favoriteError && (
                <p role="alert" className="font-body-sm text-body-sm text-error -mt-space-sm mb-space-sm">
                    {favoriteError}
                </p>
            )}

            <span className="font-label-sm text-label-sm text-secondary uppercase">{treat.category}</span>
            <h3 className="font-headline-sm text-headline-sm text-primary mt-1">{treat.name}</h3>
            {treat.description && (
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{treat.description}</p>
            )}

            <div className="mt-auto pt-space-md flex flex-col gap-space-sm">
                <div className="flex items-center justify-between">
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

                {quantityInCart > 0 ? (
                    <>
                        <QuantityStepper
                            quantity={quantityInCart}
                            max={treat.stock}
                            onChange={(quantity) => updateQuantity(treat, quantity)}
                            label={treat.name}
                        />
                        {isMaxInCart && (
                            <p className="font-body-sm text-body-sm text-on-surface-variant text-center">
                                Max available
                            </p>
                        )}
                    </>
                ) : (
                    <button
                        type="button"
                        onClick={() => addToCart(treat)}
                        disabled={isSoldOut || cartLoading || cartError !== null} // off until we know what's already in the cart
                        className="w-full px-4 py-2.5 rounded-xl bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors disabled:bg-surface-variant disabled:text-on-surface-variant disabled:cursor-not-allowed"
                    >
                        {isSoldOut ? "Sold out" : "Add to cart"}
                    </button>
                )}
            </div>
        </article>
    );
}
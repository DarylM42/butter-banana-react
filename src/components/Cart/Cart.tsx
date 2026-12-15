import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useCart } from "../../hooks/useCart";
import { useCartLines } from "../../hooks/useCartLines";
import { formatPrice } from "../../utils/formatPrice";
import TreatsError from "../Menu/TreatsError";
import QuantityStepper from "./QuantityStepper";

export default function Cart() {
    const { user } = useAuth();
    const { updateQuantity, removeFromCart } = useCart();
    const { lines, subtotal, itemCount, missingIds, isLoading, error, cartError } = useCartLines();

    return (
        <div className="flex flex-col gap-space-lg">
            <header className="space-y-2">
                <span className="font-label-sm text-label-sm text-secondary uppercase">Ready when you are</span>
                <h1 className="font-headline-lg text-headline-lg text-primary">Your Cart</h1>
            </header>

            {/* Saved cart items whose treat was removed from the menu */}
            {missingIds.length > 0 && (
                <div role="alert" className="flex flex-wrap items-center justify-between gap-space-sm bg-error-container text-on-error-container rounded-xl px-4 py-3">
                    <p className="font-body-md text-body-md">
                        {missingIds.length === 1 ? "1 item in your cart is" : `${missingIds.length} items in your cart are`}{" "}
                        no longer on the menu.
                    </p>
                    <button
                        type="button"
                        onClick={() => removeFromCart(...missingIds)}
                        className="px-4 py-2 rounded-full bg-surface text-on-surface font-label-md text-label-md hover:bg-surface-container transition-colors"
                    >
                        Remove {missingIds.length === 1 ? "it" : "them"}
                    </button>
                </div>
            )}

            {isLoading ? (
                <p role="status" className="font-body-lg text-body-lg text-on-surface-variant">Loading your cart...</p>
            ) : error ? (
                <TreatsError />
            ) : cartError ? (
                <p className="font-body-lg text-body-lg text-on-surface-variant">Your cart isn't available right now.</p>
            ) : lines.length === 0 ? (
                <div className="bg-surface-container-lowest rounded-2xl p-8 shadow-sm flex flex-col items-start gap-space-sm">
                    <p className="font-body-lg text-body-lg text-on-surface-variant">Your cart is empty.</p>
                    <Link
                        to="/menu"
                        className="px-6 py-3 rounded-xl bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors"
                    >
                        Browse the menu
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
                    {/* Line items */}
                    <ul className="lg:col-span-8 flex flex-col gap-space-md">
                        {lines.map(({ treat, quantity, lineTotal }) => (
                            <li
                                key={treat.id}
                                className="flex flex-col sm:flex-row sm:items-center gap-space-md bg-surface-container-lowest rounded-2xl p-space-md shadow-sm"
                            >
                                <div className="w-20 h-20 shrink-0 rounded-xl bg-surface-container flex items-center justify-center overflow-hidden">
                                    {treat.image ? (
                                        <img src={treat.image} alt={treat.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <span className="material-symbols-outlined text-[36px] text-secondary" aria-hidden="true">
                                            bakery_dining
                                        </span>
                                    )}
                                </div>

                                <div className="flex-1 min-w-0">
                                    <h2 className="font-headline-sm text-headline-sm text-primary">{treat.name}</h2>
                                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                                        {formatPrice(treat.price)} each
                                    </p>
                                    {/* Stock dropped below what's in the cart because someone else bought some */}
                                    {quantity > treat.stock && (
                                        <p className="font-body-sm text-body-sm text-error">
                                            {treat.stock === 0 ? "Sold out. Please remove it." : `Only ${treat.stock} left. Please lower the quantity.`}
                                        </p>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => removeFromCart(treat.id)}
                                        className="mt-1 font-label-md text-label-md text-secondary hover:underline"
                                    >
                                        Remove
                                    </button>
                                </div>

                                <div className="w-full sm:w-44">
                                    <QuantityStepper
                                        quantity={quantity}
                                        max={treat.stock}
                                        onChange={(newQuantity) => updateQuantity(treat, newQuantity)}
                                        label={treat.name}
                                    />
                                </div>

                                <span className="sm:w-24 sm:text-right font-headline-sm text-headline-sm text-on-surface">
                                    {formatPrice(lineTotal)}
                                </span>
                            </li>
                        ))}
                    </ul>

                    {/* Summary */}
                    <aside className="lg:col-span-4 lg:sticky lg:top-28 bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-col gap-space-md">
                        <h2 className="font-headline-sm text-headline-sm text-primary">Order Summary</h2>
                        <div className="flex items-center justify-between font-body-lg text-body-lg text-on-surface">
                            <span>
                                Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})
                            </span>
                            <span className="font-semibold">{formatPrice(subtotal)}</span>
                        </div>
                        <Link
                            to="/checkout"
                            className="text-center px-6 py-3.5 rounded-xl bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors"
                        >
                            {user ? "Proceed to checkout" : "Sign in to check out"}
                        </Link>
                        <Link to="/menu" className="text-center font-label-md text-label-md text-secondary hover:underline">
                            Keep shopping
                        </Link>
                    </aside>
                </div>
            )}
        </div>
    );
}
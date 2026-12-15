import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { DeliveryDetails } from "../../types";
import { useAuth } from "../../hooks/useAuth";
import { useCart } from "../../hooks/useCart";
import { useCartLines } from "../../hooks/useCartLines";
import { useOrders } from "../../hooks/useOrders";
import { formatPrice } from "../../utils/formatPrice";
import { EMAIL_PATTERN, ZIP_PATTERN, isValidPhone } from "../../utils/validation";
import FormField from "../Auth/FormField";
import TreatsError from "../Menu/TreatsError";
import { useTreats } from "../../hooks/useTreats";

// Every field is a string while typing; notes is optional
type Fields = Required<DeliveryDetails>;
type Errors = Partial<Record<keyof Fields, string>>;

function validate(fields: Fields): Errors {
    const errors: Errors = {};
    if (!fields.name.trim()) errors.name = "Please enter your name.";
    if (!EMAIL_PATTERN.test(fields.email.trim())) errors.email = "Please enter a valid email address.";
    if (!isValidPhone(fields.phone)) errors.phone = "Please enter a 10-digit phone number.";
    if (!fields.address.trim()) errors.address = "Please enter your street address.";
    if (!fields.city.trim()) errors.city = "Please enter your city.";
    if (!ZIP_PATTERN.test(fields.zip.trim())) errors.zip = "Please enter a 5-digit ZIP code.";
    return errors;
}

// Signed-in only (see App.tsx)
export default function Checkout() {
    const { user } = useAuth();
    const { clearCart } = useCart();
    const { lines, subtotal, isLoading, error, cartError } = useCartLines();
    const { placeOrder } = useOrders();
    const { reload: reloadTreats } = useTreats();
    const navigate = useNavigate();

    // Name and email start filled in from the account
    const [fields, setFields] = useState<Fields>({
        name: user?.name ?? "",
        email: user?.email ?? "",
        phone: "",
        address: "",
        city: "",
        zip: "",
        notes: "",
    });
    const [errors, setErrors] = useState<Errors>({});
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    function updateField(name: keyof Fields) {
        return (value: string) => setFields((prev) => ({ ...prev, [name]: value }));
    }

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setSubmitError(null);

        const found = validate(fields);
        setErrors(found);
        if (Object.keys(found).length > 0) return;

        setIsSubmitting(true);
        try {
            const orderId = await placeOrder({
                // Only IDs and quantities: the database will set the prices and check stock
                items: lines.map(({ treat, quantity }) => ({ treatId: treat.id, quantity })),
                delivery: {
                    name: fields.name.trim(),
                    email: fields.email.trim(),
                    phone: fields.phone.trim(),
                    address: fields.address.trim(),
                    city: fields.city.trim(),
                    zip: fields.zip.trim(),
                    notes: fields.notes.trim() || undefined, // leave it out if empty
                },
            });
            // Leave the page first, THEN empty the cart (otherwise this page
            // would flash "your cart is empty" for a moment)
            navigate(`/orders/${orderId}`, { replace: true, state: { justPlaced: true } });
            clearCart();
            reloadTreats(); // stock just went down
        } catch (err) {
            setSubmitError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
            setIsSubmitting(false);
            reloadTreats(); // maybe something sold out: show the latest stock
        }
    }

    if (isLoading) {
        return <p role="status" className="font-body-lg text-body-lg text-on-surface-variant">Loading your order...</p>;
    }
    if (error) return <TreatsError />;

    if (cartError) {
        return <p className="font-body-lg text-body-lg text-on-surface-variant">Your cart isn't available right now.</p>;
    }

    if (lines.length === 0) {
        return (
            <div className="bg-surface-container-lowest rounded-2xl p-8 shadow-sm flex flex-col items-start gap-space-sm">
                <h1 className="font-headline-lg text-headline-lg text-primary">Checkout</h1>
                <p className="font-body-lg text-body-lg text-on-surface-variant">
                    Your cart is empty, so there's nothing to check out yet.
                </p>
                <Link
                    to="/menu"
                    className="px-6 py-3 rounded-xl bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors"
                >
                    Browse the menu
                </Link>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-space-lg">
            <header className="space-y-2">
                <span className="font-label-sm text-label-sm text-secondary uppercase">Almost there</span>
                <h1 className="font-headline-lg text-headline-lg text-primary">Checkout</h1>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
                {/* Delivery form */}
                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="lg:col-span-7 bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-col gap-space-md"
                >
                    <h2 className="font-headline-sm text-headline-sm text-primary">Delivery details</h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                        <FormField id="name" label="Name" autoComplete="name"
                            value={fields.name} onChange={updateField("name")} error={errors.name} />
                        <FormField id="phone" label="Phone" type="tel" autoComplete="tel" placeholder="(555) 123-4567"
                            value={fields.phone} onChange={updateField("phone")} error={errors.phone} />
                    </div>
                    <FormField id="email" label="Email" type="email" autoComplete="email"
                        value={fields.email} onChange={updateField("email")} error={errors.email} />
                    <FormField id="address" label="Street address" autoComplete="street-address"
                        placeholder="123 Main St, Apt 4"
                        value={fields.address} onChange={updateField("address")} error={errors.address} />
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-md">
                        <div className="sm:col-span-2">
                            <FormField id="city" label="City" autoComplete="address-level2"
                                value={fields.city} onChange={updateField("city")} error={errors.city} />
                        </div>
                        <FormField id="zip" label="ZIP code" autoComplete="postal-code"
                            value={fields.zip} onChange={updateField("zip")} error={errors.zip} />
                    </div>
                    <FormField id="notes" label="Notes (optional)" multiline rows={3}
                        placeholder="List any allergies or special events (birthday, anniversary...)"
                        value={fields.notes} onChange={updateField("notes")} />

                    {/* Placeholder until online payment exists */}
                    <div className="flex gap-space-sm items-start bg-surface-container-low rounded-xl px-4 py-3">
                        <span className="material-symbols-outlined text-secondary" aria-hidden="true">payments</span>
                        <p className="font-body-sm text-body-sm text-on-surface-variant">
                            <strong className="text-on-surface">Payment on delivery.</strong> Pay with cash or card when
                            your treats arrive. Online payment is coming soon.
                        </p>
                    </div>

                    {submitError && (
                        <p role="alert" className="font-body-sm text-body-sm text-on-error-container bg-error-container rounded-xl px-4 py-3">
                            {submitError}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="px-6 py-3.5 rounded-xl bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? "Placing your order..." : `Place order · ${formatPrice(subtotal)}`}
                    </button>
                </form>

                {/* Order summary */}
                <aside className="lg:col-span-5 lg:sticky lg:top-28 bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-col gap-space-md">
                    <h2 className="font-headline-sm text-headline-sm text-primary">Your order</h2>
                    <ul className="flex flex-col gap-space-sm">
                        {lines.map(({ treat, quantity, lineTotal }) => (
                            <li key={treat.id} className="flex justify-between gap-space-sm font-body-md text-body-md text-on-surface">
                                <span>
                                    {quantity} × {treat.name}
                                </span>
                                <span>{formatPrice(lineTotal)}</span>
                            </li>
                        ))}
                    </ul>
                    <div className="flex justify-between border-t border-outline-variant pt-space-md font-body-lg text-body-lg text-on-surface">
                        <span>Subtotal</span>
                        <span className="font-semibold">{formatPrice(subtotal)}</span>
                    </div>
                    <Link to="/cart" className="font-label-md text-label-md text-secondary hover:underline">
                        Edit cart
                    </Link>
                </aside>
            </div>
        </div>
    );
}
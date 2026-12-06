interface QuantityStepperProps {
    quantity: number;
    max: number; // usually the treat's stock
    onChange: (quantity: number) => void;
    label: string; // treat name, for screen readers
}

// - 2 + control. Used on menu cards and the cart page
export default function QuantityStepper({ quantity, max, onChange, label }: QuantityStepperProps) {
    const buttonClass =
        "w-10 h-10 rounded-full flex items-center justify-center bg-surface-container text-primary hover:bg-surface-container-high transition-colors disabled:opacity-40 disabled:cursor-not-allowed";

    return (
        <div className="flex items-center justify-between gap-space-sm">
            <button
                type="button"
                onClick={() => onChange(quantity - 1)}
                aria-label={quantity === 1 ? `Remove ${label} from cart` : `Remove one ${label}`}
                className={buttonClass}
            >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {quantity === 1 ? "delete" : "remove"}
                </span>
            </button>

            <span className="font-label-lg text-label-lg text-on-surface" aria-live="polite">
                {quantity} in cart
            </span>

            <button
                type="button"
                onClick={() => onChange(quantity + 1)}
                disabled={quantity >= max}
                aria-label={`Add one more ${label}`}
                className={buttonClass}
            >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    add
                </span>
            </button>
        </div>
    );
}

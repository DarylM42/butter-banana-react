// Turns 17.99 into "$17.99". One formatter, shared by every page.
const priceFormatter = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function formatPrice(amount: number): string {
    return priceFormatter.format(amount);
}

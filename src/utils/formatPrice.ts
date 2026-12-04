// Turns 17.99 into "$17.99". Create the formatter once and reuse it (Menu, Cart, Checkout).
const priceFormatter = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function formatPrice(amount: number): string {
    return priceFormatter.format(amount);
}

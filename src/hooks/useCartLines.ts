import type { Treat } from "../types";
import { useCart } from "./useCart";
import { useTreats } from "./useTreats";

export interface CartLine {
    treat: Treat;
    quantity: number;
    lineTotal: number; // price * quantity
}

// The cart only stores { treatId, quantity }. This joins it with the treats
// so pages get names, prices and pictures. Nothing here is stored: it's all derived.
export function useCartLines() {
    const { items } = useCart();
    const { treats, isLoading, error } = useTreats();

    const lines: CartLine[] = [];
    const missingIds: number[] = []; // in the cart, but no longer on the menu

    for (const item of items) {
        const treat = treats.find((t) => t.id === item.treatId);
        if (treat) {
            lines.push({ treat, quantity: item.quantity, lineTotal: treat.price * item.quantity });
        } else if (!isLoading && !error) {
            missingIds.push(item.treatId);
        }
    }

    const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
    const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0); // only treats still on the menu

    return { lines, subtotal, itemCount, missingIds, isLoading, error };
}

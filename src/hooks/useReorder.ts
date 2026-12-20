import type { Order, Treat } from "../types";
import { useCart } from "./useCart";
import { useTreats } from "./useTreats";

export interface ReorderResult {
    addedCount: number; // how many treats went into the cart
    notes: string[]; // anything we couldn't add, explained for the customer
}

// "Order again": puts an old order's treats back in the cart,
// checking today's menu and stock (the order only has a snapshot from back then).
export function useReorder() {
    const { treats, isLoading, error } = useTreats();
    const { getQuantity, addMany, isLoading: cartLoading, error: cartError } = useCart();

    function reorder(order: Order): ReorderResult {
        const entries: { treat: Treat; quantity: number }[] = [];
        const notes: string[] = [];
        let addedCount = 0;

        for (const item of order.items) {
            const treat = treats.find((t) => t.id === item.treatId);

            if (!treat) {
                notes.push(`${item.name} is no longer on the menu.`);
                continue;
            }
            if (treat.stock === 0) {
                notes.push(`${treat.name} is sold out right now.`);
                continue;
            }

            const canAdd = treat.stock - getQuantity(treat.id); // room left after what's already in the cart
            if (canAdd <= 0) {
                notes.push(`Your cart already has all the ${treat.name} we have.`);
                continue;
            }

            const quantity = Math.min(item.quantity, canAdd);
            if (quantity < item.quantity) {
                notes.push(`Only ${quantity} ${treat.name} could be added (limited stock).`);
            }
            entries.push({ treat, quantity });
            addedCount += quantity;
        }

        if (entries.length > 0) addMany(entries); // one cart update for everything
        return { addedCount, notes };
    }

    return { reorder, canReorder: !isLoading && !error && !cartLoading && !cartError }; // needs the menu and the cart first
}
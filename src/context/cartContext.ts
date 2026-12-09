import { createContext } from "react";
import type { CartItem, Treat } from "../types";

export interface CartContextValue {
    items: CartItem[];
    itemCount: number; // total number of treats
    getQuantity: (treatId: number) => number;
    addToCart: (treat: Treat) => void; // adds 1, never more than the treat's stock
    updateQuantity: (treat: Treat, quantity: number) => void; // for the Cart page
    addMany: (entries: { treat: Treat; quantity: number }[]) => void; // order again
    removeFromCart: (...treatIds: number[]) => void;
    clearCart: () => void;
}

export const CartContext = createContext<CartContextValue | undefined>(undefined);

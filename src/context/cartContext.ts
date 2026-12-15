import { createContext } from "react";
import type { CartItem, Treat } from "../types";

export interface CartContextValue {
    items: CartItem[]; // [] while loading or after a load error, so check those first
    itemCount: number; // total number of treats
    isLoading: boolean;
    error: string | null; // the saved cart couldn't be loaded
    reload: () => void;
    saveError: string | null; // the last change couldn't be saved (the cart is already put back)
    dismissSaveError: () => void;
    getQuantity: (treatId: number) => number;
    addToCart: (treat: Treat) => void; // adds 1, never more than the treat's stock
    updateQuantity: (treat: Treat, quantity: number) => void; // for the Cart page
    addMany: (entries: { treat: Treat; quantity: number }[]) => void; // order again
    removeFromCart: (...treatIds: number[]) => void;
    clearCart: () => void;
}

export const CartContext = createContext<CartContextValue | undefined>(undefined);

import { useState, type ReactNode } from "react";
import type { CartItem, Treat } from "../types";
import { readJson, writeJson } from "../utils/storage";
import { CartContext } from "./cartContext";

// One cart per browser, so guests can shop too. Cleared on sign-out
const CART_KEY = "bb-cart";

export function CartProvider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<CartItem[]>(() => readJson<CartItem[]>(CART_KEY, []));

    // Every change goes through here, so state and localstorage never disagree
    function saveItems(updated: CartItem[]) {
        setItems(updated);
        writeJson(CART_KEY, updated);
    }

    // add up the quantities
    const itemCount = items.reduce((total, item) => total + item.quantity, 0);

    function getQuantity(treatId: number) {
        return items.find((item) => item.treatId === treatId)?.quantity ?? 0;
    }

    function updateQuantity(treat: Treat, quantity: number) {
        const safeQuantity = Math.min(Math.max(quantity, 0), treat.stock); // keep between 0 and stock
        if (safeQuantity === 0) {
            removeFromCart(treat.id);
        } else if (getQuantity(treat.id) === 0) {
            saveItems([...items, { treatId: treat.id, quantity: safeQuantity }]); // new line in cart
        } else {
            saveItems(
                items.map((item) => (item.treatId === treat.id ? { ...item, quantity: safeQuantity } : item))
            );
        }
    }

    function addToCart(treat: Treat) {
        updateQuantity(treat, getQuantity(treat.id) + 1);
    }

    function removeFromCart(...treatIds: number[]) {
        saveItems(items.filter((item) => !treatIds.includes(item.treatId)));
    }

    function clearCart() {
        saveItems([]);
    }

    return (
        <CartContext.Provider
            value={{ items, itemCount, getQuantity, addToCart, updateQuantity, removeFromCart, clearCart }}
        >
            {children}
        </CartContext.Provider>
    );
}

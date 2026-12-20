import { useEffect, useRef, useState, type ReactNode } from "react";
import type { CartItem, Treat } from "../types";
import { useAuth } from "../hooks/useAuth";
import { loadCartWithGuestItems, removeCartItems, saveCartItems } from "../services/cart";
import { readJson, writeJson } from "../utils/storage";
import { CartContext } from "./cartContext";

// Guests: the cart lives in this browser (localStorage).
// Signed in: the cart lives in the database, so it follows them to any device.
// Signing in combines the guest cart into the saved one.
const CART_KEY = "bb-cart";

// Same pattern as FavoritesProvider: state remembers which user it belongs to
type Account = { userId: string, items: CartItem[] };
type UserMessage = { userId: string; message: string };

// Every cart change is one of these: some treats get a new quantity or some are removed
type CartChange = { set: CartItem[] } | { remove: number[] };

function applyChange(items: CartItem[], change: CartChange): CartItem[] {
    if ("remove" in change) return items.filter((item) => !change.remove.includes(item.treatId));

    const updated = [...items];
    for (const item of change.set) {
        const index = updated.findIndex((existing) => existing.treatId === item.treatId);
        if (index === -1) updated.push(item); // new line in the cart
        else updated[index] = item; // new quantity, same place in the list
    }
    return updated;
}

export function CartProvider({ children }: { children: ReactNode }) {
    const { user, isLoading: authLoading } = useAuth();
    const userId = user?.id ?? null;

    const [guestItems, setGuestItems] = useState<CartItem[]>(() => readJson<CartItem[]>(CART_KEY, []));
    const [account, setAccount] = useState<Account | null>(null);
    const [loadError, setLoadError] = useState<UserMessage | null>(null);
    const [failedSave, setFailedSave] = useState<UserMessage | null>(null);
    const [requestId, setRequestId] = useState(0);

    const saved = useRef<Account | null>(null); // what we know is in the database
    const queue = useRef<Promise<void>>(Promise.resolve()); // saves run one after another
    const pending = useRef(0); // saves not finished yet
    const hasFailed = useRef(false); // did any of them fail?

    // Derived for whoever is here right now
    const accountItems = account && account.userId === userId ? account.items : null; // null = not loaded
    const items = userId ? (accountItems ?? []) : guestItems;
    const error = loadError && loadError.userId === userId ? loadError.message : null;
    const saveError = failedSave && failedSave.userId === userId ? failedSave.message : null;
    const isLoading = authLoading || (userId !== null && accountItems === null && error === null);
    const itemCount = items.reduce((total, item) => total + item.quantity, 0);

    // Signed in: load the saved cart, with the guest cart combined into it
    useEffect(() => {
        if (!userId) return;
        const controller = new AbortController();

        loadCartWithGuestItems(userId, readJson<CartItem[]>(CART_KEY, []), controller.signal)
            .then((loaded) => {
                if (controller.signal.aborted) return;
                saved.current = { userId, items: loaded };
                setAccount({ userId, items: loaded });
                // Safely in the account now, so the browser copy can go
                setGuestItems([]);
                writeJson(CART_KEY, []);
            })
            .catch((err) => {
                if (controller.signal.aborted) return;
                console.error(err);
                setLoadError({ userId, message: "Sorry, we couldn't load your cart." });
            });
        return () => controller.abort();
    }, [userId, requestId]);

    function reload() {
        setLoadError(null);
        setAccount(null);
        setRequestId((id) => id + 1);
    }

    // Every change goes through here
    function changeCart(change: CartChange) {
        if (authLoading) return; // we don't know whose cart this is yet

        if (!userId) {
            const updated = applyChange(guestItems, change);
            setGuestItems(updated);
            writeJson(CART_KEY, updated);
            return;
        }

        if (!accountItems) return; // not loaded: changing it now could overwrite the saved cart
        setFailedSave(null);
        setAccount({ userId, items: applyChange(accountItems, change) }); // 1. the screen changes right away
        pending.current += 1;
        queue.current = queue.current.then(() => saveChange(userId, change)); // 2. saves run in order
    }

    async function saveChange(forUserId: string, change: CartChange) {
        try {
            if ("remove" in change) await removeCartItems(forUserId, change.remove);
            else await saveCartItems(forUserId, change.set);

            if (saved.current?.userId === forUserId) {
                saved.current = { userId: forUserId, items: applyChange(saved.current.items, change) };
            }
        } catch (err) {
            console.error(err);
            hasFailed.current = true;
        }

        // 3. After the last save, a failure brings back what's really in the database.
        pending.current -= 1;
        if (pending.current > 0 || !hasFailed.current) return;
        hasFailed.current = false;
        if (saved.current?.userId === forUserId) {
            setAccount(saved.current);
            setFailedSave({ userId: forUserId, message: "Couldn't save that cart change. Please try again." });
        }
    }

    function getQuantity(treatId: number) {
        return items.find((item) => item.treatId === treatId)?.quantity ?? 0;
    }

    function updateQuantity(treat: Treat, quantity: number) {
        const safeQuantity = Math.min(Math.max(quantity, 0), treat.stock); // between 0 and stock
        if (safeQuantity === 0) removeFromCart(treat.id);
        else changeCart({ set: [{ treatId: treat.id, quantity: safeQuantity }] });
    }

    function addToCart(treat: Treat) {
        updateQuantity(treat, getQuantity(treat.id) + 1);
    }

    // Adds several treats in one change ("Order again")
    function addMany(entries: { treat: Treat; quantity: number }[]) {
        const set = entries
            .map(({ treat, quantity }) => ({
                treatId: treat.id,
                quantity: Math.min(getQuantity(treat.id) + quantity, treat.stock), // never more than stock
            }))
            .filter((item) => item.quantity > 0);
        if (set.length > 0) changeCart({ set });
    }

    function removeFromCart(...treatIds: number[]) {
        if (treatIds.length > 0) changeCart({ remove: treatIds });
    }

    function clearCart() {
        removeFromCart(...items.map((item) => item.treatId));
    }

    return (
        <CartContext.Provider
            value={{
                items,
                itemCount,
                isLoading,
                error,
                reload,
                saveError,
                dismissSaveError: () => setFailedSave(null),
                getQuantity,
                addToCart,
                addMany,
                updateQuantity,
                removeFromCart,
                clearCart,
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

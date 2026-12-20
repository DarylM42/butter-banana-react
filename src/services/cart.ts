import { supabase } from "../lib/supabase";
import type { CartItem } from "../types";

// The one place saved carts are read and changed (signed-in customers only).
// Guests' carts stay in the browser: see CartProvider

export async function fetchCart(userId: string, signal?: AbortSignal): Promise<CartItem[]> {
    let query = supabase.from("cart_items").select("treat_id, quantity").eq("user_id", userId).order("treat_id");
    if (signal) query = query.abortSignal(signal);

    const { data, error } = await query;
    if (error) throw error;
    return (data as { treat_id: number; quantity: number }[]).map((row) => ({
        treatId: row.treat_id,
        quantity: row.quantity,
    }));
}

// "upsert" updates the row if it exists and inserts it if it doesn't
export async function saveCartItems(userId: string, items: CartItem[]): Promise<void> {
    const rows = items.map((item) => ({ user_id: userId, treat_id: item.treatId, quantity: item.quantity }));
    const { error } = await supabase.from("cart_items").upsert(rows, { onConflict: "user_id,treat_id" });
    if (error) throw error;
}

export async function removeCartItems(userId: string, treatIds: number[]): Promise<void> {
    const { error } = await supabase.from("cart_items").delete().eq("user_id", userId).in("treat_id", treatIds);
    if (error) throw error;
}

// Loads the saved cart and combines the guest cart into it.
// A treat in both keeps the larger quantity. That also makes this safe to run
// twice: combining the same guest cart again changes nothing.
export async function loadCartWithGuestItems(
    userId: string,
    guestItems: CartItem[],
    signal: AbortSignal
): Promise<CartItem[]> {
    const saved = await fetchCart(userId, signal);
    const toSave = guestItems.filter((guest) => {
        const match = saved.find((item) => item.treatId === guest.treatId);
        return !match || guest.quantity > match.quantity;
    });
    if (toSave.length === 0 || signal.aborted) return saved;

    // Saved separately, so a treat that was removed from the menu can't block the others
    await Promise.all(
        toSave.map(async (item) => {
            try {
                await saveCartItems(userId, [item]);
            } catch (err) {
                // 23503 = that treat no longer exists, so it's skipped
                if ((err as { code?: string }).code !== "23503") throw err;
            }
        })
    );
    return fetchCart(userId, signal); // what the database really has now
}
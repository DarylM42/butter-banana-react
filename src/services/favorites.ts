import { supabase } from "../lib/supabase";

// The one place favorites are read and saved.
// RLS already limits every query to the signed-in user's own rows;
// filtering by user_id as well keeps the intent clear and the query faster.

export async function fetchFavoriteIds(userId: string, signal: AbortSignal): Promise<number[]> {
    const { data, error } = await supabase
        .from("favorites")
        .select("treat_id")
        .eq("user_id", userId)
        .order("created_at")
        .abortSignal(signal);
    if (error) throw error;
    return (data as { treat_id: number }[]).map((row) => row.treat_id);
}

export async function addFavorite(userId: string, treatId: number): Promise<void> {
    const { error } = await supabase.from("favorites").insert({ user_id: userId, treat_id: treatId });
    // 23505 = "already exists" (hearted in another tab): that's the result we want
    if (error && error.code !== "23505") throw error;
}

export async function removeFavorite(userId: string, treatId: number): Promise<void> {
    const { error } = await supabase.from("favorites").delete().eq("user_id", userId).eq("treat_id", treatId);
    if (error) throw error;
}

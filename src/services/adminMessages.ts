import { supabase } from "../lib/supabase";
import type { SavedMessage } from "../types";

// Every message, newest first. The database gives customers none of them.
export async function fetchMessages(signal: AbortSignal): Promise<SavedMessage[]> {
    const { data, error } = await supabase
        .from("contact_messages")
        .select("id, name, email, phone, message, created_at, is_answered")
        .order("created_at", { ascending: false })
        .abortSignal(signal);
    if (error) throw error;

    return data.map((row) => ({
        id: row.id,
        name: row.name,
        email: row.email,
        phone: row.phone ?? undefined,
        message: row.message,
        createdAt: row.created_at,
        isAnswered: row.is_answered,
    }));
}

// The database only accepts this from admins (policy in messages.sql)
export async function setMessageAnswered(messageId: number, isAnswered: boolean): Promise<void> {
    const { data, error } = await supabase
        .from("contact_messages")
        .update({ is_answered: isAnswered })
        .eq("id", messageId)
        .select("id");
    if (error) throw error;
    if (data.length === 0) throw new Error("No message was changed (not an admin).");
}

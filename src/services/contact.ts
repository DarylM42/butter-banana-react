import { supabase } from "../lib/supabase";
import type { ContactMessage } from "../types";

// The one place contact messages are sent from.
// Anyone can send one, but only admins can read them (policies in schema.sql).
// The database fills in created_at itself.
export async function sendContactMessage(
    message: Omit<ContactMessage, "createdAt">,
    userId: string | null // null for guests
) : Promise<void> {
    const { error } = await supabase.from("contact_messages").insert({
        user_id: userId,
        name: message.name,
        email: message.email,
        phone: message.phone ?? null,
        message: message.message,
    });
    if (error) throw error;
}
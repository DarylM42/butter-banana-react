import type { ContactMessage } from "../types";
import { readJson, writeJson } from "../utils/storage";

// The ONE place contact messages are sent from.
// MOCK: saves to localStorage. With Supabase this becomes an insert into a
// "contact_messages" table, and the Contact page won't need to change.
const MESSAGES_KEY = "bb-contact-messages";

export async function sendContactMessage(message: Omit<ContactMessage, "createdAt">): Promise<void> {
    await new Promise((res) => setTimeout(res, 600)); // simulated network delay

    const saved = readJson<ContactMessage[]>(MESSAGES_KEY, []);
    writeJson(MESSAGES_KEY, [...saved, { ...message, createdAt: new Date().toISOString() }]);
}

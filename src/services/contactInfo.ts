import { supabase } from "../lib/supabase";
import type { ContactInfo } from "../types";

export async function fetchContactInfo(signal?: AbortSignal): Promise<ContactInfo> {
    let query = supabase
        .from("contact_info")
        .select("phone, email, reply_time, delivery_area, hours, socials")
        .eq("id", 1);
    if (signal) query = query.abortSignal(signal);

    const { data, error } = await query.single();
    if (error) throw error;

    return {
        phone: data.phone,
        email: data.email,
        replyTime: data.reply_time,
        deliveryArea: data.delivery_area ?? "",
        hours: data.hours,
        socials: data.socials,
    };
}

// The database only accepts this from admins (policy in contact_info.sql)
export async function updateContactInfo(info: ContactInfo): Promise<void> {
    const { data, error } = await supabase
        .from("contact_info")
        .update({
            phone: info.phone,
            email: info.email,
            reply_time: info.replyTime,
            delivery_area: info.deliveryArea || null, // blank = not shown
            hours: info.hours,
            socials: info.socials,
        })
        .eq("id", 1)
        .select("id");
    if (error) throw error;
    if (data.length === 0) throw new Error("The contact info wasn't changed (not an admin).");
}
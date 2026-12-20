import { supabase } from "../lib/supabase";
import type { AboutInfo } from "../types";
import { IMAGE_BUCKET } from "./treats";

const ORIGINAL_PHOTO = "/images/owner-pic.jpg"; // in public/images, used until a new one is uploaded

export async function fetchAbout(signal: AbortSignal): Promise<AboutInfo> {
    const { data, error } = await supabase
        .from("about")
        .select("name, title, quote, story, photo_path")
        .eq("id", 1)
        .abortSignal(signal)
        .single();
    if (error) throw error;

    return {
        name: data.name,
        title: data.title,
        quote: data.quote,
        story: data.story,
        photo: data.photo_path
            ? supabase.storage.from(IMAGE_BUCKET).getPublicUrl(data.photo_path).data.publicUrl
            : ORIGINAL_PHOTO,
        photoPath: data.photo_path ?? undefined,
    };
}

export interface AboutChanges {
    name: string;
    title: string;
    quote: string;
    story: string;
    photoPath?: string; // undefined = keep the current photo
}

// The database only accepts this from admins (policy in about.sql)
export async function updateAbout(changes: AboutChanges): Promise<void> {
    const { data, error } = await supabase
        .from("about")
        .update({
            name: changes.name,
            title: changes.title,
            quote: changes.quote,
            story: changes.story,
            photo_path: changes.photoPath,
        })
        .eq("id", 1)
        .select("id");
    if (error) throw error;
    if (data.length === 0) throw new Error("The About page wasn't changed (not an admin).");
}
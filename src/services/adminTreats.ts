import { supabase } from "../lib/supabase";
import type { TreatCategory } from "../types";
import { shrinkPhoto } from "../utils/shrinkPhoto";
import { IMAGE_BUCKET } from "./treats";

// Changes to the menu. The database only accepts these from admins
// (policies in schema.sql and admin.sql), no matter what the browser sends.

export interface TreatChanges {
    name?: string;
    category?: TreatCategory;
    price?: number;
    stock?: number;
    description?: string | null; // null = clear it
    isFeatured?: boolean;
    featuredNote?: string | null;
    imagePath?: string | null;
}

// A new treat needs at least these four
export type NewTreat = TreatChanges & Required<Pick<TreatChanges, "name" | "category" | "price" | "stock">>;

// App names -> database column names. Anything left undefined isn't sent,
// so the database keeps its current value.
function toRow(changes: TreatChanges) {
    return {
        name: changes.name,
        category: changes.category,
        price: changes.price,
        stock: changes.stock,
        description: changes.description,
        is_featured: changes.isFeatured,
        featured_note: changes.featuredNote,
        image_path: changes.imagePath,
    };
}

export async function createTreat(treat: NewTreat): Promise<void> {
    const { error } = await supabase.from("treats").insert(toRow(treat));
    if (error) throw error;
}

export async function updateTreat(treatId: number, changes: TreatChanges): Promise<void> {
    // When the rules block an update there's no error: it just changes 0 rows
    // .select() returns the rows that changed, so we can tell.
    const { data, error } = await supabase.from("treats").update(toRow(changes)).eq("id", treatId).select("id");
    if (error) throw error;
    if (data.length === 0) throw new Error("No treat was changed (removed already, or not an admin).");
}

export async function deleteTreat(treatId: number): Promise<void> {
    const { data, error } = await supabase.from("treats").delete().eq("id", treatId).select("id");
    if (error) throw error;
    if (data.length === 0) throw new Error("No treat was removed (removed already, or not an admin).");
}

// Returns the file's path, to save in the treat's image_path.
// Every upload gets a new name, so browsers never show an old saved copy.
export async function uploadTreatPhoto(file: File): Promise<string> {
    const photo = await shrinkPhoto(file);
    const path = `${crypto.randomUUID()}.jpg`;
    const { error } = await supabase.storage.from(IMAGE_BUCKET).upload(path, photo, { contentType: "image/jpeg" });
    if (error) throw error;
    return path;
}

// A leftover file does no harm, so a failure is just logged
export async function deleteTreatPhoto(path: string): Promise<void> {
    const { error } = await supabase.storage.from(IMAGE_BUCKET).remove([path]);
    if (error) console.error(error);
}
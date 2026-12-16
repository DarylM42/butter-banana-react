import { supabase } from "../lib/supabase";
import type { Treat, TreatCategory } from "../types";

export const IMAGE_BUCKET = "treat-images";

// A row exactly as the database stores it
interface TreatRow {
    id: number;
    name: string;
    category: TreatCategory;
    price: number;
    stock: number;
    image_path: string | null;
    description: string | null;
    is_featured: boolean;
    featured_note: string | null;
}

// Database row -> the treat shape the app uses
function toTreat(row: TreatRow): Treat {
    return {
        id: row.id,
        name: row.name,
        category: row.category,
        price: row.price,
        stock: row.stock,
        image: row.image_path
            ? supabase.storage.from(IMAGE_BUCKET).getPublicUrl(row.image_path).data.publicUrl
            : undefined,
        imagePath: row.image_path ?? undefined,
        description: row.description ?? undefined,
        isFeatured: row.is_featured,
        featuredNote: row.featured_note ?? undefined,
    };   
}

// The one place the menu is read from the database
export async function fetchTreats(signal?: AbortSignal): Promise<Treat[]> {
    let query = supabase
        .from("treats")
        .select("id, name, category, price, stock, image_path, description, is_featured, featured_note")
        .order("id");
    if (signal) query = query.abortSignal(signal);

    const { data, error } = await query;

    // Supabase doesn't throw when something goes wrong/ it returns an error, so we throw it
    if (error) throw error;
    return (data as TreatRow[]).map(toTreat);
}
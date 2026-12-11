import type { TreatCategory } from "../types";

// The treats themselves live in the Supabase "treats" table (see services/treats.ts).

// Order the categories appear in the menu
export const CATEGORIES: TreatCategory[] = [
    "Breads",
    "Signature Cookies",
    "Sandwich Cookies",
    "Bars & Squares",
];

// "Only N left" badge on cards and the Going Fast section on Home use the same limit
export const LOW_STOCK_LIMIT = 3;
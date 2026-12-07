import type { Treat, TreatCategory } from "../types";

// Order the categories appear in the menu
export const CATEGORIES: TreatCategory[] = [
    "Breads",
    "Signature Cookies",
    "Sandwich Cookies",
    "Bars & Squares",
];

// MOCK DATA from the Level 2 project (prices and stock are placeholders).
// This becomes the `treats` table in Supabase. Only useTreats() imports this file.
export const TREATS: Treat[] = [
    { id: 1, name: "Classic Banana Bread", category: "Breads", price: 17.99, stock: 5,
        image: "/images/treats/classic-banana-bread.jpg" },
    { id: 2, name: "Chocolate Chip Banana Bread", category: "Breads", price: 19.99, stock: 10,
        image: "/images/treats/chocolate-chip-banana-bread.jpg" },
    { id: 3, name: "Walnut Banana Bread", category: "Breads", price: 18.99, stock: 0,
        image: "/images/treats/walnut-banana-bread.jpg" },
    { id: 4, name: "Honey Vanilla Banana Bread", category: "Breads", price: 21.99, stock: 5 },
    { id: 5, name: "Sunshine Lemon Banana Bread", category: "Breads", price: 25.99, stock: 10,
        image: "/images/treats/sunshine-lemon-banana-bread.jpg" },
    { id: 6, name: "Golden Butter Pecan Loaf", category: "Breads", price: 19.99, stock: 0 },
    { id: 7, name: "Midnight Chunk", category: "Signature Cookies", price: 5.99, stock: 3 },
    { id: 8, name: "Warm Hug Peanut Butter", category: "Signature Cookies", price: 7.99, stock: 8 },
    { id: 9, name: "Golden Butter Pecan", category: "Signature Cookies", price: 9.99, stock: 3 },
    { id: 10, name: "Sunshine Lemon Sugar", category: "Signature Cookies", price: 14.99, stock: 0 },
    { id: 11, name: "Brown Sugar Shortbread", category: "Signature Cookies", price: 11.99, stock: 3 },
    { id: 12, name: "Strawberry Blush Linzer", category: "Sandwich Cookies", price: 29.99, stock: 3,
        image: "/images/treats/strawberry-blush-linzer.jpg" },
    { id: 13, name: "Dulce de Leche Linzer", category: "Sandwich Cookies", price: 31.99, stock: 0,
        image: "/images/treats/dulce-de-leche-linzer.jpg" },
    { id: 14, name: "Lemon Bars", category: "Bars & Squares", price: 21.99, stock: 5,
        image: "/images/treats/lemon-bars.jpg" },
    { id: 15, name: "Lemon Blueberry Squares", category: "Bars & Squares", price: 23.99, stock: 4,
        image: "/images/treats/blueberry-lemon.jpg" },
    { id: 16, name: "Coffee Cake Squares", category: "Bars & Squares", price: 25.99, stock: 0 },
    { id: 17, name: "Pecan Squares", category: "Bars & Squares", price: 33.99, stock: 2,
        image: "/images/treats/peacan-squares.jpg" },
];

// "Only N left" badge on cards and the Going Fast section on Home use the same limit
export const LOW_STOCK_LIMIT = 3;

// Featured on the Home page. PLACEHOLDER: pick any treat and write Adri's note.
// With Supabase this could become an "is_featured" column on the treats table.
export const BAKERS_PICK = {
    treatId: 1,
    note: "My grandmother's recipe, baked low and slow until the top cracks just right. Perfect with your morning coffee.",
};

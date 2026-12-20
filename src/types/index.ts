// Menu categories
export type TreatCategory = "Breads" | "Signature Cookies" | "Sandwich Cookies" | "Bars & Squares";

export type CategoryFilterValue = "All" | TreatCategory;

export interface Treat {
  id: number;
  name: string;
  category: TreatCategory;
  price: number;
  stock: number; // available = stock > 0 (calculated, never store it seperately)
  image?: string; // full link, for showing the picture
  imagePath?: string; // file name in Supabase Storage, for the admin page
  description?: string;
  isFeatured: boolean; // the Baker's pick
  featuredNote?: string;
}

export interface CartItem {
  treatId: number;
  quantity: number;
}

export interface OrderItem {
  treatId: number | null; // null if the treat was later removed from the menu
  name: string;
  price: number;
  quantity: number;
}

export interface DeliveryDetails {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  zip: string;
  notes?: string;
}

// Must match the check on orders.status in supabase/schema.sql
export type OrderStatus = "placed" | "baking" | "out_for_delivery" | "delivered" | "cancelled";

export interface Order {
  id: string;
  userId: string;
  createdAt: string; // ISO date string
  items: OrderItem[];
  subtotal: number;
  delivery: DeliveryDetails;
  status: OrderStatus;
  stockReturned: boolean; // cancelled and its treats went back in stock 
}

export interface ContactMessage {
  name: string;
  email: string;
  phone?: string; // optional
  message: string;
  createdAt: string; // ISO date string
}

// A contact message as the admin sees it
export interface SavedMessage extends ContactMessage {
  id: number;
  isAnswered: boolean;
}

export interface AboutInfo {
  name: string;
  title: string;
  quote: string;
  story: string; // a blank line starts a new paragraph
  photo: string; // full link, for showing the picture
  photoPath?: string; // file name in Supabase Storage, for the edit form
}

export interface User {
  id: string;
  name: string;
  email: string;
}

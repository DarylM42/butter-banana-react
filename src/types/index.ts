// Menu categories
export type TreatCategory = "Breads" | "Signature Cookies" | "Sandwich Cookies" | "Bars & Squares";

export type CategoryFilterValue = "All" | TreatCategory;

export interface Treat {
  id: number;
  name: string;
  category: TreatCategory;
  price: number;
  stock: number; // available = stock > 0 (calculated, never store it seperately)
  image?: string;
  description?: string;
  isFeatured: boolean; // the Baker's pick
  featuredNote?: string;
}

export interface CartItem {
  treatId: number;
  quantity: number;
}

export interface OrderItem {
  treatId: number;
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

export interface Order {
  id: string;
  userId: string;
  createdAt: string; // ISO date string
  items: OrderItem[];
  subtotal: number;
  delivery: DeliveryDetails;
  status: "placed"; // later: "baking" | "out for delivery" | "delivered"
}

export interface ContactMessage {
  name: string;
  email: string;
  phone?: string; // optional
  message: string;
  createdAt: string; // ISO date string
}

export interface User {
  id: string;
  name: string;
  email: string;
}

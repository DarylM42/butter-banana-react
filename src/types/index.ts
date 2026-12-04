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
}

export interface CartItem {
  treatId: number;
  treatName: string;
  quantity: number;
  price: number;
  totalPrice: number;
}

export interface Order {
  treatId: number;
  treatName: string;
  quantity: number;
  totalPrice: number;
}

export interface ContactMessage {
  name: string;
  phone: string;
  email: string;
  message: string;
  timestamp?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
}

// Core data types for the bakery app

export interface Treat {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  isAvailable: boolean;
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

import { createContext } from "react";
import type { User } from "../types";

export interface AuthContextValue {
    user: User | null;
    isLoading: boolean; // true until supabase tells us whether someone is signed in
    signUp: (name: string, email: string, password: string) => Promise<void>;
    signIn: (email: string, password: string) => Promise<void>;
    signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

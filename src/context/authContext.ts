import { createContext } from "react";
import type { User } from "../types";

export interface AuthContextValue {
    user: User | null;
    isLoading: boolean; // true until Supabase tells us whether someone is signed in
    isAdmin: boolean; // for showing admin pages. The database does the real checking
    isCheckingAdmin: boolean; // signed in, but we haven't read their role yet
    signUp: (name: string, email: string, password: string) => Promise<void>;
    signIn: (email: string, password: string) => Promise<void>;
    signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

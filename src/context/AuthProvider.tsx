import { useState, type ReactNode } from "react";
import type { User } from "../types";
import { AuthContext } from "./authContext";

/*
  MOCK AUTH: front-end only, for building the UI before Supabase.
  - Stores only name/email/id in localStorage, NEVER passwords.
  - Does not really check passwords (any password works for a registered email).
  When we add Supabase, only the insides of signUp/signIn/signOut change.
*/

const SESSION_KEY = "bb-session"; // who is signed in right now
const ACCOUNTS_KEY = "bb-mock-accounts"; // fake "database" of registered users

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback; // corrupted data shouldn't crash the app
  }
}

// Pretend network delay, so loading states get exercised like they will with Supabase
const fakeNetworkDelay = () => new Promise((resolve) => setTimeout(resolve, 400));

export function AuthProvider({ children }: { children: ReactNode }) {
  // Lazy initial state: read localStorage once, on first render, so a refresh keeps you signed in
  const [user, setUser] = useState<User | null>(() => readJson<User | null>(SESSION_KEY, null));

  async function signUp(name: string, email: string, password: string) {
    await fakeNetworkDelay();
    // The server re-checks rules even though the form already did (never trust the client)
    if (password.length < 8) throw new Error("Password must be at least 8 characters.");

    const accounts = readJson<User[]>(ACCOUNTS_KEY, []);
    const normalizedEmail = email.trim().toLowerCase();
    if (accounts.some((account) => account.email === normalizedEmail)) {
      throw new Error("An account with that email already exists.");
    }

    const newUser: User = { id: crypto.randomUUID(), name: name.trim(), email: normalizedEmail };
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([...accounts, newUser]));
    localStorage.setItem(SESSION_KEY, JSON.stringify(newUser));
    setUser(newUser);
  }

  async function signIn(email: string, password: string) {
    await fakeNetworkDelay();
    const accounts = readJson<User[]>(ACCOUNTS_KEY, []);
    const account = accounts.find((a) => a.email === email.trim().toLowerCase());
    // Same message whether the email or the password is wrong, so attackers
    // can't use the form to discover which emails have accounts.
    if (!account || password.length === 0) {
      throw new Error("Email or password is incorrect.");
    }
    localStorage.setItem(SESSION_KEY, JSON.stringify(account));
    setUser(account);
  }

  async function signOut() {
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
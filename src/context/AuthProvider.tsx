import { useEffect, useState, type ReactNode } from "react";
import type { AuthError, User as SupabaseUser } from "@supabase/supabase-js";
import type { User } from "../types";
import { supabase } from "../lib/supabase";
import { AuthContext } from "./authContext";

// Supabase's user object, the small user shape the app uses
function toUser(supabaseUser: SupabaseUser): User {
  const email = supabaseUser.email ?? "";
  return {
    id: supabaseUser.id,
    email,
    // saved at sign-up (options.data.name). Fall back to the start of the email just in case.
    name: (supabaseUser.user_metadata.name as string | undefined) ?? email.split("@")[0],
  };
}

// Supabase's error codes, message a customer understands
function friendlyMessage(error: AuthError): string {
  switch (error.code) {
    case "invalid_credentials":
      // same message for a wrong email or a wrong password, so the form
      // can't be used to find out which emails have accounts
      return "Email or password is incorrect.";
    case "user_already_exists":
      return "An account with that email already exists.";
    case "weak_password":
      return "Password must be at least 8 characters.";
    case "email_not_confirmed":
      return "Please confirm your email address, then sign in.";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Too many attempts. Please wait a minute and try again.";
    default:
      console.error(error); // keep the real details for us, in the console
      return "Something went wrong. Please try again.";
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true); // "still checking"

  // Whose role we've read, and what it was (tagged with the user, like favorites)
  const [roleCheck, setRoleCheck] = useState<{ userId: string; isAdmin: boolean } | null>(null);

  const userId = user?.id ?? null;
  const checkedRole = roleCheck && roleCheck.userId === userId ? roleCheck : null;
  const isAdmin = checkedRole?.isAdmin ?? false;
  const isCheckingAdmin = userId !== null && checkedRole === null;

  // Supabase saves the session in the browser itself. This listener runs once right away
  // (with the saved session, if any) and again on every sign-in or sign-out, even in another tab.
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session ? toUser(session.user) : null);
      setIsLoading(false);
    });
    return () => data.subscription.unsubscribe(); // cleanup: stop listening
  }, []);

  // The role lives in the profiles table, so look it up whenever the user changes
  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();

    supabase
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .abortSignal(controller.signal)
      .single()
      .then(({ data, error }) => {
        if (controller.signal.aborted) return;
        if (error) console.error(error); // can't tell? Then treat them as a customer
        setRoleCheck({ userId, isAdmin: data?.role === "admin" });
      });

    return () => controller.abort();
  }, [userId]);

  async function signUp(name: string, email: string, password: string) {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { name: name.trim() } }, // the database trigger copies this into profiles
    });
    if (error) throw new Error(friendlyMessage(error));
    // No session means Supabase wants the email confirmed first (currently turned off, but just in case)
    if (!data.session) throw new Error("Please check your email to confirm your account, then sign in.");
    setUser(toUser(data.session.user)); // update now, so the next page already knows who it is
  }

  async function signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw new Error(friendlyMessage(error));
    setUser(toUser(data.user));
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(friendlyMessage(error));
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, isAdmin, isCheckingAdmin, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}


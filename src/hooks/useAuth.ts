import { useContext } from "react";
import { AuthContext } from "../context/authContext";

// Any component can call: const { user, signIn, signOut } = useAuth();
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return context;
}
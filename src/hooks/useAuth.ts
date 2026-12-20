import { useContext } from "react";
import { AuthContext } from "../context/authContext";

// Gives any component the signed-in user, plus signIn and signOut
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return context;
}
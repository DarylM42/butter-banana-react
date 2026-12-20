import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

// Pages inside this need a sign-in. It's only a "door sign" for visitors:
// the real protection is Supabase row-level security.
export default function ProtectedRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  // Still checking who's signed in, so it's too early to redirect
  if (isLoading) {
    return <p role="status" className="font-body-lg text-body-lg text-on-surface-variant">Loading...</p>;
  }

  if (!user) {
    // Keeps where they were going, so Sign In can send them back there
    return <Navigate to="/signin" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />; // the page itself
}
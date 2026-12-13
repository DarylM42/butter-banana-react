import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

// Wrap routes in this to require sign-in. Remember: this is a UX "door sign",
// not security. Real protection comes from Supabase row-level security.
export default function ProtectedRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  // Still checking who's signed in: wait, don't redirect yet
  if (isLoading) {
    return <p role="status" className="font-body-lg text-body-lg text-on-surface-variant">Loading...</p>;
  }

  if (!user) {
    // Remember where they were going, so Sign In can send them back there
    return <Navigate to="/signin" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />; // render the child route
}
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

// Goes inside ProtectedRoute, so we already know someone is signed in.
// Like ProtectedRoute this is only the "door sign": the database's admin
// policies are what really stop customers from changing anything.
export default function AdminRoute() {
    const { isAdmin, isCheckingAdmin } = useAuth();

    if (isCheckingAdmin) {
        return <p role="status" className="font-body-lg text-body-lg text-on-surface-variant">Loading...</p>;
    }
    return isAdmin ? <Outlet /> : <Navigate to="/home" replace />;
}
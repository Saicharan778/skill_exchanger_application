import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute() {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>Loading your session...</div>;
  }

  if (!isAuthenticated) return <Navigate to="/signin" replace />;
  if (String(user?.role || user?.user?.role || "").toUpperCase() === "ADMIN") return <Navigate to="/admin" replace />;
  return <Outlet />;
}

import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

/**
 * Guards routes. Pass `role="admin"` or `role="seller"` to require a role.
 */
export default function ProtectedRoute({ children, role }) {
  const { isAuthenticated, isAdmin, isSeller, loading } = useAuth();
  const location = useLocation();

  if (loading) return null;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (role === "admin" && !isAdmin) return <Navigate to="/" replace />;
  if (role === "seller" && !isSeller) return <Navigate to="/" replace />;

  return children;
}

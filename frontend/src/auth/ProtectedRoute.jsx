import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { getRoleHome } from "./roles";

// Usage:
// <ProtectedRoute allowedRoles={[ROLES.FACULTY]}><FacultyPage /></ProtectedRoute>
export default function ProtectedRoute({ allowedRoles, children }) {
  const { user } = useAuth();
  const location = useLocation();

  // Not signed in: go to the login page and remember where they were heading.
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  // Signed in with the wrong role: send them to their own area.
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getRoleHome(user.role)} replace />;
  }

  return children;
}
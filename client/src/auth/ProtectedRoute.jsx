import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";
import { FullPageSpinner } from "../components/ui/Spinner.jsx";

export function ProtectedRoute({ allowedRoles, children }) {
  const { user, booting } = useAuth();
  const location = useLocation();

  if (booting) return <FullPageSpinner />;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/incidents" replace state={{ denied: true }} />;
  }
  return children;
}

export default ProtectedRoute;

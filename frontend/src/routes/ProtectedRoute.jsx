import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { ROLE_HOME } from "../utils/roles.js";

function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();

  // still checking the saved token
  if (loading) {
    return <p style={{ padding: 24 }}>Loading...</p>;
  }

  // not logged in
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // logged in, but this page is for another role
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={ROLE_HOME[user.role]} replace />;
  }

  return children;
}

export default ProtectedRoute;
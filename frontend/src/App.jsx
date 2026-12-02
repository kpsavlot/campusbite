import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Restaurants from "./pages/Restaurants.jsx";
import OwnerDashboard from "./pages/OwnerDashboard.jsx";
import DeliveryDashboard from "./pages/DeliveryDashboard.jsx";
import ProtectedRoute from "./routes/ProtectedRoute.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import { ROLE_HOME } from "./utils/roles.js";

// any unknown address: send the person to where they belong
function HomeRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return <p style={{ padding: 24 }}>Loading...</p>;
  }
  if (user) {
    return <Navigate to={ROLE_HOME[user.role]} replace />;
  }
  return <Navigate to="/login" replace />;
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/restaurants"
        element={
          <ProtectedRoute allowedRoles={["CUSTOMER"]}>
            <Restaurants />
          </ProtectedRoute>
        }
      />
      <Route
        path="/owner"
        element={
          <ProtectedRoute allowedRoles={["OWNER"]}>
            <OwnerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/delivery"
        element={
          <ProtectedRoute allowedRoles={["DELIVERY"]}>
            <DeliveryDashboard />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  );
}

export default App;
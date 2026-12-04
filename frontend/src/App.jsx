import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Restaurants from "./pages/Restaurants.jsx";
import OwnerDashboard from "./pages/OwnerDashboard.jsx";
import DeliveryDashboard from "./pages/DeliveryDashboard.jsx";
import ProtectedRoute from "./routes/ProtectedRoute.jsx";
import Layout from "./components/Layout.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import { ROLE_HOME } from "./utils/roles.js";
import RestaurantMenu from "./pages/RestaurantMenu.jsx";

import Cart from "./pages/Cart.jsx";
import MyOrders from "./pages/MyOrders.jsx";
import OrderDetail from "./pages/OrderDetail.jsx";
import AiInsights from "./pages/AiInsights.jsx";

import OwnerMenu from "./pages/OwnerMenu.jsx";
import OwnerOrders from "./pages/OwnerOrders.jsx";
import OwnerReturns from "./pages/OwnerReturns.jsx";

import DeliveryHistory from "./pages/DeliveryHistory.jsx";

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

// a protected page with the navbar around it
function Page({ roles, children }) {
  return (
    <ProtectedRoute allowedRoles={roles}>
      <Layout>{children}</Layout>
    </ProtectedRoute>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/restaurants"
        element={
          <Page roles={["CUSTOMER"]}>
            <Restaurants />
          </Page>
        }
      />
            <Route
        path="/restaurants/:id"
        element={
          <Page roles={["CUSTOMER"]}>
            <RestaurantMenu />
          </Page>
        }
      />
      <Route
        path="/cart"
        element={
          <Page roles={["CUSTOMER"]}>
            <Cart />
          </Page>
        }
      />
      <Route
        path="/orders"
        element={
          <Page roles={["CUSTOMER"]}>
            <MyOrders />
          </Page>
        }
      />
      <Route
        path="/orders/:id"
        element={
          <Page roles={["CUSTOMER"]}>
            <OrderDetail />
          </Page>
        }
      />
      <Route
        path="/ai"
        element={
          <Page roles={["CUSTOMER"]}>
            <AiInsights />
          </Page>
        }
      />
      <Route
        path="/owner"
        element={
          <Page roles={["OWNER"]}>
            <OwnerDashboard />
          </Page>
        }
      />
      <Route
        path="/owner/menu"
        element={
          <Page roles={["OWNER"]}>
            <OwnerMenu />
          </Page>
        }
      />
      <Route
        path="/owner/orders"
        element={
          <Page roles={["OWNER"]}>
            <OwnerOrders />
          </Page>
        }
      />
      <Route
        path="/owner/returns"
        element={
          <Page roles={["OWNER"]}>
            <OwnerReturns />
          </Page>
        }
      />
      <Route
        path="/delivery"
        element={
          <Page roles={["DELIVERY"]}>
            <DeliveryDashboard />
          </Page>
        }
      />
      <Route
        path="/delivery/history"
        element={
          <Page roles={["DELIVERY"]}>
            <DeliveryHistory />
          </Page>
        }
      />

      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  );
}

export default App;
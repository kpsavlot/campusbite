import { useAuth } from "../context/AuthContext.jsx";

function DeliveryDashboard() {
  const { user, logout } = useAuth();

  return (
    <div style={{ padding: 24 }}>
      <h1>Delivery Dashboard</h1>
      <p>Logged in as {user.name} ({user.role})</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
}

export default DeliveryDashboard;
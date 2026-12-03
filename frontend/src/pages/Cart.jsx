import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import EmptyState from "../components/EmptyState.jsx";
import StatusBadge from "../components/StatusBadge.jsx";

function Cart() {
  const { user } = useAuth();
  const { cart, total, maxQty, updateQuantity, removeItem, clearCart } = useCart();

  const [address, setAddress] = useState(user.address || "");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  async function handlePlaceOrder() {
    setError("");

    if (address.trim() === "") {
      setError("Please enter a delivery address");
      return;
    }

    setSubmitting(true);
    try {
      // only ids and quantities: the server decides prices and the total
      const body = {
        restaurant_id: cart.restaurantId,
        delivery_address: address.trim(),
        items: cart.items.map((item) => ({
          menu_item_id: item.menu_item_id,
          quantity: item.quantity,
        })),
      };

      const order = await api("/orders", {
        method: "POST",
        body: JSON.stringify(body),
      });

      setPlacedOrder(order);
      clearCart();
    } catch (err) {
      // the cart stays as it was, so the customer can fix the problem
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  // after a successful order
  if (placedOrder) {
    return (
      <div className="summary-box">
        <h1>Order placed!</h1>
        <p>
          Order #{placedOrder.id} from {placedOrder.restaurant_name}
        </p>
        <p className="cart-total">Total: Rs. {placedOrder.total_amount.toFixed(2)}</p>
        <p>
          Status: <StatusBadge status={placedOrder.status} /> Payment:{" "}
          <StatusBadge status={placedOrder.payment_status} />
        </p>
        <p className="muted">
          This is a demo payment, so no real money was charged.
        </p>
        <Link to="/restaurants">Browse more restaurants</Link>
        <br />
        <Link to="/orders">View my orders</Link>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div>
        <h1>Your cart</h1>
        <EmptyState message="Your cart is empty" />
        <p style={{ textAlign: "center" }}>
          <Link to="/restaurants">Browse restaurants</Link>
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1>Your cart</h1>
      <p className="muted">Ordering from {cart.restaurantName}</p>

      {cart.items.map((item) => (
        <div key={item.menu_item_id} className="cart-line">
          <div>
            <strong>{item.name}</strong>
            <p className="muted">Rs. {item.price.toFixed(2)} each</p>
          </div>

          <div className="qty">
            <button onClick={() => updateQuantity(item.menu_item_id, item.quantity - 1)}>
              -
            </button>
            <span>{item.quantity}</span>
            <button
              disabled={item.quantity >= maxQty}
              onClick={() => updateQuantity(item.menu_item_id, item.quantity + 1)}
            >
              +
            </button>
          </div>

          <div>
            <span className="price">Rs. {(item.price * item.quantity).toFixed(2)}</span>{" "}
            <button className="link-btn" onClick={() => removeItem(item.menu_item_id)}>
              Remove
            </button>
          </div>
        </div>
      ))}

      <div className="summary-box">
        <p className="cart-total">Estimated total: Rs. {total.toFixed(2)}</p>

        <div className="field">
          <label htmlFor="address">Delivery address</label>
          <input
            id="address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            maxLength={255}
          />
        </div>

        <ErrorMessage message={error} />

        <button className="btn" onClick={handlePlaceOrder} disabled={submitting}>
          {submitting ? "Placing order..." : "Place order"}
        </button>
        <p className="muted">Payment is a demo: nothing will be charged.</p>
      </div>
    </div>
  );
}

export default Cart;
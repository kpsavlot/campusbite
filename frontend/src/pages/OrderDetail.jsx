import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/client.js";
import Loader from "../components/Loader.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import OrderTracker from "../components/OrderTracker.jsx";
import { formatDate, formatMoney } from "../utils/format.js";

function OrderDetail() {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reason, setReason] = useState("");

  async function fetchOrder() {
    try {
      const data = await api("/orders/" + id);
      setOrder(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // load the order, then reload it every 15 seconds so the status stays fresh
  useEffect(() => {
    setLoading(true);
    setOrder(null);
    fetchOrder();
    const timer = setInterval(fetchOrder, 15000);

    // when the page closes, stop the timer
    return () => clearInterval(timer);
  }, [id]);

  // one helper for cancel, review and return: send, show a message, reload the order
  async function runAction(path, body, successMessage) {
    setActionError("");
    setNotice("");
    setBusy(true);
    try {
      await api(path, {
        method: "POST",
        body: body ? JSON.stringify(body) : undefined,
      });
      setNotice(successMessage);
      await fetchOrder();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function handleCancel() {
    if (window.confirm("Cancel this order?")) {
      runAction("/orders/" + id + "/cancel", null, "Order cancelled");
    }
  }

  function handleReview(event) {
    event.preventDefault();
    runAction(
      "/orders/" + id + "/review",
      { rating: Number(rating), comment: comment.trim() || null },
      "Thank you for your review!"
    );
  }

  function handleReturn(event) {
    event.preventDefault();
    if (reason.trim().length < 5) {
      setActionError("Please give a reason of at least 5 characters");
      return;
    }
    runAction(
      "/orders/" + id + "/return",
      { reason: reason.trim() },
      "Return requested. The restaurant will review it."
    );
  }

  if (loading) {
    return <Loader />;
  }

  if (!order) {
    return (
      <div>
        <ErrorMessage message={error || "Order not found"} />
        <Link to="/orders">Back to my orders</Link>
      </div>
    );
  }

  const canCancel = order.status === "PLACED";
  const canReview = order.status === "DELIVERED" && !order.review;
  const canReturn = order.status === "DELIVERED" && order.return_status === "NONE";

  return (
    <div>
      <Link className="back-link" to="/orders">
        &larr; My orders
      </Link>

      <div className="order-head">
        <h1>Order #{order.id}</h1>
        <StatusBadge status={order.status} />
      </div>
      <p>
        {order.restaurant_name} | <span className="muted">{formatDate(order.created_at)}</span>
      </p>

      <ErrorMessage message={error} />
      {notice && <div className="notice">{notice}</div>}
      <ErrorMessage message={actionError} />

      <OrderTracker status={order.status} />
      <button className="btn btn-inline btn-secondary" onClick={fetchOrder}>
        Refresh
      </button>
      <span className="muted"> Updates automatically every 15 seconds</span>

      <div className="section">
        <h3>Items</h3>
        {order.items.map((item) => (
          <div key={item.menu_item_id} className="line">
            <span>
              {item.quantity} x {item.name}
            </span>
            <span>{formatMoney(item.unit_price * item.quantity)}</span>
          </div>
        ))}
        <div className="line">
          <strong>Total</strong>
          <strong>{formatMoney(order.total_amount)}</strong>
        </div>
      </div>

      <div className="section">
        <h3>Delivery</h3>
        <p>{order.delivery_address}</p>
        {order.delivery_partner ? (
          <p>
            Delivery partner: {order.delivery_partner.name}
            {order.delivery_partner.phone && " (" + order.delivery_partner.phone + ")"}
          </p>
        ) : (
          <p className="muted">No delivery partner assigned yet</p>
        )}
      </div>

      <div className="section">
        <h3>Payment and returns</h3>
        <p>
          Payment: <StatusBadge status={order.payment_status} />
        </p>
        {order.return_status !== "NONE" && (
          <p>
            Return: <StatusBadge status={order.return_status} />
            <br />
            <span className="muted">Reason: {order.return_reason}</span>
          </p>
        )}
        {canReturn && (
          <form onSubmit={handleReturn}>
            <div className="field">
              <label htmlFor="reason">Request a return or refund (give a reason)</label>
              <textarea
                id="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                maxLength={500}
              />
            </div>
            <button className="btn btn-inline" type="submit" disabled={busy}>
              {busy ? "Sending..." : "Request return"}
            </button>
          </form>
        )}
      </div>

      {order.status === "DELIVERED" && (
        <div className="section">
          <h3>Your review</h3>
          {order.review ? (
            <div>
              <p>Rating: {order.review.rating} / 5</p>
              {order.review.comment && <p>{order.review.comment}</p>}
            </div>
          ) : (
            canReview && (
              <form onSubmit={handleReview}>
                <div className="field">
                  <label htmlFor="rating">Rating</label>
                  <select id="rating" value={rating} onChange={(e) => setRating(e.target.value)}>
                    <option value="5">5 - Excellent</option>
                    <option value="4">4 - Good</option>
                    <option value="3">3 - Okay</option>
                    <option value="2">2 - Poor</option>
                    <option value="1">1 - Terrible</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="comment">Comment (optional)</label>
                  <textarea
                    id="comment"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    maxLength={1000}
                  />
                </div>
                <button className="btn btn-inline" type="submit" disabled={busy}>
                  {busy ? "Sending..." : "Submit review"}
                </button>
              </form>
            )
          )}
        </div>
      )}

      {canCancel && (
        <div className="actions">
          <button className="btn btn-inline btn-danger" disabled={busy} onClick={handleCancel}>
            {busy ? "Please wait..." : "Cancel order"}
          </button>
        </div>
      )}
    </div>
  );
}

export default OrderDetail;
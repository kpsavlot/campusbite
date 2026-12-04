import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import Loader from "../components/Loader.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Pagination from "../components/Pagination.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { formatDate, formatMoney } from "../utils/format.js";

function DeliveryHistory() {
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    api("/delivery/history?page=" + page + "&limit=8")
      .then((data) => {
        if (!cancelled) {
          setOrders(data.items);
          setPages(data.pages);
          setTotal(data.total);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [page, reloadKey]);

  return (
    <div>
      <h1>Delivery history</h1>
      <p className="muted">Completed deliveries: {total}</p>

      <ErrorMessage message={error} onRetry={() => setReloadKey(reloadKey + 1)} />

      {loading ? (
        <Loader />
      ) : orders.length === 0 && !error ? (
        <EmptyState message="You have not completed any deliveries yet" />
      ) : (
        orders.map((order) => (
          <div key={order.id} className="order-card">
            <div className="order-head">
              <strong>Order #{order.id}</strong>
              <StatusBadge status={order.status} />
            </div>
            <p className="muted">
              {order.restaurant_name} | Completed {formatDate(order.updated_at)}
            </p>
            <p>Customer: {order.customer.name}</p>
            <p className="muted">Delivered to: {order.delivery_address}</p>
            <p>{order.items.map((item) => item.quantity + " x " + item.name).join(", ")}</p>
            <p className="price">{formatMoney(order.total_amount)}</p>
          </div>
        ))
      )}

      <Pagination page={page} pages={pages} onChange={setPage} />
    </div>
  );
}

export default DeliveryHistory;
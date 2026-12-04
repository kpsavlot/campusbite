import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import Loader from "../components/Loader.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Pagination from "../components/Pagination.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { DELIVERY_NEXT_STEP } from "../utils/orderStatus.js";
import { formatDate, formatMoney } from "../utils/format.js";

const FILTER_OPTIONS = [
  { value: "", label: "Active deliveries" },
  { value: "ASSIGNED", label: "Assigned" },
  { value: "OUT_FOR_DELIVERY", label: "Out for delivery" },
  { value: "DELIVERED", label: "Delivered" },
];

function DeliveryDashboard() {
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    const params = new URLSearchParams();
    params.set("page", page);
    params.set("limit", 5);
    if (statusFilter) {
      params.set("status", statusFilter);
    }

    api("/delivery/orders?" + params.toString())
      .then((data) => {
        if (!cancelled) {
          setOrders(data.items);
          setPages(data.pages);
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
  }, [page, statusFilter, reloadKey]);

  function handleFilterChange(event) {
    setStatusFilter(event.target.value);
    setPage(1); // a new filter always starts at page 1
  }

  async function handleStatus(order, nextStep) {
    // marking an order delivered cannot be undone, so ask first
    if (nextStep.status === "DELIVERED") {
      const ok = window.confirm("Mark order #" + order.id + " as delivered?");
      if (!ok) {
        return;
      }
    }

    setActionError("");
    setNotice("");
    setBusyId(order.id);
    try {
      await api("/delivery/orders/" + order.id + "/status", {
        method: "PATCH",
        body: JSON.stringify({ status: nextStep.status }),
      });

      if (nextStep.status === "DELIVERED") {
        setNotice("Order #" + order.id + " was delivered. You can find it under History.");
      } else {
        setNotice("Order #" + order.id + " is now out for delivery");
      }
      setReloadKey(reloadKey + 1);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <div className="section-head">
        <h1>My deliveries</h1>
        <button
          className="btn btn-inline btn-secondary"
          onClick={() => setReloadKey(reloadKey + 1)}
        >
          Refresh
        </button>
      </div>

      <div className="search-bar">
        <select value={statusFilter} onChange={handleFilterChange}>
          {FILTER_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {notice && <div className="notice">{notice}</div>}
      <ErrorMessage message={actionError} />
      <ErrorMessage message={error} onRetry={() => setReloadKey(reloadKey + 1)} />

      {loading ? (
        <Loader />
      ) : orders.length === 0 && !error ? (
        <EmptyState
          message={statusFilter ? "No orders with this status" : "No active deliveries right now"}
        />
      ) : (
        orders.map((order) => {
          const nextStep = DELIVERY_NEXT_STEP[order.status];

          return (
            <div key={order.id} className="order-card">
              <div className="order-head">
                <strong>Order #{order.id}</strong>
                <StatusBadge status={order.status} />
              </div>
              <p className="muted">
                {order.restaurant_name} | Last update {formatDate(order.updated_at)}
              </p>

              <p>
                <strong>Customer:</strong> {order.customer.name}
              </p>
              {order.customer.phone && (
                <p>
                  <strong>Phone:</strong>{" "}
                  <a href={"tel:" + order.customer.phone}>{order.customer.phone}</a>
                </p>
              )}
              <p>
                <strong>Deliver to:</strong> {order.delivery_address}
              </p>

              <p>{order.items.map((item) => item.quantity + " x " + item.name).join(", ")}</p>
              <p className="price">{formatMoney(order.total_amount)}</p>

              {nextStep && (
                <div className="actions">
                  <button
                    className="btn btn-inline"
                    disabled={busyId === order.id}
                    onClick={() => handleStatus(order, nextStep)}
                  >
                    {busyId === order.id ? "Please wait..." : nextStep.label}
                  </button>
                </div>
              )}
            </div>
          );
        })
      )}

      <Pagination page={page} pages={pages} onChange={setPage} />
    </div>
  );
}

export default DeliveryDashboard;
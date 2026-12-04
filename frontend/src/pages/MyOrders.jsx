import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client.js";
import Loader from "../components/Loader.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Pagination from "../components/Pagination.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { ALL_STATUSES } from "../utils/orderStatus.js";
import { formatDate, formatMoney } from "../utils/format.js";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [filters, setFilters] = useState({ status: "", from: "", to: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  // dates look like 2026-12-03, so comparing them as text works
  let dateError = "";
  if (filters.from && filters.to && filters.from > filters.to) {
    dateError = "The 'from' date cannot be after the 'to' date";
  }

  useEffect(() => {
    // do not call the backend while the dates are wrong
    if (dateError) {
      setOrders([]);
      setPages(1);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError("");

    const params = new URLSearchParams();
    params.set("page", page);
    params.set("limit", 5);
    if (filters.status) {
      params.set("status", filters.status);
    }
    if (filters.from) {
      params.set("from_date", filters.from);
    }
    if (filters.to) {
      params.set("to_date", filters.to);
    }

    api("/orders?" + params.toString())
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
  }, [page, filters, reloadKey, dateError]);

  function handleFilterChange(event) {
    setFilters({ ...filters, [event.target.name]: event.target.value });
    setPage(1); // a new filter always starts at page 1
  }

  function handleReset() {
    setFilters({ status: "", from: "", to: "" });
    setPage(1);
  }

  async function handleCancel(order) {
    const ok = window.confirm("Cancel order #" + order.id + "?");
    if (!ok) {
      return;
    }

    setNotice("");
    setBusyId(order.id);
    try {
      await api("/orders/" + order.id + "/cancel", { method: "POST" });
      setNotice("Order #" + order.id + " was cancelled");
      setReloadKey(reloadKey + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  const filtersActive = filters.status || filters.from || filters.to;

  return (
    <div>
      <h1>My orders</h1>

      <div className="search-bar">
        <select name="status" value={filters.status} onChange={handleFilterChange}>
          <option value="">All statuses</option>
          {ALL_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status.split("_").join(" ")}
            </option>
          ))}
        </select>

        <label>
          From <input type="date" name="from" value={filters.from} onChange={handleFilterChange} />
        </label>
        <label>
          To <input type="date" name="to" value={filters.to} onChange={handleFilterChange} />
        </label>

        {filtersActive && (
          <button className="btn btn-inline btn-secondary" onClick={handleReset}>
            Reset
          </button>
        )}
      </div>

      <ErrorMessage message={dateError} />
      {notice && <div className="notice">{notice}</div>}
      <ErrorMessage message={error} onRetry={() => setReloadKey(reloadKey + 1)} />

      {loading ? (
        <Loader />
      ) : orders.length === 0 && !error && !dateError ? (
        <EmptyState
          message={filtersActive ? "No orders match these filters" : "You have not placed any orders yet"}
        />
      ) : (
        orders.map((order) => (
          <div key={order.id} className="order-card">
            <div className="order-head">
              <strong>Order #{order.id}</strong>
              <StatusBadge status={order.status} />
            </div>
            <p>{order.restaurant_name}</p>
            <p className="muted">{formatDate(order.created_at)}</p>
            <p>{order.items.map((item) => item.quantity + " x " + item.name).join(", ")}</p>
            <p className="price">{formatMoney(order.total_amount)}</p>
            <p>
              Payment: <StatusBadge status={order.payment_status} />
              {order.return_status !== "NONE" && (
                <span>
                  {" "}
                  Return: <StatusBadge status={order.return_status} />
                </span>
              )}
            </p>

            <div className="actions">
              <Link className="btn btn-inline btn-link" to={"/orders/" + order.id}>
                View details
              </Link>
              {order.status === "PLACED" && (
                <button
                  className="btn btn-inline btn-danger"
                  disabled={busyId === order.id}
                  onClick={() => handleCancel(order)}
                >
                  {busyId === order.id ? "Cancelling..." : "Cancel order"}
                </button>
              )}
            </div>
          </div>
        ))
      )}

      <Pagination page={page} pages={pages} onChange={setPage} />
    </div>
  );
}

export default MyOrders;
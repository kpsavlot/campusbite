import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import Loader from "../components/Loader.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Pagination from "../components/Pagination.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { ALL_STATUSES, OWNER_NEXT_STEP } from "../utils/orderStatus.js";
import { formatDate, formatMoney } from "../utils/format.js";

function OwnerOrders() {
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [filters, setFilters] = useState({ status: "", from: "", to: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [partners, setPartners] = useState([]);
  const [partnerChoice, setPartnerChoice] = useState({}); // order id -> chosen partner id
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [busyId, setBusyId] = useState(null);

  let dateError = "";
  if (filters.from && filters.to && filters.from > filters.to) {
    dateError = "The 'from' date cannot be after the 'to' date";
  }

  // the delivery partners for the dropdown: load once
  useEffect(() => {
    api("/owner/delivery-partners")
      .then((data) => setPartners(data))
      .catch((err) => setActionError(err.message));
  }, []);

  useEffect(() => {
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

    api("/owner/orders?" + params.toString())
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
    setPage(1);
  }

  function handleReset() {
    setFilters({ status: "", from: "", to: "" });
    setPage(1);
  }

  async function handleStatus(order, newStatus) {
    setActionError("");
    setNotice("");
    setBusyId(order.id);
    try {
      await api("/owner/orders/" + order.id + "/status", {
        method: "PATCH",
        body: JSON.stringify({ status: newStatus }),
      });
      setNotice("Order #" + order.id + " is now " + newStatus.split("_").join(" "));
      setReloadKey(reloadKey + 1);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleAssign(order) {
    const partnerId = partnerChoice[order.id];
    if (!partnerId) {
      setActionError("Choose a delivery partner first");
      return;
    }

    setActionError("");
    setNotice("");
    setBusyId(order.id);
    try {
      await api("/owner/orders/" + order.id + "/assign", {
        method: "POST",
        body: JSON.stringify({ delivery_partner_id: Number(partnerId) }),
      });
      setNotice("Order #" + order.id + " was assigned to a delivery partner");
      setReloadKey(reloadKey + 1);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  const filtersActive = filters.status || filters.from || filters.to;

  return (
    <div>
      <div className="section-head">
        <h1>Orders</h1>
        <button className="btn btn-inline btn-secondary" onClick={() => setReloadKey(reloadKey + 1)}>
          Refresh
        </button>
      </div>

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
      <ErrorMessage message={actionError} />
      <ErrorMessage message={error} onRetry={() => setReloadKey(reloadKey + 1)} />

      {loading ? (
        <Loader />
      ) : orders.length === 0 && !error && !dateError ? (
        <EmptyState message={filtersActive ? "No orders match these filters" : "No orders yet"} />
      ) : (
        orders.map((order) => {
          const nextStep = OWNER_NEXT_STEP[order.status];

          return (
            <div key={order.id} className="order-card">
              <div className="order-head">
                <strong>Order #{order.id}</strong>
                <StatusBadge status={order.status} />
              </div>
              <p className="muted">{formatDate(order.created_at)}</p>
              <p>
                Customer: {order.customer.name}
                {order.customer.phone && " (" + order.customer.phone + ")"}
              </p>
              <p className="muted">Deliver to: {order.delivery_address}</p>
              <p>{order.items.map((item) => item.quantity + " x " + item.name).join(", ")}</p>
              <p className="price">{formatMoney(order.total_amount)}</p>
              {order.delivery_partner && <p>Delivery partner: {order.delivery_partner.name}</p>}
              {order.return_status !== "NONE" && (
                <p>
                  Return: <StatusBadge status={order.return_status} />
                </p>
              )}

              <div className="actions">
                {nextStep && (
                  <button
                    className="btn btn-inline"
                    disabled={busyId === order.id}
                    onClick={() => handleStatus(order, nextStep.status)}
                  >
                    {busyId === order.id ? "Please wait..." : nextStep.label}
                  </button>
                )}

                {order.status === "READY" && (
                  <>
                    <select
                      value={partnerChoice[order.id] || ""}
                      onChange={(e) => setPartnerChoice({ ...partnerChoice, [order.id]: e.target.value })}
                    >
                      <option value="">Choose delivery partner</option>
                      {partners.map((partner) => (
                        <option key={partner.id} value={partner.id}>
                          {partner.name}
                          {partner.phone && " (" + partner.phone + ")"}
                        </option>
                      ))}
                    </select>
                    <button
                      className="btn btn-inline"
                      disabled={busyId === order.id}
                      onClick={() => handleAssign(order)}
                    >
                      {busyId === order.id ? "Please wait..." : "Assign"}
                    </button>
                  </>
                )}
              </div>

              {(order.status === "ASSIGNED" || order.status === "OUT_FOR_DELIVERY") && (
                <p className="muted">Waiting for the delivery partner to update this order.</p>
              )}
            </div>
          );
        })
      )}

      <Pagination page={page} pages={pages} onChange={setPage} />
    </div>
  );
}

export default OwnerOrders;
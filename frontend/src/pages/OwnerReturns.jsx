import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import Loader from "../components/Loader.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Pagination from "../components/Pagination.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { formatDate, formatMoney } from "../utils/format.js";

const TABS = [
  { value: "REQUESTED", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
];

function OwnerReturns() {
  const [returnStatus, setReturnStatus] = useState("REQUESTED");
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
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
    params.set("return_status", returnStatus);
    params.set("page", page);
    params.set("limit", 5);

    api("/owner/returns?" + params.toString())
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
  }, [returnStatus, page, reloadKey]);

  function changeTab(value) {
    setReturnStatus(value);
    setPage(1);
    setNotice("");
    setActionError("");
  }

  // action is "approve" or "reject"
  async function decide(order, action) {
    let question = "Reject the return request for order #" + order.id + "?";
    if (action === "approve") {
      question =
        "Approve the return and refund " + formatMoney(order.total_amount) + " for order #" + order.id + "?";
    }
    if (!window.confirm(question)) {
      return;
    }

    setActionError("");
    setNotice("");
    setBusyId(order.id);
    try {
      await api("/owner/returns/" + order.id + "/" + action, { method: "POST" });
      setNotice(
        action === "approve"
          ? "Return approved. Order #" + order.id + " was refunded."
          : "Return rejected for order #" + order.id + "."
      );
      setReloadKey(reloadKey + 1);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <h1>Returns and refunds</h1>

      <div className="tabs">
        {TABS.map((tab) => (
          <button
            key={tab.value}
            className={returnStatus === tab.value ? "tab active" : "tab"}
            onClick={() => changeTab(tab.value)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {notice && <div className="notice">{notice}</div>}
      <ErrorMessage message={actionError} />
      <ErrorMessage message={error} onRetry={() => setReloadKey(reloadKey + 1)} />

      {loading ? (
        <Loader />
      ) : orders.length === 0 && !error ? (
        <EmptyState message="Nothing here" />
      ) : (
        orders.map((order) => (
          <div key={order.id} className="order-card">
            <div className="order-head">
              <strong>Order #{order.id}</strong>
              <StatusBadge status={order.return_status} />
            </div>
            <p className="muted">Ordered {formatDate(order.created_at)}</p>
            <p>
              Customer: {order.customer.name}
              {order.customer.phone && " (" + order.customer.phone + ")"}
            </p>
            <p>{order.items.map((item) => item.quantity + " x " + item.name).join(", ")}</p>
            <p className="price">{formatMoney(order.total_amount)}</p>
            <p>
              Reason: <em>{order.return_reason}</em>
            </p>
            <p>
              Order status: <StatusBadge status={order.status} /> Payment:{" "}
              <StatusBadge status={order.payment_status} />
            </p>

            {order.return_status === "REQUESTED" && (
              <div className="actions">
                <button
                  className="btn btn-inline"
                  disabled={busyId === order.id}
                  onClick={() => decide(order, "approve")}
                >
                  {busyId === order.id ? "Please wait..." : "Approve and refund"}
                </button>
                <button
                  className="btn btn-inline btn-danger"
                  disabled={busyId === order.id}
                  onClick={() => decide(order, "reject")}
                >
                  Reject
                </button>
              </div>
            )}
          </div>
        ))
      )}

      <Pagination page={page} pages={pages} onChange={setPage} />
    </div>
  );
}

export default OwnerReturns;
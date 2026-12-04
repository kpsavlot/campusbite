import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client.js";
import Loader from "../components/Loader.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import EmptyState from "../components/EmptyState.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { formatDate, formatMoney } from "../utils/format.js";

function OwnerDashboard() {
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState("");

  const [reminders, setReminders] = useState([]);
  const [reminderTotal, setReminderTotal] = useState(0);
  const [reminderError, setReminderError] = useState("");
  const [busy, setBusy] = useState(false);

  async function loadStats() {
    setStatsLoading(true);
    setStatsError("");
    try {
      const data = await api("/owner/stats");
      setStats(data);
    } catch (err) {
      setStatsError(err.message);
    } finally {
      setStatsLoading(false);
    }
  }

  async function loadReminders() {
    try {
      const data = await api("/owner/reminders?page=1&limit=10");
      setReminders(data.items);
      setReminderTotal(data.total);
      setReminderError("");
    } catch (err) {
      setReminderError(err.message);
    }
  }

  // statistics load once
  useEffect(() => {
    loadStats();
  }, []);

  // reminders load now, and again every 30 seconds
  useEffect(() => {
    loadReminders();
    const timer = setInterval(loadReminders, 30000);

    // when the page closes, stop the timer
    return () => clearInterval(timer);
  }, []);

  async function markRead(id) {
    setBusy(true);
    try {
      await api("/owner/reminders/" + id + "/read", { method: "PATCH" });
      await loadReminders();
    } catch (err) {
      setReminderError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function markAllRead() {
    setBusy(true);
    try {
      await api("/owner/reminders/read-all", { method: "POST" });
      await loadReminders();
    } catch (err) {
      setReminderError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="section-head">
        <h1>Owner dashboard</h1>
        <button className="btn btn-inline btn-secondary" onClick={loadStats}>
          Refresh statistics
        </button>
      </div>

      <ErrorMessage message={statsError} onRetry={loadStats} />

      {statsLoading && !stats ? (
        <Loader />
      ) : (
        stats && (
          <div>
            <div className="stats-grid">
              <div className="stat-card">
                <p className="stat-label">Total orders</p>
                <p className="stat-value">{stats.total_orders}</p>
              </div>
              <div className="stat-card">
                <p className="stat-label">Revenue (delivered orders)</p>
                <p className="stat-value">{formatMoney(stats.revenue)}</p>
              </div>
              <div className="stat-card">
                <p className="stat-label">Refunded</p>
                <p className="stat-value">{formatMoney(stats.refunded_amount)}</p>
              </div>
              <div className="stat-card">
                <p className="stat-label">Pending returns</p>
                <p className="stat-value">{stats.pending_returns}</p>
                {stats.pending_returns > 0 && <Link to="/owner/returns">Review them</Link>}
              </div>
              <div className="stat-card">
                <p className="stat-label">Reviews</p>
                <p className="stat-value">{stats.review_count}</p>
              </div>
              <div className="stat-card">
                <p className="stat-label">Average rating</p>
                <p className="stat-value">
                  {stats.average_rating === null
                    ? "No reviews yet"
                    : stats.average_rating + " / 5"}
                </p>
              </div>
            </div>

            <div className="two-col">
              <div className="section">
                <h3>Orders by status</h3>
                {Object.entries(stats.orders_by_status).map(([status, count]) => (
                  <div key={status} className="line">
                    <StatusBadge status={status} />
                    <span>{count}</span>
                  </div>
                ))}
              </div>

              <div className="section">
                <h3>Top selling dishes</h3>
                {stats.top_items.length === 0 ? (
                  <EmptyState message="No sales yet" />
                ) : (
                  stats.top_items.map((item) => (
                    <div key={item.menu_item_id} className="line">
                      <span>{item.name}</span>
                      <span>{item.quantity_sold} sold</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )
      )}

      <div className="section">
        <div className="section-head">
          <h3>Reminders ({reminderTotal})</h3>
          <button
            className="btn btn-inline btn-secondary"
            disabled={busy || reminders.length === 0}
            onClick={markAllRead}
          >
            Mark all read
          </button>
        </div>
        <p className="muted">Orders that have waited too long for an update. Refreshes every 30 seconds.</p>

        <ErrorMessage message={reminderError} />

        {reminders.length === 0 ? (
          <EmptyState message="No orders need your attention" />
        ) : (
          reminders.map((reminder) => (
            <div key={reminder.id} className="reminder">
              <div>
                <p>{reminder.message}</p>
                <p className="muted">{formatDate(reminder.created_at)}</p>
              </div>
              <div className="actions">
                <Link className="btn btn-inline btn-link btn-secondary" to="/owner/orders">
                  Go to orders
                </Link>
                <button
                  className="btn btn-inline"
                  disabled={busy}
                  onClick={() => markRead(reminder.id)}
                >
                  Mark read
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default OwnerDashboard;
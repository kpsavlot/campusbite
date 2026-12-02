import { useState } from "react";
import Loader from "../components/Loader.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Pagination from "../components/Pagination.jsx";
import StatusBadge from "../components/StatusBadge.jsx";

const STATUSES = [
  "PLACED",
  "ACCEPTED",
  "PREPARING",
  "READY",
  "ASSIGNED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
];

function Restaurants() {
  const [page, setPage] = useState(1);

  return (
    <div>
      <h1>Restaurants</h1>
      <h3>Component check (temporary)</h3>

      <Loader />
      <ErrorMessage
        message="Example error message"
        onRetry={() => alert("Retry clicked")}
      />
      <EmptyState message="No orders yet" />

      <p>
        {STATUSES.map((status) => (
          <span key={status} style={{ marginRight: 8 }}>
            <StatusBadge status={status} />
          </span>
        ))}
      </p>

      <Pagination page={page} pages={5} onChange={setPage} />
    </div>
  );
}

export default Restaurants;
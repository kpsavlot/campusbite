import { TRACK_STEPS } from "../utils/orderStatus.js";

function OrderTracker({ status }) {
  if (status === "CANCELLED") {
    return <p className="track-note">This order was cancelled.</p>;
  }
  if (status === "REFUNDED") {
    return <p className="track-note">This order was delivered and then refunded.</p>;
  }

  const currentIndex = TRACK_STEPS.indexOf(status);

  return (
    <div className="tracker">
      {TRACK_STEPS.map((step, index) => {
        let className = "track-step";
        if (index < currentIndex) {
          className += " done";
        }
        if (index === currentIndex) {
          className += " current";
        }
        return (
          <div key={step} className={className}>
            <span className="dot"></span>
            <span className="track-label">{step.split("_").join(" ")}</span>
          </div>
        );
      })}
    </div>
  );
}

export default OrderTracker;
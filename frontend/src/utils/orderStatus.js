export const ALL_STATUSES = [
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

// the normal journey of an order, in order
export const TRACK_STEPS = [
  "PLACED",
  "ACCEPTED",
  "PREPARING",
  "READY",
  "ASSIGNED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];  

// the one button an owner sees for each status
// READY has no entry here: it shows the "assign a delivery partner" control instead
export const OWNER_NEXT_STEP = {
  PLACED: { status: "ACCEPTED", label: "Accept order" },
  ACCEPTED: { status: "PREPARING", label: "Start preparing" },
  PREPARING: { status: "READY", label: "Mark ready" },
};
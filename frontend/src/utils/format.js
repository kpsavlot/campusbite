export function formatMoney(amount) {
  return "Rs. " + Number(amount).toFixed(2);
}

// the backend stores times in UTC but sends them without a "Z",
// so add it, or the browser would treat them as local time and show the wrong hour
export function formatDate(value) {
  if (!value) {
    return "";
  }
  const text = value.endsWith("Z") ? value : value + "Z";
  return new Date(text).toLocaleString();
}
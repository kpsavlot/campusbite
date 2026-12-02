function StatusBadge({ status }) {
  if (!status) {
    return null;
  }

  const text = String(status);
  const className = "badge badge-" + text.toLowerCase();
  const label = text.split("_").join(" ");

  return <span className={className}>{label}</span>;
}

export default StatusBadge;
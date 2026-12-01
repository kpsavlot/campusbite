import { useEffect, useState } from "react";
import { api } from "./api/client";

function App() {
  const [message, setMessage] = useState("Checking backend...");

  useEffect(() => {
    api("/health")
      .then((data) => setMessage("Backend says: " + data.status))
      .catch((err) => setMessage(err.message));
  }, []);

  return (
    <div style={{ padding: 24 }}>
      <h1>CampusBite</h1>
      <p>{message}</p>
    </div>
  );
}

export default App;
import { useEffect, useState } from "react";
import axios from "axios";

function App() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    axios
      .get("/api/health")
      .then((res) => setHealth(res.data))
      .catch(() =>
        setError("Unable to reach the API. Is the server running on port 5000?")
      );
  }, []);

  const apiStatus = health ? "Connected" : error ? "Offline" : "Checking...";
  const dbStatus = health
    ? health.database === "connected"
      ? "Connected"
      : "Disconnected"
    : "Checking...";

  const badgeClass = (ok) => (ok ? "badge ok" : "badge");

  return (
    <main className="app">
      <header className="hero">
        <p className="eyebrow">Incident Management Platform</p>
        <h1>IncidentIQ</h1>
        <p className="tagline">
          Report, assign, investigate, and resolve technical incidents from one
          centralized dashboard.
        </p>
      </header>

      <section className="status-card">
        <h2>Setup status</h2>
        <ul>
          <li>
            <span>React + Vite</span>
            <span className="badge ok">Ready</span>
          </li>
          <li>
            <span>Express API</span>
            <span className={badgeClass(Boolean(health))}>{apiStatus}</span>
          </li>
          <li>
            <span>MongoDB (Mongoose)</span>
            <span
              className={badgeClass(health?.database === "connected")}
            >
              {dbStatus}
            </span>
          </li>
        </ul>
        {error && <p className="error">{error}</p>}
      </section>
    </main>
  );
}

export default App;

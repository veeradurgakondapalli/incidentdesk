import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getStats, getErrorMessage } from "../api/incidentApi";
import Badge from "../components/Badge";

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await getStats();
        setStats(data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <div>
      <div className="page-header">
        <h2>Dashboard</h2>
        <Link to="/incidents/new" className="btn">
          + New incident
        </Link>
      </div>

      <h3>By status</h3>
      <div className="cards">
        <div className="card">
          <span className="card-number">{stats.total}</span>
          <span>Total</span>
        </div>
        {["Open", "Investigating", "Resolved"].map((s) => (
          <div className="card" key={s}>
            <span className="card-number">{stats.byStatus[s]}</span>
            <Badge value={s} />
          </div>
        ))}
      </div>

      <h3>Active incidents by severity</h3>
      <div className="cards">
        {["Critical", "High", "Medium", "Low"].map((s) => (
          <div className="card" key={s}>
            <span className="card-number">{stats.activeBySeverity[s]}</span>
            <Badge value={s} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default Dashboard;
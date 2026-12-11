import { useEffect, useState } from "react";
import { getIncidents, getErrorMessage } from "../api/incidentApi";
import Badge from "../components/Badge";

function IncidentList() {
  const [incidents, setIncidents] = useState([]);
  const [status, setStatus] = useState("");
  const [severity, setSeverity] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const params = {};
        if (status) params.status = status;
        if (severity) params.severity = severity;
        const { data } = await getIncidents(params);
        setIncidents(data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [status, severity]);

  return (
    <div>
      <div className="page-header">
        <h2>Incidents</h2>
      </div>

      <div className="filters">
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option>Open</option>
          <option>Investigating</option>
          <option>Resolved</option>
        </select>
        <select value={severity} onChange={(e) => setSeverity(e.target.value)}>
          <option value="">All severities</option>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
          <option>Critical</option>
        </select>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && incidents.length === 0 && (
        <p>No incidents found.</p>
      )}

      {!loading && !error && incidents.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Service</th>
              <th>Severity</th>
              <th>Status</th>
              <th>Owner</th>
            </tr>
          </thead>
          <tbody>
            {incidents.map((incident) => (
              <tr key={incident._id}>
                <td>{incident.title}</td>
                <td>{incident.service}</td>
                <td>
                  <Badge value={incident.severity} />
                </td>
                <td>
                  <Badge value={incident.status} />
                </td>
                <td>{incident.owner || "Unassigned"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default IncidentList;
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  addNote,
  deleteIncident,
  getIncident,
  getErrorMessage,
} from "../api/incidentApi";
import Badge from "../components/Badge";

function IncidentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [incident, setIncident] = useState(null);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [noteError, setNoteError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await getIncident(id);
        setIncident(data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleAddNote = async (e) => {
    e.preventDefault();
    setNoteError("");
    try {
      const { data } = await addNote(id, note);
      setIncident(data);
      setNote("");
    } catch (err) {
      setNoteError(getErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this incident? This cannot be undone.")) return;
    try {
      await deleteIncident(id);
      navigate("/incidents");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <div>
      <div className="page-header">
        <h2>{incident.title}</h2>
        <div className="form-actions">
          <Link to={`/incidents/${id}/edit`} className="btn">
            Edit
          </Link>
          <button className="btn btn-danger" onClick={handleDelete}>
            Delete
          </button>
        </div>
      </div>

      <div className="panel">
        <p>
          <Badge value={incident.severity} /> <Badge value={incident.status} />
        </p>
        <p>
          <strong>Service:</strong> {incident.service}
        </p>
        <p>
          <strong>Owner:</strong> {incident.owner || "Unassigned"}
        </p>
        <p>
          <strong>Created:</strong> {new Date(incident.createdAt).toLocaleString()}
        </p>
        {incident.resolvedAt && (
          <p>
            <strong>Resolved:</strong> {new Date(incident.resolvedAt).toLocaleString()}
          </p>
        )}
        <p>
          <strong>Description:</strong> {incident.description || "No description"}
        </p>
        {incident.status === "Resolved" && (
          <p>
            <strong>Post-mortem:</strong> {incident.postMortem}
          </p>
        )}
      </div>

      <h3>Timeline</h3>
      <div className="panel">
        {incident.timeline.length === 0 && <p>No updates yet.</p>}
        <ul className="timeline">
          {incident.timeline.map((item) => (
            <li key={item._id}>
              <span className="timeline-time">
                {new Date(item.createdAt).toLocaleString()}
              </span>
              <span>{item.message}</span>
            </li>
          ))}
        </ul>

        <form className="note-form" onSubmit={handleAddNote}>
          {noteError && <p className="error">{noteError}</p>}
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add an update, e.g. Restarted the database"
          />
          <button className="btn" type="submit">
            Add note
          </button>
        </form>
      </div>
    </div>
  );
}

export default IncidentDetail;
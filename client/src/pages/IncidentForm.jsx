import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  createIncident,
  getIncident,
  updateIncident,
  getErrorMessage,
} from "../api/incidentApi";

const emptyForm = {
  title: "",
  description: "",
  service: "",
  severity: "Medium",
  status: "Open",
  owner: "",
  postMortem: "",
};

function IncidentForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // When editing, load the existing incident into the form
  useEffect(() => {
    if (!isEdit) return;
    const load = async () => {
      try {
        const { data } = await getIncident(id);
        setForm({
          title: data.title,
          description: data.description || "",
          service: data.service,
          severity: data.severity,
          status: data.status,
          owner: data.owner || "",
          postMortem: data.postMortem || "",
        });
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, isEdit]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const { data } = isEdit
        ? await updateIncident(id, form)
        : await createIncident(form);
      navigate(`/incidents/${data._id}`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <h2>{isEdit ? "Edit incident" : "New incident"}</h2>

      <form className="form" onSubmit={handleSubmit}>
        {error && <p className="error">{error}</p>}

        <label>
          Title *
          <input name="title" value={form.title} onChange={handleChange} maxLength={120} />
        </label>

        <label>
          Service *
          <input
            name="service"
            value={form.service}
            onChange={handleChange}
            placeholder="e.g. Auth, Payments"
          />
        </label>

        <label>
          Severity *
          <select name="severity" value={form.severity} onChange={handleChange}>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
            <option>Critical</option>
          </select>
        </label>

        <label>
          Description
          <textarea
            name="description"
            rows="4"
            value={form.description}
            onChange={handleChange}
          />
        </label>

        <label>
          Owner
          <input name="owner" value={form.owner} onChange={handleChange} />
        </label>

        {isEdit && (
          <label>
            Status
            <select name="status" value={form.status} onChange={handleChange}>
              <option>Open</option>
              <option>Investigating</option>
              <option>Resolved</option>
            </select>
          </label>
        )}

        {isEdit && form.status === "Resolved" && (
          <label>
            Post-mortem * (required to resolve)
            <textarea
              name="postMortem"
              rows="4"
              value={form.postMortem}
              onChange={handleChange}
              placeholder="What happened, how it was fixed, how to prevent it"
            />
          </label>
        )}

        <div className="form-actions">
          <button className="btn" type="submit" disabled={saving}>
            {saving ? "Saving..." : isEdit ? "Save changes" : "Create incident"}
          </button>
          <Link to={isEdit ? `/incidents/${id}` : "/incidents"} className="btn btn-secondary">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

export default IncidentForm;
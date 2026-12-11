import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

export const getIncidents = (params) => api.get("/incidents", { params });
export const getIncident = (id) => api.get(`/incidents/${id}`);
export const createIncident = (data) => api.post("/incidents", data);
export const updateIncident = (id, data) => api.put(`/incidents/${id}`, data);
export const deleteIncident = (id) => api.delete(`/incidents/${id}`);
export const addNote = (id, message) =>
  api.post(`/incidents/${id}/notes`, { message });
export const getStats = () => api.get("/incidents/stats");

// Turns any error into a readable message for the screen
export const getErrorMessage = (error) => {
  const data = error.response?.data;
  if (data?.errors?.length) return data.errors.join(", ");
  return data?.message || "Cannot reach the server. Is the backend running?";
};
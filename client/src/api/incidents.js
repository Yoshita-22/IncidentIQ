import api from "./client.js";

export async function fetchIncidents() {
  const { data } = await api.get("/incidents");
  return data;
}

export async function fetchIncident(id) {
  const { data } = await api.get(`/incidents/${id}`);
  return data;
}

export async function createIncident(payload) {
  const { data } = await api.post("/incidents", payload);
  return data;
}

export async function updateIncident(id, payload) {
  const { data } = await api.patch(`/incidents/${id}`, payload);
  return data;
}

export async function updateSeverity(id, severity) {
  const { data } = await api.patch(`/incidents/${id}/severity`, { severity });
  return data;
}

export async function assignIncident(id, assigneeId) {
  const { data } = await api.patch(`/incidents/${id}/assign`, { assigneeId });
  return data;
}

export async function startInvestigation(id) {
  const { data } = await api.patch(`/incidents/${id}/status`, {
    status: "Investigating",
  });
  return data;
}

export async function resolveIncident(id, resolutionNotes) {
  const { data } = await api.post(`/incidents/${id}/resolve`, {
    resolutionNotes,
  });
  return data;
}

export async function addNote(id, message) {
  const { data } = await api.post(`/incidents/${id}/notes`, { message });
  return data;
}

export async function deleteIncident(id) {
  const { data } = await api.delete(`/incidents/${id}`);
  return data;
}

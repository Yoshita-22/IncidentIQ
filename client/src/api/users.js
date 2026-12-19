import api from "./client.js";

export async function fetchEngineers() {
  const { data } = await api.get("/users/engineers");
  return data;
}

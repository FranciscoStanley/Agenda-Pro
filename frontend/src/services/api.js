// src/services/api.js
// Serviço central de comunicação com a API (Clean Architecture)
import { API_BASE_PATH } from "../config/api";

const API_URL = API_BASE_PATH;

export async function loginUser(username, password) {
  const response = await fetch(`${API_URL}/login/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });
  if (!response.ok) throw new Error("Usuário ou senha inválidos");
  return response.json();
}

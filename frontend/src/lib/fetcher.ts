import { API_URL } from "./api";

export const fetcher = (path: string, init?: RequestInit) =>
  fetch(`${API_URL}${path}`, init).then(async (res) => {
    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || "Erro na requisição");
    }
    return res.json();
  });

import axios from "axios";
import { DEMO_AUTH } from "@/lib/demoAuth";
import demoAdapter from "@/lib/demoApi";

/**
 * Central axios instance. Uses VITE_API_URL when set, otherwise the
 * relative /api path which the Vite dev server proxies to :5000.
 */
const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || "") + "/api",
});

// In demo mode, serve every request from the in-memory store (no backend).
// Remove/disable by setting VITE_DEMO_AUTH=false in client/.env.
if (DEMO_AUTH) {
  api.defaults.adapter = demoAdapter;
}

// Attach the JWT (if any) to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("uf_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Surface a friendly error message
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const message =
      error.response?.data?.message || error.message || "Something went wrong";
    return Promise.reject(new Error(message));
  }
);

export default api;

import axios from "axios";

// In development, leave REACT_APP_API_BASE unset so calls hit the CRA dev
// server and get forwarded to FastAPI via the `proxy` field in package.json.
// In production, set REACT_APP_API_BASE to the backend's public URL.
const baseURL = process.env.REACT_APP_API_BASE || "";

const http = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
});

export function extractError(err, fallback) {
  const detail = err?.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length) {
    return detail.map((d) => d.msg || JSON.stringify(d)).join("; ");
  }
  return err?.message || fallback;
}

export default http;

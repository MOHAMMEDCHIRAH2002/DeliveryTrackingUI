// /src/services/api.js

// Same base logic as your working snippet
const API_BASE_URL =
  import.meta?.env?.VITE_API_URL ||
  import.meta?.env?.REACT_APP_API_URL ||
  (typeof window !== 'undefined' && window.__API_BASE_URL__) ||
  'https://localhost:44316/api';

// Unified request helper: JSON headers, ServiceResult aware, returns data.Value || data
async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;

  const cfg = {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    body: options.body,
  };

  // If body is a plain object, stringify it
  if (cfg.body && typeof cfg.body !== 'string') {
    cfg.body = JSON.stringify(cfg.body);
  }

  const res = await fetch(url, cfg);

  let data = null;
  try { data = await res.json(); } catch { /* non-JSON */ }

  if (!res.ok) {
    const msg =
      (data && (data.Error || data.message || data.error)) ||
      res.statusText;
    throw new Error(`${cfg.method} ${endpoint} failed: ${res.status} ${msg}`);
  }

  // Handle ServiceResult from backend
  if (data && typeof data === 'object') {
    if (data.IsSuccess === false) {
      throw new Error(data.Error || 'API request failed');
    }
    if (Object.prototype.hasOwnProperty.call(data, 'Value')) {
      return data.Value;
    }
  }
  return data;
}

// Helper: normalize arrays whether plain or {Value: [...]}
const norm = (payload) =>
  Array.isArray(payload) ? payload : payload?.Value || payload?.value || payload?.data || [];

/* ===================== READS ===================== */

// Your backend lists items here:
export async function fetchCamions(site = '') {
  const data = await request(`/camions?site=${encodeURIComponent(site)}`);
  return norm(data);
}

// fetch Matricules :
export async function fetchMatricules() {
  const data = await request('/matricules');
  return norm(data);
}


// Keep the names your tables import:
export async function fetchMineWeighbridge() {
  const list = await fetchCamions();
  return list.filter((e) => !e.EndTime && !e.endTime); // in-progress
}

export async function fetchPortWeighbridge() {
  const list = await fetchCamions();
  return list.filter((e) => e.EndTime || e.endTime);   // completed
}

export async function updateMineNetPB(id, value) {
  if (!id) throw new Error('updateMineNetPB: id is required');

  // Backend expects both fields as strings
  const payload = { ID: String(id), NETPB: String(value) };

  // request() is your existing helper that handles JSON & ServiceResult
  return request(`/events/${encodeURIComponent(id)}/netpb`, {
    method: 'POST',
    body: payload,
  });
}

// Optional create; keep pointing at /camions unless you have a different create route
export async function addMineEntry(payload) {
  return request('/camions', { method: 'POST', body: payload });
}

/* ===================== default export (optional) ===================== */
export default {
  fetchCamions,
  fetchMineWeighbridge,
  fetchPortWeighbridge,
  updateMineNetPB,
  addMineEntry,
};

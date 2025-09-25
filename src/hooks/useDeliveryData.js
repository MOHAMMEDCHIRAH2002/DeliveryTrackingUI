// src/hooks/useDeliveryData.js
import { useCallback, useEffect, useMemo, useState } from 'react';
import { updateMineNetPB as apiUpdateNetPB } from '../services/api';

/**
 * Robust base URL:
 * - Prefer Vite's VITE_API_URL
 * - Fallback to CRA-style REACT_APP_API_URL (your App uses REACT_APP_* elsewhere)
 * - Final fallback is a local default
 */
const API_BASE_URL =
  (import.meta.env && (import.meta.env.VITE_API_URL || import.meta.env.REACT_APP_API_URL)) ||
  'https://localhost:44316/api';

function toIsoString(dt) {
  // Ensure backend receives full ISO timestamps
  return new Date(dt).toISOString();
}

function startOfDay(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function endOfDay(d) {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}

function parseFRNumber(x) {
  if (x == null) return 0;
  if (typeof x === 'number') return x;
  // remove spaces & non-breaking spaces, swap comma to dot
  const s = String(x).replace(/\u00A0/g, ' ').replace(/\s+/g, '').replace(',', '.');
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
}

// Map backend event to UI shape expected by your tables
function mapEvent(e) {
  const brut = parseFRNumber(e.BRUT ?? e.brut);
  const tare = parseFRNumber(e.TARE ?? e.tare);
  const net  = parseFRNumber(e.NET  ?? e.net);
  const netpb = parseFRNumber(e.NETPB ?? e.netpb);
  const ecart = (e.ECART != null) ? parseFRNumber(e.ECART) : (net - netpb);

  return {
    id: e.ID ?? e.id,
    date: e.StartTime ? new Date(e.StartTime).toLocaleDateString('fr-FR') : '',
    vehicule: e.Matricule ?? e.vehicule ?? e.Vehicle ?? e.Camion ?? '',
    transport: e.Transporter ?? e.transport ?? '',
    nbc: e.NumeroBC ?? e.nbc ?? '',
    brut, tare, net, netpb, ecart,
    etat: e.EndTime ? 'Terminé' : 'En cours',
    duration: e.Duration ?? e.duration ?? '',
    startTime: e.StartTime ?? e.startTime ?? null,
    endTime: e.EndTime ?? e.endTime ?? null,
  };
}

export function useDeliveryData() {
  const [matricule, setMatricule] = useState('');
  const [mineData, setMineData] = useState([]);
  const [portData, setPortData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Default window: last 7 days
  const [range, setRange] = useState(() => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 7);
    return { start: startOfDay(start), end: endOfDay(end) };
  });

  const query = useMemo(() => {
    if (!matricule) return null;
    const startTime = toIsoString(range.start);
    const endTime = toIsoString(range.end);
    const url = new URL(`${API_BASE_URL}/events`);
    url.searchParams.set('matricule', matricule);
    url.searchParams.set('startTime', startTime);
    url.searchParams.set('endTime', endTime);
    return url.toString();
  }, [range,matricule]);

  const fetchEvents = useCallback(async () => {
    if (!query) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(query);
      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`GET /events failed: ${res.status} ${text}`);
      }

      const raw = await res.json().catch(() => ({}));
      // Support both ServiceResult and plain arrays
      const payload = Array.isArray(raw) ? raw : raw.data ?? raw.Value ?? raw.value ?? raw.events ?? [];
      const mapped = payload.map(mapEvent);

      const mine = mapped.filter((e) => !e.endTime); // in-progress
      const port = mapped.filter((e) => !!e.endTime); // completed

      setMineData(mine);
      setPortData(port);
    } catch (err) {
      setError(err.message || String(err));
      setMineData([]);
      setPortData([]);
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const refresh = useCallback(() => fetchEvents(), [fetchEvents]);

  const updateNetPB = useCallback(async (eventId, netpbValue) => {
    if (!eventId) throw new Error('eventId is required');
    await apiUpdateNetPB(eventId, String(netpbValue)); // service sends { ID, NETPB } to /events/{id}/netpb
    await refresh();
  }, [refresh]);
  
  return {
    mineData,
    portData,
    loading,
    error,
    refresh,
    updateNetPB,

    // exposed in case you later want to bind App’s date pickers to the hook
    setRange,
    range,
    setMatricule,
    matricule,
  };
}

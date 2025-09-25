// PortWeighbridgeTable.jsx
import React, { useCallback, useState , useEffect } from 'react';
import useAutoRefresh from '../hooks/useAutoRefresh';
import { fetchPortWeighbridge } from '../services/api';


const normalizeList = (payload) =>
  Array.isArray(payload) ? payload : payload?.Value || payload?.value || payload?.data || [];

const makeRowKey = (r, i) =>
  String(r.ID || r.id || r.Name || r.StartTime || r.Matricule || r.Camion || 'row') + '-' + i;

const formatDate = (x) => {
  if (!x) return '';
  if (typeof x === 'string') return x.replace('T', ' ').slice(0, 16);
  try {
    const d = new Date(x);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch { return ''; }
};

const parseFR = (v) => {
  if (v == null) return NaN;
  if (typeof v === 'number') return v;
  const s = String(v).replace(/\u00A0/g, ' ').replace(/\s+/g, '').replace(',', '.');
  const n = Number(s);
  return Number.isFinite(n) ? n : NaN;
};
const fmt2 = (v) => {
  const n = parseFR(v);
  return Number.isFinite(n) ? n.toFixed(2) : '';
};

export default function PortWeighbridgeTable({ data, onRefresh }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  const setFrom = useCallback((src) => {
    const list = normalizeList(src).filter((e) => e.EndTime || e.endTime); // Port = completed
    setRows(list);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const apiData = await fetchPortWeighbridge();
      setFrom(apiData);
    } finally {
      setLoading(false);
    }
  }, [setFrom]);

  useEffect(() => {
    if (data !== undefined) setFrom(data);
  }, [data, setFrom]);

  useAutoRefresh(() => {
    if (data === undefined) load();
  }, 5000, true);

  const handleRefresh = async () => {
    if (onRefresh) onRefresh();
    if (data === undefined) await load();
    else setFrom(data);
  };

  return (
    <div className="rounded-2xl border bg-white shadow">
      <div className="p-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Pesage Pont Bascule — Port</h2>
        <button className="px-3 py-2 rounded-xl bg-gray-100" onClick={handleRefresh}>
          {loading ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left p-3">Date</th>
              <th className="text-left p-3">Véhicule</th>
              <th className="text-left p-3">Transporteur</th>
              <th className="text-left p-3">N BC</th>
              <th className="text-right p-3">BRUT</th>
              <th className="text-right p-3">TARE</th>
              <th className="text-right p-3">NET</th>
              <th className="text-right p-3">NETPB</th>
              <th className="text-right p-3">ECART</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const date = formatDate(r.StartTime || r.startTime || r.Date || r.date || '');
              const camion = r.vehicule || '';
              const transporter = r.transport || '';
              const nbc = r.nbc || '';
              const brut = fmt2(r.BRUT ?? r.brut);
              const tare = fmt2(r.TARE ?? r.tare);
              const net = fmt2(r.NET ?? r.net);
              const netpb = fmt2(r.NETPB ?? r.netpb);
              const ecart = fmt2(r.ECART ?? r.ecart);

              return (
                <tr key={makeRowKey(r, i)}>
                  <td className="p-3">{date}</td>
                  <td className="p-3">{camion}</td>
                  <td className="p-3">{transporter}</td>
                  <td className="p-3">{nbc}</td>
                  <td className="p-3 text-right">{brut}</td>
                  <td className="p-3 text-right">{tare}</td>
                  <td className="p-3 text-right">{net}</td>
                  <td className="p-3 text-right">{netpb}</td>
                  <td className="p-3 text-right">{ecart}</td>
                </tr>
              );
            })}

            {!rows.length && (
              <tr key="no-data">
                <td className="p-6 text-center text-gray-500" colSpan={7}>
                  No data to display
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
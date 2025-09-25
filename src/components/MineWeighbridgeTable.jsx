// MineWeighbridgeTable.jsx
import React, { useCallback, useEffect, useState } from 'react';
import useAutoRefresh from '../hooks/useAutoRefresh';
import { fetchMineWeighbridge } from '../services/api';
import EditNetPBModal from './EditNetPBModal';


const normalizeList = (payload) =>
  Array.isArray(payload) ? payload : payload?.Value || payload?.value || payload?.data || [];

const makeRowKey = (r, i) =>
  String(r.ID || r.id || r.Name || r.StartTime || r.Matricule || r.Camion || 'row') + '-' + i;

const formatDate = (x) => {
  if (!x) return '';
  if (typeof x === 'string') return x.replace('T', ' ').slice(0, 16); // YYYY-MM-DD HH:MM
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

export default function MineWeighbridgeTable({ data, onRefresh, onEditNetPB }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  // Local modal fallback (if parent didn't supply onEditNetPB)
  const [editRow, setEditRow] = useState(null);

  const setFrom = useCallback((src) => {
    const list = normalizeList(src).filter((e) => !e.EndTime && !e.endTime); // Mine = in-progress
    setRows(list);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const apiData = await fetchMineWeighbridge();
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

  // Always do something on manual refresh:
  const handleRefresh = async () => {
    if (onRefresh) onRefresh();               // ask parent to refresh, if provided
    if (data === undefined) await load();     // or fetch locally if we're self-fetching
    else setFrom(data);                       // or at least re-bind current props
  };

  const handleEditClick = (row) => {
    if (onEditNetPB) onEditNetPB(row);        // delegate to parent if provided
    else setEditRow(row);                     // otherwise open local modal
  };

  const handleSaveLocalNetPB = async (newValue) => {
    if (!editRow) return;
    await updateMineNetPB(editRow.ID || editRow.id, newValue);
    setEditRow(null);
    // refresh data after save
    if (data === undefined) await load();
    else if (onRefresh) onRefresh();
    else {
      // optimistic local update fallback
      setRows((prev) =>
        prev.map((r) =>
          (r.ID || r.id) === (editRow.ID || editRow.id) ? { ...r, NETPB: String(newValue) } : r
        )
      );
    }
  };

  return (
    <div className="rounded-2xl border bg-white shadow">
      <div className="p-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Pesage Pont Bascule — Mine</h2>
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
              <th className="text-right p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const date = formatDate(r.StartTime || r.startTime || r.Date || r.date || '');
              const vehicule = r.vehicule || '';
              const transporter = r.transport || '';
              const nbc = r.nbc || '';
              const brut = fmt2(r.BRUT ?? r.brut);
              const tare = fmt2(r.TARE ?? r.tare);
              const net = fmt2(r.NET ?? r.net);
              const netpb = fmt2(r.NETPB ?? r.netpb);
              return (
                <tr key={makeRowKey(r, i)}>
                  <td className="p-3">{date}</td>
                  <td className="p-3">{vehicule}</td>
                  <td className="p-3">{transporter}</td>
                  <td className="p-3">{nbc}</td>
                  <td className="p-3 text-right">{brut}</td>
                  <td className="p-3 text-right">{tare}</td>
                  <td className="p-3 text-right">{net}</td>
                  <td className="p-3 text-right">{netpb}</td>
                  <td className="p-3 text-right">
                    <button
                      className="px-3 py-1 rounded-xl bg-black text-white"
                      onClick={() => handleEditClick(r)}
                    >
                      Edit NETPB
                    </button>
                  </td>
                </tr>
              );
            })}

            {!rows.length && (
              <tr key="no-data">
                <td className="p-6 text-center text-gray-500" colSpan={6}>
                  No data to display
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Local modal fallback (used only if parent didn't pass onEditNetPB) */}
      <EditNetPBModal
        open={!!editRow}
        row={editRow}
        onClose={() => setEditRow(null)}
        onSave={handleSaveLocalNetPB}
      />
    </div>
  );
}
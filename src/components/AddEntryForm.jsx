// AddEntryForm.jsx
import React, { useState } from 'react';
import { addMineEntry } from '../services/api';

export default function AddEntryForm({ context = 'mine', onSaved }) {
  // context: 'mine' | 'port'
  const [form, setForm] = useState({
    date: '',
    camion: '',
    brute: '',
    tare: '',
    netpb: '', // manual for mine
  });
  const [saving, setSaving] = useState(false);
  const isPort = context === 'port';

  const change = (k, v) => setForm((s) => ({ ...s, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    if (isPort) return; // Disabled for Port
    setSaving(true);
    try {
      const payload = {
        date: form.date || new Date().toISOString(),
        camion: form.camion,
        brute: Number(form.brute || 0),
        tare: Number(form.tare || 0),
        netpb: form.netpb !== '' ? Number(form.netpb) : null,
      };
      await addMineEntry(payload);
      onSaved?.();
      setForm({ date: '', camion: '', brute: '', tare: '', netpb: '' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className={`rounded-2xl border p-4 bg-white shadow ${
        isPort ? 'opacity-50 pointer-events-none select-none' : ''
      }`}
      aria-disabled={isPort}
    >
      <h3 className="text-lg font-semibold mb-4">
        {isPort ? 'Ajouter (désactivé pour Port)' : 'Ajouter — Mine'}
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-gray-600">Date</label>
          <input
            type="datetime-local"
            value={form.date}
            onChange={(e) => change('date', e.target.value)}
            className="w-full border rounded-lg p-2"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-600">Véhicule</label>
          <input
            value={form.camion}
            onChange={(e) => change('camion', e.target.value)}
            className="w-full border rounded-lg p-2"
            placeholder="Camion"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-600">BRUT</label>
          <input
            type="number"
            step="any"
            value={form.brute}
            onChange={(e) => change('brute', e.target.value)}
            className="w-full border rounded-lg p-2"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-600">TARE</label>
          <input
            type="number"
            step="any"
            value={form.tare}
            onChange={(e) => change('tare', e.target.value)}
            className="w-full border rounded-lg p-2"
          />
        </div>

        {!isPort && (
          <div className="md:col-span-2">
            <label className="block text-sm text-gray-600">NETPB</label>
            <input
              type="number"
              step="any"
              value={form.netpb}
              onChange={(e) => change('netpb', e.target.value)}
              className="w-full border rounded-lg p-2"
              placeholder="NETPB (manual)"
            />
          </div>
        )}
      </div>

      <div className="mt-4 flex gap-3 justify-end">
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-black text-white"
          disabled={saving || isPort}
        >
          {saving ? 'Saving…' : 'Enregistrer'}
        </button>
      </div>
    </form>
  );
}

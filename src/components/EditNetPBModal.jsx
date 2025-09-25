// EditNetPBModal.jsx
import React, { useState, useEffect } from 'react';

export default function EditNetPBModal({ open, onClose, onSave, row }) {
  const [netpb, setNetpb] = useState('');

  useEffect(() => {
    if (open && row) {
      setNetpb(String(row.NETPB ?? row.netpb ?? ''));
    }
  }, [open, row]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow">
        <h3 className="text-lg font-semibold mb-4">Edit NETPB</h3>
        <div className="space-y-2">
          <label className="block text-sm text-gray-600">NETPB</label>
          <input
            type="number"
            step="any"
            value={netpb}
            onChange={(e) => setNetpb(e.target.value)}
            className="w-full border rounded-lg p-2"
            placeholder="Enter NETPB"
          />
        </div>
        <div className="mt-6 flex gap-3 justify-end">
          <button
            className="px-4 py-2 rounded-xl bg-gray-200"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="px-4 py-2 rounded-xl bg-black text-white"
            onClick={() => onSave(Number(netpb))}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

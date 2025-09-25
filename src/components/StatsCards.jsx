// StatsCards.jsx
import React, { useMemo } from 'react';

export default function StatsCards({ mineData = [] }) {
  // Example aggregations
  const { totalBrut, totalTare, totalNetPB } = useMemo(() => {
    return mineData.reduce(
      (acc, it) => {
        const brut = Number(it.BRUT ?? it.brut ?? 0);
        const tare = Number(it.TARE ?? it.tare ?? 0);
        const netpb = Number(it.NETPB ?? it.netpb ?? 0);
        acc.totalBrut += brut || 0;
        acc.totalTare += tare || 0;
        acc.totalNetPB += netpb || 0;
        return acc;
      },
      { totalBrut: 0, totalTare: 0, totalNetPB: 0 }
    );
  }, [mineData]);

  const Card = ({ title, value }) => (
    <div className="rounded-2xl shadow p-4 bg-white">
      <div className="text-sm text-gray-500">{title}</div>
      <div className="text-2xl font-semibold">{value}</div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card title="Total BRUT (Mine)" value={totalBrut} />
      <Card title="Total TARE (Mine)" value={totalTare} />
      <Card title="Total NETPB (Mine)" value={totalNetPB} />
    </div>
  );
}

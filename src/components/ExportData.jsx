// src/components/ExportData.jsx
import React, { useState } from 'react';
import { Download, FileText, FileSpreadsheet } from 'lucide-react';

const ExportData = ({ data, filename = 'pesage-data' }) => {
  const [exportFormat, setExportFormat] = useState('csv');

  const exportToCSV = () => {
    const headers = [
      'Date',
      'Véhicule',
      'Transport',
      'N°BC',
      'Brut (kg)',
      'Tare (kg)',
      'Net (kg)',
      'NETPB (kg)',
      'Écart (kg)',
      'État',
      'Durée'
    ];

    const csvContent = [
      headers.join(','),
      ...data.map(item => [
        item.date,
        item.vehicule,
        item.transport || '',
        item.nbc || '',
        Math.round(item.brut || 0),
        Math.round(item.tare || 0),
        Math.round(item.net || 0),
        Math.round(item.netpb || 0),
        Math.round(item.ecart || 0),
        item.etat,
        item.duration || ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const exportToJSON = () => {
    const jsonContent = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  const handleExport = () => {
    if (exportFormat === 'csv') {
      exportToCSV();
    } else if (exportFormat === 'json') {
      exportToJSON();
    }
  };

  if (!data || data.length === 0) {
    return null;
  }

  return (
    <div className="flex items-center space-x-2">
      <select
        value={exportFormat}
        onChange={(e) => setExportFormat(e.target.value)}
        className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        <option value="csv">CSV</option>
        <option value="json">JSON</option>
      </select>
      
      <button
        onClick={handleExport}
        className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
      >
        {exportFormat === 'csv' ? (
          <FileSpreadsheet className="w-4 h-4 mr-2" />
        ) : (
          <FileText className="w-4 h-4 mr-2" />
        )}
        Exporter
      </button>
    </div>
  );
};

export default ExportData;
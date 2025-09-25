// src/App.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Search, Settings as SettingsIcon, TrendingUp, Users, BarChart } from 'lucide-react';

import Sidebar from './components/Sidebar';
import Header from './components/Header';
import MineWeighbridgeTable from './components/MineWeighbridgeTable';
import PortWeighbridgeTable from './components/PortWeighbridgeTable';
import EditNetPBModal from './components/EditNetPBModal';
import NotificationSystem from './components/NotificationSystem';
import ExportData from './components/ExportData';

import { useDeliveryData } from './hooks/useDeliveryData';
import { useAutoRefresh } from './hooks/useAutoRefresh';
import { useNotifications } from './hooks/useNotifications';

import './index.css';
import { fetchMatricules } from './services/api';

const WeighbridgeDashboard = () => {
  const { mineData, portData, loading, error, refresh, updateNetPB,setMatricule, matricule  } = useDeliveryData();
  const { notifications, removeNotification, showSuccess, showError, showWarning, showInfo } = useNotifications();

  const [matricules, setMatricules] = useState([]);



  const [showAddForm, setShowAddForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().setDate(new Date().getDate() - 7)).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0],
  });

  const [newEntry, setNewEntry] = useState({
    date: '',
    brut: '',
    tare: '',
    vehicule: '',
    transport: '',
    nbc: '',
  });

  // Refresh interval (supports both Vite and CRA style envs)
  const refreshInterval = useMemo(() => {
    const v = import.meta?.env?.VITE_REFRESH_INTERVAL || import.meta?.env?.REACT_APP_REFRESH_INTERVAL || '30000';
    const n = parseInt(v, 10);
    return Number.isFinite(n) ? n : 30000;
  }, []);

  // Auto-refresh
  useAutoRefresh(
    () => {
      refresh();
      if (autoRefresh && activeMenu === 'dashboard') {
        showInfo('Actualisation automatique', 'Données mises à jour');
      }
    },
    refreshInterval,
    autoRefresh && activeMenu === 'dashboard'
  );

  // Retrieve Matricules 
  useEffect(() => {
    fetchMatricules().then(setMatricules).catch(() => setMatricules([]));
  }, []);
  

  // Notify on new in-progress items
  useEffect(() => {
    const prevMineCount = localStorage.getItem('prevMineCount');
    if (prevMineCount && mineData.length > parseInt(prevMineCount, 10)) {
      showWarning('Nouveau pesage', `${mineData.length - parseInt(prevMineCount, 10)} nouveau(x) pesage(s) en cours`);
    }
    localStorage.setItem('prevMineCount', mineData.length.toString());
  }, [mineData.length, showWarning]);

  const handleAddEntry = () => {
    if (newEntry.date && newEntry.brut && newEntry.tare) {
      showSuccess('Entrée ajoutée', 'Le nouveau pesage a été enregistré');
      setNewEntry({ date: '', brut: '', tare: '', vehicule: '', transport: '', nbc: '' });
      setShowAddForm(false);
      refresh();
    } else {
      showError('Erreur', 'Veuillez remplir tous les champs obligatoires');
    }
  };

  const handleRefresh = () => {
    refresh();
    showInfo('Actualisation', 'Les données ont été actualisées');
  };

  const handleEditNetPB = (event) => {
    setSelectedEvent(event);
    setShowEditModal(true);
  };

  const handleSaveNetPB = async (eventId, netpbValue) => {
    try {
      await updateNetPB(eventId, netpbValue);
      showSuccess('Succès', 'La valeur NETPB a été mise à jour');
      setShowEditModal(false);
      setSelectedEvent(null);
      refresh();
    } catch {
      showError('Erreur', 'Impossible de mettre à jour la valeur NETPB');
    }
  };

  // Filters & KPIs
  const filteredPortData = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return portData.filter(
      (item) =>
        item.vehicule?.toLowerCase().includes(q) ||
        item.transport?.toLowerCase().includes(q) ||
        item.nbc?.toLowerCase().includes(q)
    );
  }, [portData, searchTerm]);

  const totalNetWeight = useMemo(
    () => portData.reduce((sum, item) => sum + (item.net || 0), 0),
    [portData]
  );
  const totalVehicles = useMemo(
    () => new Set([...mineData, ...portData].map((item) => item.vehicule)).size,
    [mineData, portData]
  );
  const averageWeight = useMemo(
    () => (portData.length > 0 ? totalNetWeight / portData.length : 0),
    [totalNetWeight, portData.length]
  );
  const todayCount = useMemo(
    () => portData.filter((d) => d.date === new Date().toLocaleDateString('fr-FR')).length,
    [portData]
  );

  const transporterStats = useMemo(() => {
    return [...mineData, ...portData].reduce((acc, item) => {
      const transport = item.transport || 'Non spécifié';
      if (!acc[transport]) acc[transport] = { count: 0, totalWeight: 0 };
      acc[transport].count += 1;
      acc[transport].totalWeight += item.net || 0;
      return acc;
    }, {});
  }, [mineData, portData]);

  const dailyTrends = useMemo(() => {
    return portData.reduce((acc, item) => {
      const date = item.date;
      if (!acc[date]) acc[date] = { count: 0, totalWeight: 0 };
      acc[date].count += 1;
      acc[date].totalWeight += item.net || 0;
      return acc;
    }, {});
  }, [portData]);

  // Main content
  const renderContent = () => {
    // Connection warning
    if (error && !mineData.length && !portData.length) {
      return (
        <div className="space-y-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h3 className="text-yellow-800 font-semibold mb-2">Connexion à l'API</h3>
            <p className="text-yellow-700 text-sm">
              {error.includes('Failed to fetch')
                ? "Impossible de se connecter à l’API. Vérifiez que le serveur est démarré sur https://localhost:44316"
                : `Erreur: ${error}`}
            </p>
            <button
              onClick={refresh}
              className="mt-3 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
            >
              Réessayer
            </button>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-blue-800 text-sm">Mode démonstration activé avec données simulées.</p>
          </div>
        </div>
      );
    }

    switch (activeMenu) {
      case 'dashboard':
        return (
          <div>
            {/* Auto-refresh & date range */}
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={autoRefresh}
                    onChange={(e) => setAutoRefresh(e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">
                    Actualisation automatique ({Math.round(refreshInterval / 1000)}s)
                  </span>
                </label>
                {autoRefresh && <span className="text-xs text-green-600 animate-pulse">● Actif</span>}
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-lg"
                />
                <span className="text-gray-500">à</span>
                <input
                  type="date"
                  value={dateRange.end}
                  onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-lg"
                />
              </div>
              <div className="flex items-center space-x-4 mb-4">
  <label className="text-sm text-gray-600">Matricule:</label>
  <select
    className="px-3 py-1 text-sm border border-gray-300 rounded-lg"
    onChange={(e) => setMatricule(e.target.value)}
    defaultValue=""
  >
    <option value="">-- Sélectionner --</option>
    {matricules.map((m) => (
      <option key={m} value={m}>{m}</option>
    ))}
  </select>
</div>

            </div>

            {/* Simple KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-white p-4 rounded-lg shadow-sm border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Poids Moyen (kg)</p>
                    <p className="text-xl font-bold text-indigo-600">{Math.round(averageWeight).toLocaleString()}</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-indigo-200" />
                </div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Terminés Aujourd'hui</p>
                    <p className="text-xl font-bold text-green-600">{todayCount}</p>
                  </div>
                  <BarChart className="w-8 h-8 text-green-200" />
                </div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">En Cours</p>
                    <p className="text-xl font-bold text-yellow-600">{mineData.length}</p>
                  </div>
                  <div className="w-8 h-8 relative">
                    <div className="absolute inset-0 bg-yellow-200 rounded-full animate-ping"></div>
                    <div className="relative bg-yellow-400 rounded-full w-8 h-8"></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Mine (in-progress) */}
            <MineWeighbridgeTable
              data={mineData}
              loading={loading}
              onRefresh={handleRefresh}
              title="Pesage Pont Bascule Mine (En cours)"
              onEditNetPB={handleEditNetPB}
            />

            {/* Port (completed) */}
            <PortWeighbridgeTable
              data={filteredPortData}
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              showAddForm={showAddForm}
              onToggleAddForm={setShowAddForm}
              newEntry={newEntry}
              onNewEntryChange={setNewEntry}
              onAddEntry={handleAddEntry}
              title="Pesage Pont Bascule Port (Terminés)"
            />
          </div>
        );

      case 'mine':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Pont Bascule Mine - Vue Détaillée</h3>
              <p className="text-gray-600 mb-4">
                Affiche uniquement les camions avec pesage en cours (EndTime = null). Ces véhicules sont actuellement
                sur le pont bascule.
              </p>

              <div className="flex items-center justify-end space-x-3">
                <ExportData data={mineData} filename="pesage-mine-encours" />
              </div>
            </div>

            <MineWeighbridgeTable
              data={mineData}
              loading={loading}
              onRefresh={handleRefresh}
              title="Pesages en cours"
              onEditNetPB={handleEditNetPB}
            />
          </div>
        );

      case 'sma':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Pont Bascule Port - Pesages Terminés</h3>
              <p className="text-gray-600 mb-4">Affiche uniquement les camions avec pesage terminé (EndTime a une valeur).</p>
            </div>

            <PortWeighbridgeTable
              data={filteredPortData}
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              showAddForm={showAddForm}
              onToggleAddForm={setShowAddForm}
              newEntry={newEntry}
              onNewEntryChange={setNewEntry}
              onAddEntry={handleAddEntry}
              title="Historique des pesages terminés"
            />
          </div>
        );

      case 'analytics':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Analyses et Rapports</h3>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-gray-600">Total Pesages en cours</p>
                  <p className="text-2xl font-bold text-blue-600">{mineData.length}</p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <p className="text-sm text-gray-600">Total Pesages terminés</p>
                  <p className="text-2xl font-bold text-green-600">{portData.length}</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <p className="text-sm text-gray-600">Poids Net Total (T)</p>
                  <p className="text-2xl font-bold text-purple-600">{(totalNetWeight / 1000).toFixed(2)}</p>
                </div>
                <div className="p-4 bg-yellow-50 rounded-lg">
                  <p className="text-sm text-gray-600">Véhicules Uniques</p>
                  <p className="text-2xl font-bold text-yellow-600">{totalVehicles}</p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-md font-semibold text-gray-900 mb-3">Top Transporteurs</h4>
                  <div className="space-y-2">
                    {Object.entries(transporterStats)
                      .sort((a, b) => b[1].count - a[1].count)
                      .slice(0, 5)
                      .map(([transport, stats]) => (
                        <div key={transport} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <span className="text-sm font-medium text-gray-700">{transport}</span>
                            <span className="text-xs text-gray-500 ml-2">
                              ({Math.round(stats.totalWeight).toLocaleString()} kg)
                            </span>
                          </div>
                          <span className="text-sm font-bold text-gray-900">{stats.count} voyages</span>
                        </div>
                      ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-md font-semibold text-gray-900 mb-3">Tendances Quotidiennes</h4>
                  <div className="space-y-2">
                    {Object.entries(dailyTrends)
                      .sort((a, b) => new Date(b[0]) - new Date(a[0]))
                      .slice(0, 5)
                      .map(([date, stats]) => (
                        <div key={date} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <span className="text-sm font-medium text-gray-700">{date}</span>
                            <span className="text-xs text-gray-500 ml-2">({(stats.totalWeight / 1000).toFixed(2)} T)</span>
                          </div>
                          <span className="text-sm font-bold text-gray-900">{stats.count} pesages</span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'settings':
        return (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Paramètres Système</h3>

            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium text-gray-700">API Endpoint</p>
                <p className="text-sm text-gray-600 font-mono">
                  {import.meta.env?.VITE_API_URL || import.meta.env?.REACT_APP_API_URL || 'https://localhost:44316/api'}
                </p>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium text-gray-700">Intervalle d'actualisation</p>
                <p className="text-sm text-gray-600">{Math.round(refreshInterval / 1000)} secondes</p>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium text-gray-700">État de la connexion API</p>
                <div className="flex items-center mt-2">
                  {error ? (
                    <>
                      <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                      <span className="text-sm text-red-600">Déconnecté - {error}</span>
                    </>
                  ) : (
                    <>
                      <div className="w-3 h-3 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                      <span className="text-sm text-green-600">Connecté</span>
                    </>
                  )}
                </div>
              </div>

              <div className="p-4 bg-yellow-50 rounded-lg">
                <p className="text-sm font-medium text-gray-700 mb-2">Actions de maintenance</p>
                <div className="space-y-2">
                  <button
                    onClick={() => {
                      localStorage.clear();
                      showSuccess('Cache vidé', 'Le cache local a été effacé');
                    }}
                    className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors text-sm"
                  >
                    Vider le cache
                  </button>
                  <button
                    onClick={handleRefresh}
                    className="ml-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                  >
                    Forcer l'actualisation
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

      case 'users':
        return (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Gestion des Utilisateurs</h3>
            <p className="text-gray-600 mb-6">Administration des comptes utilisateurs et permissions.</p>

            {/* ... your users table (unchanged) ... */}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} activeMenu={activeMenu} setActiveMenu={setActiveMenu} />
      <div className="flex-1 flex flex-col">
        <Header activeMenu={activeMenu} />
        <main className="flex-1 p-4 md:p-6">
          {/* Header quick actions (kept minimal) */}
          <div className="mb-4 flex items-center justify-between">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Rechercher…"
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button className="flex items-center px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-gray-100 transition-colors">
              <Users className="w-4 h-4 mr-2" />
              Profil
            </button>
          </div>

          {renderContent()}
        </main>
      </div>

      {/* Notifications & Edit modal */}
      <NotificationSystem notifications={notifications} onDismiss={removeNotification} />
      <EditNetPBModal
        open={showEditModal}
        event={selectedEvent}
        onClose={() => setShowEditModal(false)}
        onSave={(value) => handleSaveNetPB(selectedEvent?.id, value)}
      />
    </div>
  );
};

export default WeighbridgeDashboard;

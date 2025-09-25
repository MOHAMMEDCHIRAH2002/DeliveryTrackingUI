import { Bell } from 'lucide-react';

const Header = ({ activeMenu }) => {
  const getTitle = () => {
    switch(activeMenu) {
      case 'dashboard': return 'Dashboard Principal';
      case 'mine': return 'Pont Bascule Mine';
      case 'sma': return 'SMA Agadir';
      case 'analytics': return 'Analyses et Rapports';
      case 'users': return 'Gestion Utilisateurs';
      case 'settings': return 'Paramètres Système';
      default: return 'Dashboard';
    }
  };

  const getDescription = () => {
    switch(activeMenu) {
      case 'dashboard': return 'Vue d\'ensemble des pesages';
      case 'mine': return 'Données en temps réel de la mine';
      case 'sma': return 'Saisie manuelle des pesages';
      case 'analytics': return 'Statistiques et analyses détaillées';
      case 'users': return 'Administration des comptes utilisateurs';
      case 'settings': return 'Configuration du système';
      default: return '';
    }
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 p-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{getTitle()}</h1>
          <p className="text-gray-600">{getDescription()}</p>
        </div>
        <div className="flex items-center space-x-4">
          <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors relative">
            <Bell className="w-5 h-5 text-gray-600" />
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></div>
          </button>
          <div className="text-right">
            <p className="text-sm font-medium text-gray-900">{new Date().toLocaleDateString('fr-FR')}</p>
            <p className="text-xs text-gray-500">{new Date().toLocaleTimeString('fr-FR')}</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
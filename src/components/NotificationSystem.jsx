// src/components/NotificationSystem.jsx
import React, { useEffect, useState } from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';

const NotificationSystem = ({ notifications = [], onDismiss }) => {
  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
      {notifications.map((notification) => (
        <Notification 
          key={notification.id} 
          notification={notification} 
          onDismiss={() => onDismiss(notification.id)}
        />
      ))}
    </div>
  );
};

const Notification = ({ notification, onDismiss }) => {
  const [show, setShow] = useState(true);
  
  useEffect(() => {
    if (notification.autoClose !== false) {
      const timer = setTimeout(() => {
        setShow(false);
        setTimeout(onDismiss, 300);
      }, notification.duration || 5000);
      
      return () => clearTimeout(timer);
    }
  }, [notification, onDismiss]);

  const getIcon = () => {
    switch (notification.type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-400" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-400" />;
      default:
        return <Info className="w-5 h-5 text-blue-400" />;
    }
  };

  const getStyles = () => {
    switch (notification.type) {
      case 'success':
        return 'bg-green-50 border-green-200';
      case 'error':
        return 'bg-red-50 border-red-200';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200';
      default:
        return 'bg-blue-50 border-blue-200';
    }
  };

  return (
    <div
      className={`
        ${getStyles()}
        ${show ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-full'}
        transition-all duration-300 ease-in-out
        p-4 rounded-lg shadow-lg border flex items-start space-x-3
      `}
    >
      {getIcon()}
      <div className="flex-1">
        <p className="text-sm font-medium text-gray-900">{notification.title}</p>
        {notification.message && (
          <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
        )}
      </div>
      <button
        onClick={() => {
          setShow(false);
          setTimeout(onDismiss, 300);
        }}
        className="text-gray-400 hover:text-gray-600 transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export default NotificationSystem;
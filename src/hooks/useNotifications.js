// src/hooks/useNotifications.js
import { useState, useCallback } from 'react';

export const useNotifications = () => {
  const [notifications, setNotifications] = useState([]);

  const addNotification = useCallback((notification) => {
    const id = Date.now() + Math.random();
    setNotifications(prev => [...prev, { ...notification, id }]);
    return id;
  }, []);

  const removeNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const showSuccess = useCallback((title, message) => {
    return addNotification({
      type: 'success',
      title,
      message,
      duration: 3000
    });
  }, [addNotification]);

  const showError = useCallback((title, message) => {
    return addNotification({
      type: 'error',
      title,
      message,
      duration: 5000
    });
  }, [addNotification]);

  const showWarning = useCallback((title, message) => {
    return addNotification({
      type: 'warning',
      title,
      message,
      duration: 4000
    });
  }, [addNotification]);

  const showInfo = useCallback((title, message) => {
    return addNotification({
      type: 'info',
      title,
      message,
      duration: 3000
    });
  }, [addNotification]);

  return {
    notifications,
    addNotification,
    removeNotification,
    showSuccess,
    showError,
    showWarning,
    showInfo
  };
};
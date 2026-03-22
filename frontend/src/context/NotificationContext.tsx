import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api } from '../lib/api';
import { AuthContext } from './AuthContext';

export type Notification = {
  id: string;
  message: string;
  isRead: boolean;
  timestamp: string;
  recipient: string;
};

type State = { notifications: Notification[] };

const initialState: State = {
  notifications: []
};

type RawNotification = {
  id: number;
  message: string;
  isRead: boolean;
  createdAt: string;
};

const normalizeNotification = (notification: RawNotification): Notification => ({
  id: String(notification.id),
  message: notification.message,
  isRead: notification.isRead,
  timestamp: new Date(notification.createdAt).toLocaleString(),
  recipient: 'me',
});

export const NotificationContext = createContext<{
  state: State;
  loading: boolean;
  refreshNotifications: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  markAllAsRead: (_recipient: string) => Promise<void>;
}>({
  state: initialState,
  loading: false,
  refreshNotifications: async () => {},
  markAsRead: async () => {},
  deleteNotification: async () => {},
  markAllAsRead: async () => {},
});

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { authState } = useContext(AuthContext);
  const [state, setState] = useState<State>(initialState);
  const [loading, setLoading] = useState(false);

  const refreshNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const notifications = await api.get<RawNotification[]>('/notifications');
      setState({ notifications: notifications.map(normalizeNotification) });
    } finally {
      setLoading(false);
    }
  }, []);

  const markAsRead = useCallback(async (id: string) => {
    await api.patch(`/notifications/${id}/read`);
    await refreshNotifications();
  }, [refreshNotifications]);

  const deleteNotification = useCallback(async (id: string) => {
    await api.delete(`/notifications/${id}`);
    await refreshNotifications();
  }, [refreshNotifications]);

  const markAllAsRead = useCallback(async (_recipient: string) => {
    await Promise.all(
      state.notifications
        .filter((notification) => !notification.isRead)
        .map((notification) => api.patch(`/notifications/${notification.id}/read`))
    );
    await refreshNotifications();
  }, [state.notifications, refreshNotifications]);

  useEffect(() => {
    if (!authState.currentUser) {
      setState(initialState);
      return;
    }

    void refreshNotifications();

    const intervalId = window.setInterval(() => {
      void refreshNotifications();
    }, 3000);

    const onFocus = () => {
      void refreshNotifications();
    };

    window.addEventListener('focus', onFocus);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', onFocus);
    };
  }, [authState.currentUser, refreshNotifications]);

  const value = useMemo(() => ({
    state,
    loading,
    refreshNotifications,
    markAsRead,
    deleteNotification,
    markAllAsRead,
  }), [state, loading, refreshNotifications, markAsRead, deleteNotification, markAllAsRead]);

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}
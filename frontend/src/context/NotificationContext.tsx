import { createContext, useReducer, ReactNode } from 'react';

export type Notification = {
  id: string;
  message: string;
  isRead: boolean;
  timestamp: string;
  recipient: string; 
};

type State = { notifications: Notification[] };

type Action =
  | { type: 'ADD_NOTIFICATION'; payload: Notification }
  | { type: 'MARK_AS_READ'; payload: string }
  | { type: 'MARK_ALL_AS_READ'; payload: string }; // recipient can mark them read

const initialState: State = {
  notifications: [
    { 
      id: 'n1', 
      message: 'Welcome to TaskBoard! Your workspace is ready.', 
      isRead: false, 
      timestamp: new Date().toLocaleString(),
      recipient: 'Mahesh' 
    }
  ]
};

function notificationReducer(state: State, action: Action): State {
  switch (action.type) {
    case 'ADD_NOTIFICATION':
      return { ...state, notifications: [action.payload, ...state.notifications] };
    case 'MARK_AS_READ':
      return { 
        ...state, 
        notifications: state.notifications.map(n => 
          n.id === action.payload ? { ...n, isRead: true } : n
        ) 
      };
    case 'MARK_ALL_AS_READ':
      return { 
        ...state, 
        notifications: state.notifications.map(n => 
          n.recipient.toLowerCase() === action.payload.toLowerCase() ? { ...n, isRead: true } : n
        ) 
      };
    default:
      return state;
  }
}

export const NotificationContext = createContext<{
  state: State;
  dispatch: React.Dispatch<Action>;
}>({ state: initialState, dispatch: () => null });

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(notificationReducer, initialState);
  return <NotificationContext.Provider value={{ state, dispatch }}>{children}</NotificationContext.Provider>;
}
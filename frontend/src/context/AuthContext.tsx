import { createContext, useReducer, ReactNode } from 'react';

//Defines the User 
export type User = {
  id: string;
  name: string;
  email: string;
  avatar?: string; 
};

type AuthState = {
  currentUser: User | null; // Who is currently using the app?
  users: User[]; 
};

type AuthAction =
  | { type: 'LOGIN'; payload: User }
  | { type: 'LOGOUT' }
  | { type: 'SIGNUP'; payload: User };

const initialState: AuthState = {
  currentUser: null, // Starts logged out
  users: [
    { id: 'u1', name: 'Mahesh', email: 'mahesh@example.com' }
  ]
};

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'LOGIN':
      return { ...state, currentUser: action.payload };
    case 'LOGOUT':
      return { ...state, currentUser: null };
    case 'SIGNUP':
      return { 
        ...state, 
        users: [...state.users, action.payload],
        currentUser: action.payload 
      };
    default:
      return state;
  }
}

export const AuthContext = createContext<{
  authState: AuthState;
  authDispatch: React.Dispatch<AuthAction>;
}>({ authState: initialState, authDispatch: () => null });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, authDispatch] = useReducer(authReducer, initialState);
  
  return (
    <AuthContext.Provider value={{ authState, authDispatch }}>
      {children}
    </AuthContext.Provider>
  );
}
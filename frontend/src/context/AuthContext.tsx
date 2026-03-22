import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api } from '../lib/api';

//Defines the User 
export type User = {
  id: number;
  name: string;
  email: string;
  avatar?: string; 
  globalRole?: 'GLOBAL_ADMIN' | 'USER';
};

type AuthState = {
  currentUser: User | null;
};

const initialState: AuthState = {
  currentUser: null,
};

type RawProfile = {
  id: number;
  username: string;
  email: string;
  avatarUrl?: string | null;
  globalRole?: 'GLOBAL_ADMIN' | 'USER';
};

const toUser = (profile: RawProfile): User => ({
  id: profile.id,
  name: profile.username,
  email: profile.email,
  avatar: profile.avatarUrl || undefined,
  globalRole: profile.globalRole,
});

export const AuthContext = createContext<{
  authState: AuthState;
  loading: boolean;
  initialized: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfile: (payload: { name?: string; email?: string; avatar?: string }) => Promise<void>;
}>({
  authState: initialState,
  loading: false,
  initialized: false,
  login: async () => {},
  signup: async () => {},
  logout: async () => {},
  refreshProfile: async () => {},
  updateProfile: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>(initialState);
  const [loading, setLoading] = useState(false);
  const [initialized, setInitialized] = useState(false);

  const refreshProfile = useCallback(async () => {
    try {
      const profile = await api.get<RawProfile>('/auth/profile');
      setAuthState({ currentUser: toUser(profile) });
    } catch {
      setAuthState({ currentUser: null });
    } finally {
      setInitialized(true);
    }
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const login = useCallback(async (email: string, password: string) => {
    setLoading(true);
    try {
      await api.post('/auth/login', { email, password });
      await refreshProfile();
    } finally {
      setLoading(false);
    }
  }, [refreshProfile]);

  const signup = useCallback(async (name: string, email: string, password: string) => {
    setLoading(true);
    try {
      await api.post('/auth/signup', { username: name, email, password });
      await api.post('/auth/login', { email, password });
      await refreshProfile();
    } finally {
      setLoading(false);
    }
  }, [refreshProfile]);

  const logout = useCallback(async () => {
    setLoading(true);
    try {
      await api.post('/auth/logout');
    } catch {
    } finally {
      setAuthState({ currentUser: null });
      setLoading(false);
    }
  }, []);

  const updateProfile = useCallback(async (payload: { name?: string; email?: string; avatar?: string }) => {
    const body: { username?: string; email?: string; avatarUrl?: string } = {};
    if (payload.name !== undefined) body.username = payload.name;
    if (payload.email !== undefined) body.email = payload.email;
    if (payload.avatar !== undefined) body.avatarUrl = payload.avatar;

    await api.patch('/auth/profile', body);
    await refreshProfile();
  }, [refreshProfile]);

  const value = useMemo(() => ({
    authState,
    loading,
    initialized,
    login,
    signup,
    logout,
    refreshProfile,
    updateProfile,
  }), [authState, loading, initialized, login, signup, logout, refreshProfile, updateProfile]);
  
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
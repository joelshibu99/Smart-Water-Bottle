import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  refreshSession,
  signIn,
  signUp,
  validSession,
  type Session,
} from '../api/hydrasense';

const KEY = '@hydrasense_session';

interface AuthContextValue {
  user: Session['user'] | null;
  token: string | null;
  isAuthenticated: boolean;
  ready: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  renew: () => Promise<string | null>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const current = useRef<Session | null>(null);
  const renewing = useRef<Promise<string | null> | null>(null);

  const save = useCallback((next: Session | null) => {
    current.current = next;
    setSession(next);
    const write = next
      ? AsyncStorage.setItem(KEY, JSON.stringify(next))
      : AsyncStorage.removeItem(KEY);
    write?.catch(() => {});
  }, []);
  const logout = useCallback(() => save(null), [save]);

  useEffect(() => {
    (async () => {
      try {
        const stored = JSON.parse((await AsyncStorage.getItem(KEY)) ?? 'null');
        if (validSession(stored)) save(stored);
      } catch {
        // Unreadable storage: fall back to the sign-in screen.
      }
      setReady(true);
    })();
  }, [save]);

  // Refresh tokens are single use, so concurrent callers share one request.
  // Resolves null when the session is over; throws when the server is unreachable.
  const renew = useCallback(() => {
    renewing.current ??= (async () => {
      const used = current.current;
      if (!used) return null;
      try {
        const next = await refreshSession(used.refreshToken);
        if (current.current !== used) return null;
        save(next);
        return next.access_token;
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          save(null);
          return null;
        }
        throw error;
      }
    })().finally(() => {
      renewing.current = null;
    });
    return renewing.current;
  }, [save]);

  const value: AuthContextValue = {
    user: session?.user ?? null,
    token: session?.access_token ?? null,
    isAuthenticated: session !== null,
    ready,
    login: async (email, password) => save(await signIn(email, password)),
    register: async (name, email, password) =>
      save(await signUp(name, email, password)),
    renew,
    logout,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('Missing AuthProvider');
  return context;
}

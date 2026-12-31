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
  ActivityIndicator,
  Alert,
  AppState,
  Button,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useAuth } from './AuthContext';
import {
  deviceRequest,
  lastManualIntake,
  requestDashboard,
  type Change,
  type IntakeRow,
  type Command,
  type Dashboard,
  type HydrationProfile,
  type Settings,
} from '../api/hydrasense';
import { getCoords } from '../api/location';

export type { ActivityLevel, HydrationProfile } from '../api/hydrasense';

export function estimateDailyTargetMl(profile: HydrationProfile): number {
  const activityAdjustment = {
    low: 0,
    moderate: 250,
    high: 500,
  }[profile.activityLevel];
  const estimate = profile.weightKg * 30 + activityAdjustment;
  return Math.min(4000, Math.max(1500, Math.round(estimate / 100) * 100));
}

interface HydrationContextValue extends Dashboard {
  busy: boolean;
  refreshing: boolean;
  stale: boolean;
  refresh: () => void;
  addIntake: (amountMl: number) => Promise<boolean>;
  undoIntake: () => Promise<boolean>;
  updateSettings: (settings: Partial<Settings>) => Promise<boolean>;
  command: (action: Command) => Promise<boolean>;
}

const HydrationContext = createContext<HydrationContextValue | null>(null);

export function HydrationProvider({ children }: { children: React.ReactNode }) {
  const { token, user } = useAuth();
  if (!token || !user) return <>{children}</>;
  return (
    <SessionData key={user.id} token={token}>
      {children}
    </SessionData>
  );
}

function SessionData({
  children,
  token,
}: {
  children: React.ReactNode;
  token: string;
}) {
  const { logout, renew } = useAuth();
  const [snapshot, setSnapshot] = useState<Dashboard | null>(null);
  const [stale, setStale] = useState(false);
  const [busy, setBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const reading = useRef<AbortController | null>(null);
  const writing = useRef<AbortController | null>(null);
  const located = useRef(false);
  const latest = useRef(token);
  latest.current = token;

  // Reads run quietly in the background. A write cancels a pending read and
  // locks the controls; a write is never cancelled by a read.
  const sync = useCallback(
    async (change?: Change) => {
      if (writing.current || (!change && reading.current)) return false;
      const controller = new AbortController();
      if (change) {
        reading.current?.abort();
        reading.current = null;
        writing.current = controller;
        setBusy(true);
      } else {
        reading.current = controller;
      }
      try {
        const coords = change ? null : await getCoords();
        const send = (access: string) =>
          requestDashboard(access, controller.signal, change, coords);
        let result: Dashboard;
        try {
          result = await send(latest.current);
        } catch (error) {
          if (!axios.isAxiosError(error) || error.response?.status !== 401)
            throw error;
          const next = await renew();
          if (!next) {
            Alert.alert('Session expired', 'Sign in again to continue.');
            return false;
          }
          result = await send(next);
        }
        if (controller.signal.aborted) return false;
        // Write responses only know the saved city; keep the located weather.
        setSnapshot(previous =>
          change && located.current && previous
            ? {
                ...result,
                weather: previous.weather,
                prediction: previous.prediction,
              }
            : result,
        );
        if (!change) located.current = coords !== null;
        setStale(false);
        return true;
      } catch (error) {
        if (controller.signal.aborted) return false;
        const response = axios.isAxiosError(error) ? error.response : undefined;
        // The server answered and refused: it is reachable, so not stale.
        if (change && response && response.status < 500) {
          Alert.alert(
            'Not done',
            response.status === 422
              ? 'Check your details and try again.'
              : (response.data as { message?: string })?.message ??
                  'The server refused this request.',
          );
        } else {
          setStale(true);
          if (change)
            Alert.alert('Update not confirmed', 'Refresh before trying again.');
        }
        return false;
      } finally {
        if (reading.current === controller) reading.current = null;
        if (writing.current === controller) {
          writing.current = null;
          setBusy(false);
        }
      }
    },
    [renew],
  );

  const refresh = useCallback(async () => {
    setRefreshing(true);
    reading.current?.abort();
    reading.current = null;
    await sync();
    setRefreshing(false);
  }, [sync]);

  useEffect(() => {
    sync();
    const timer = setInterval(() => {
      if (AppState.currentState === 'active') sync();
    }, 60000);
    const listener = AppState.addEventListener('change', state => {
      if (state === 'active') sync();
    });
    return () => {
      clearInterval(timer);
      listener.remove();
      reading.current?.abort();
      reading.current = null;
    };
  }, [sync]);

  // The bottle picks up a command on its next heartbeat, so read every few
  // seconds just after a command and while UV-C is on.
  const [watchUntil, setWatchUntil] = useState(0);
  // Offline bottles keep their last reported state, so do not poll on that.
  const uvActive = snapshot?.bottle?.online && snapshot.bottle.uvActive;
  useEffect(() => {
    if (!uvActive && !watchUntil) return;
    const timer = setInterval(() => {
      if (!uvActive && Date.now() > watchUntil) setWatchUntil(0);
      else if (AppState.currentState === 'active') sync();
    }, 3000);
    return () => clearInterval(timer);
  }, [uvActive, watchUntil, sync]);

  if (!snapshot) {
    return (
      <View style={styles.center}>
        {stale ? (
          <>
            <Text>Could not load your dashboard.</Text>
            <Button title="Retry" disabled={refreshing} onPress={refresh} />
            <Button title="Sign out" onPress={logout} />
          </>
        ) : (
          <ActivityIndicator accessibilityLabel="Loading hydration data" />
        )}
      </View>
    );
  }

  const value: HydrationContextValue = {
    ...snapshot,
    busy,
    refreshing,
    stale,
    refresh,
    addIntake: amountMl =>
      sync({ method: 'post', url: '/hydration/intake', data: { amountMl } }),
    undoIntake: async () => {
      const path = {
        method: 'get' as const,
        url: '/hydration/intake?limit=100',
      };
      try {
        let rows: IntakeRow[];
        try {
          rows = await deviceRequest<IntakeRow[]>(latest.current, path);
        } catch (error) {
          if (!axios.isAxiosError(error) || error.response?.status !== 401)
            throw error;
          const next = await renew();
          if (!next) return false;
          rows = await deviceRequest<IntakeRow[]>(next, path);
        }
        const last = lastManualIntake(rows);
        if (!last) {
          Alert.alert('Nothing to undo', 'No drink was added by hand today.');
          return false;
        }
        return sync({
          method: 'patch',
          url: `/hydration/intake/${last.id}`,
          data: { correctedAmountMl: 0 },
        });
      } catch {
        Alert.alert('Not done', 'Could not undo. Try again.');
        return false;
      }
    },
    updateSettings: async data => {
      const saved = await sync({ method: 'patch', url: '/settings', data });
      // The forecast depends on these details; read again with the location.
      if (saved) sync();
      return saved;
    },
    command: async action => {
      const sent = await sync({
        method: 'post',
        url: '/bottle/commands',
        data: { action },
      });
      if (sent) setWatchUntil(Date.now() + 15000);
      return sent;
    },
  };
  return (
    <HydrationContext.Provider value={value}>
      {children}
    </HydrationContext.Provider>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
});

export function useHydration() {
  const context = useContext(HydrationContext);
  if (!context) {
    throw new Error('useHydration must be used within HydrationProvider');
  }
  return context;
}

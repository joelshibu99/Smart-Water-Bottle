import axios from 'axios';
import { API_ENABLED, API_ORIGIN, PROJECT_PATH } from '../config';

export type ActivityLevel = 'low' | 'moderate' | 'high';
export interface HydrationProfile {
  name: string;
  age: number;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  weatherCity?: string;
  plannedActivityMin?: number;
}

export interface Session {
  access_token: string;
  refreshToken: string;
  user: { id: string; name: string };
}

export interface Settings {
  profile: HydrationProfile | null;
  targetMl: number;
  reminders: boolean;
  smartTiming: boolean;
}

export interface Dashboard extends Settings {
  intakeMl: number;
  streak: number;
  bestStreak: number;
  history: { date: string; intakeMl: number; targetMl: number }[];
  weather: {
    city: string;
    tempC: number;
    humidityPct: number;
    observedAt: string;
  } | null;
  prediction: {
    predictedMl: number;
    generatedAt: string;
    simulated?: boolean;
  } | null;
  insight: string | null;
  bottle: {
    online: boolean;
    batteryPct: number;
    oledOn: boolean;
    uvActive: boolean;
    firmware: string;
  } | null;
}

export type Command = 'find' | 'uv_start' | 'uv_stop';
export type Change =
  | { method: 'patch'; url: '/settings'; data: Partial<Settings> }
  | { method: 'post'; url: '/hydration/intake'; data: { amountMl: number } }
  | { method: 'post'; url: '/bottle/commands'; data: { action: Command } }
  | {
      method: 'patch';
      url: `/hydration/intake/${string}`;
      data: { correctedAmountMl: number };
    };

export interface IntakeRow {
  id: string;
  source: string;
  amountMl: number;
  correctedAmountMl: number | null;
  recordedAt: string;
}

/** The newest drink added by hand today. Rows arrive newest first. */
export function lastManualIntake(rows: IntakeRow[], now = new Date()) {
  return rows.find(
    row =>
      row.source === 'MANUAL' &&
      (row.correctedAmountMl ?? row.amountMl) > 0 &&
      new Date(row.recordedAt).toDateString() === now.toDateString(),
  );
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function validNumber(value: unknown, min = 0, max = Infinity): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= min &&
    value <= max
  );
}
function timestamp(value: unknown) {
  return typeof value === 'string' && Number.isFinite(Date.parse(value));
}
export function validProfile(value: unknown): value is HydrationProfile {
  return (
    record(value) &&
    typeof value.name === 'string' &&
    !!value.name.trim() &&
    validNumber(value.age, 13, 100) &&
    Number.isInteger(value.age) &&
    validNumber(value.weightKg, 30, 300) &&
    validNumber(value.heightCm, 100, 230) &&
    (value.activityLevel === 'low' ||
      value.activityLevel === 'moderate' ||
      value.activityLevel === 'high') &&
    (value.weatherCity === undefined ||
      typeof value.weatherCity === 'string') &&
    (value.plannedActivityMin === undefined ||
      (validNumber(value.plannedActivityMin, 0, 1440) &&
        Number.isInteger(value.plannedActivityMin)))
  );
}

export function validDashboard(value: unknown): value is Dashboard {
  if (!record(value)) return false;
  const { weather, bottle, prediction, history } = value;
  return (
    validNumber(value.intakeMl) &&
    validNumber(value.targetMl, 1) &&
    validNumber(value.streak) &&
    validNumber(value.bestStreak) &&
    typeof value.reminders === 'boolean' &&
    typeof value.smartTiming === 'boolean' &&
    (value.profile === null || validProfile(value.profile)) &&
    (value.insight === null || typeof value.insight === 'string') &&
    Array.isArray(history) &&
    history.length <= 7 &&
    history.every(
      (day: unknown) =>
        record(day) &&
        timestamp(day.date) &&
        validNumber(day.intakeMl) &&
        validNumber(day.targetMl, 1),
    ) &&
    (weather === null ||
      (record(weather) &&
        typeof weather.city === 'string' &&
        validNumber(weather.tempC, -100, 100) &&
        validNumber(weather.humidityPct, 0, 100) &&
        timestamp(weather.observedAt))) &&
    (prediction === null ||
      (record(prediction) &&
        validNumber(prediction.predictedMl) &&
        timestamp(prediction.generatedAt))) &&
    (bottle === null ||
      (record(bottle) &&
        typeof bottle.online === 'boolean' &&
        typeof bottle.oledOn === 'boolean' &&
        typeof bottle.uvActive === 'boolean' &&
        typeof bottle.firmware === 'string' &&
        validNumber(bottle.batteryPct, 0, 100)))
  );
}

const client = axios.create({
  baseURL: API_ORIGIN.replace(/\/+$/, '') + PROJECT_PATH,
  timeout: 10000,
});

async function authenticate(path: string, body: object): Promise<Session> {
  if (!API_ENABLED || !API_ORIGIN) throw new Error('Server not configured.');
  const { data } = await client.post<unknown>(path, body).catch(error => {
    if (path === '/auth/refresh') throw error;
    const status = error?.response?.status;
    throw new Error(
      status === 409
        ? 'That email is already registered.'
        : status === 401
        ? 'Wrong email or password.'
        : status === 422
        ? 'Check your email and password.'
        : 'Cannot reach the server. Check your connection.',
    );
  });
  if (!validSession(data)) throw new Error('Unexpected server response.');
  return {
    access_token: data.access_token,
    refreshToken: data.refreshToken,
    user: { id: data.user.id, name: data.user.name },
  };
}

export function validSession(value: unknown): value is Session {
  return (
    record(value) &&
    typeof value.access_token === 'string' &&
    !!value.access_token.trim() &&
    typeof value.refreshToken === 'string' &&
    !!value.refreshToken &&
    record(value.user) &&
    typeof value.user.id === 'string' &&
    typeof value.user.name === 'string'
  );
}

export const signIn = (email: string, password: string) =>
  authenticate('/auth/login', { email, password });

export const signUp = (fullName: string, email: string, password: string) =>
  authenticate('/auth/register', { fullName, email, password });

export const refreshSession = (refreshToken: string) =>
  authenticate('/auth/refresh', { refreshToken });

export async function requestDashboard(
  token: string,
  signal: AbortSignal,
  change?: Change,
  coords?: { latitude: number; longitude: number } | null,
) {
  const { data } = await client.request<unknown>({
    ...(change ?? {
      method: 'get',
      url: '/dashboard',
      params: coords ?? undefined,
    }),
    headers: { Authorization: 'Bearer ' + token },
    signal,
  });
  if (!validDashboard(data)) throw new Error('Invalid dashboard');
  return data;
}

export interface PairedBottle {
  id: string;
  name: string;
  hardwareId: string;
  online: boolean;
  batteryPercent: number | null;
  firmwareVersion: string | null;
}

export async function deviceRequest<T>(
  token: string,
  config: { method: 'get' | 'post'; url: string; data?: object },
) {
  const { data } = await client.request<T>({
    ...config,
    headers: { Authorization: 'Bearer ' + token },
  });
  return data;
}

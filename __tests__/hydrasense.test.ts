import { dashboardFixture } from '../__fixtures__/dashboard';
import {
  validDashboard,
  signIn,
  lastManualIntake,
} from '../src/api/hydrasense';
import { PROJECT_PATH } from '../src/config';

jest.mock('../src/config', () => ({
  ...jest.requireActual('../src/config'),
  API_ENABLED: false,
}));

test('documented dashboard matches client validation', () => {
  const { readFileSync } = jest.requireActual<{
    readFileSync(path: string, encoding: 'utf8'): string;
  }>('fs');
  const doc = readFileSync('docs/HYDRASENSE_API.md', 'utf8');
  const routes = doc
    .split('\n')
    .filter(line => /^\| (GET|POST|PATCH) /.test(line));
  expect(routes).toHaveLength(10);
  for (const route of routes) expect(route).toContain(PROJECT_PATH + '/');
  const payload = doc.split('```json')[1].split('```')[0];
  expect(validDashboard(JSON.parse(payload))).toBe(true);
});

test('blocks sign-in until the project is enabled', async () => {
  expect(PROJECT_PATH).toBe('/aisat/hydrasense/api/v1');
  await expect(signIn('', '')).rejects.toThrow('Server not configured');
});

test('handles missing optional services and rejects broken sensor reports', () => {
  const sample = dashboardFixture();
  expect(validDashboard(sample)).toBe(true);
  expect(
    validDashboard({
      ...sample,
      bottle: null,
      weather: null,
      prediction: null,
      history: [],
    }),
  ).toBe(true);
  expect(validDashboard({ ...sample, targetMl: 0 })).toBe(false);
  expect(
    validDashboard({
      ...sample,
      weather: { ...sample.weather, humidityPct: 101 },
    }),
  ).toBe(false);
  expect(validDashboard({ ...sample, prediction: { predictedMl: -20 } })).toBe(
    false,
  );
});

test('undo picks the newest hand-added drink from today', () => {
  const now = new Date();
  const row = (id: string, extra = {}) => ({
    id,
    source: 'MANUAL',
    amountMl: 250,
    correctedAmountMl: null,
    recordedAt: now.toISOString(),
    ...extra,
  });
  const rows = [
    row('bottle', { source: 'DEVICE' }),
    row('undone', { correctedAmountMl: 0 }),
    row('pick'),
    row('older'),
  ];
  expect(lastManualIntake(rows, now)?.id).toBe('pick');
  const tomorrow = new Date(now.getTime() + 86_400_000);
  expect(lastManualIntake(rows, tomorrow)).toBeUndefined();
});

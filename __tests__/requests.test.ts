import axios from 'axios';
import { requestDashboard, signIn } from '../src/api/hydrasense';
import { dashboardFixture } from '../__fixtures__/dashboard';

jest.mock('axios', () => ({
  create: jest.fn(() => ({ post: jest.fn(), request: jest.fn() })),
}));
jest.mock('../src/config', () => ({
  ...jest.requireActual('../src/config'),
  API_ENABLED: true,
}));

test('login, read and write use one project scope', async () => {
  expect(axios.create).toHaveBeenCalledWith(
    expect.objectContaining({
      baseURL: 'http://127.0.0.1:8000/aisat/hydrasense/api/v1',
    }),
  );
  const client = jest.mocked(axios.create).mock.results[0].value;
  const session = {
    access_token: 'fixture',
    refreshToken: 'refresh',
    user: { id: 'u1', name: 'User' },
  };
  client.post.mockResolvedValue({ data: session });
  await expect(signIn('', '')).resolves.toEqual(session);
  expect(client.post).toHaveBeenCalledWith('/auth/login', expect.any(Object));
  const signal = new AbortController().signal;
  const data = dashboardFixture();
  client.request.mockResolvedValue({ data });
  await expect(requestDashboard(session.access_token, signal)).resolves.toEqual(
    data,
  );
  expect(client.request).toHaveBeenCalledWith({
    method: 'get',
    url: '/dashboard',
    headers: { Authorization: 'Bearer fixture' },
    signal,
  });
  await requestDashboard(session.access_token, signal, {
    method: 'post',
    url: '/hydration/intake',
    data: { amountMl: 250 },
  });
  expect(client.request).toHaveBeenLastCalledWith(
    expect.objectContaining({
      method: 'post',
      url: '/hydration/intake',
      data: { amountMl: 250 },
    }),
  );
  client.request.mockResolvedValue({ data: {} });
  await expect(requestDashboard(session.access_token, signal)).rejects.toThrow(
    'Invalid dashboard',
  );
});

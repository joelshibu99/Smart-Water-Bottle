import axios from 'axios';
import { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { deviceRequest, type PairedBottle } from '../api/hydrasense';
import { useAuth } from './AuthContext';

/** The bottle linked to this account, even before it has reported anything. */
export function useBottlePairing(onChange: () => void) {
  const { token, renew } = useAuth();
  const [paired, setPaired] = useState<PairedBottle | null>(null);
  const [working, setWorking] = useState(false);

  const call = useCallback(
    async <T>(config: Parameters<typeof deviceRequest>[1]) => {
      try {
        return await deviceRequest<T>(token!, config);
      } catch (error) {
        if (!axios.isAxiosError(error) || error.response?.status !== 401)
          throw error;
        const next = await renew();
        if (!next) throw error;
        return deviceRequest<T>(next, config);
      }
    },
    [token, renew],
  );

  const load = useCallback(async () => {
    try {
      const list = await call<PairedBottle[]>({
        method: 'get',
        url: '/devices',
      });
      setPaired(list[0] ?? null);
    } catch {
      // The screen already shows the offline notice from the dashboard sync.
    }
  }, [call]);

  useEffect(() => {
    load();
  }, [load]);

  const change = async (url: string, data?: object) => {
    setWorking(true);
    try {
      await call({ method: 'post', url, data });
      await load();
      onChange();
      return true;
    } catch (error) {
      const response = axios.isAxiosError(error) ? error.response : undefined;
      Alert.alert(
        'Not done',
        response?.status === 403
          ? 'That bottle ID and pairing key do not match.'
          : response?.status === 422
          ? 'Check the bottle ID and pairing key.'
          : (response?.data as { message?: string })?.message ??
            'Cannot reach the server. Check your connection.',
      );
      return false;
    } finally {
      setWorking(false);
    }
  };

  return {
    paired,
    working,
    load,
    pair: (hardwareId: string, apiKey: string) =>
      change('/devices/pair', { hardwareId, apiKey }),
    unpair: (id: string) => change('/devices/' + id + '/unpair'),
  };
}

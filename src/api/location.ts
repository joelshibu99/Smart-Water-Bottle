import Geolocation from '@react-native-community/geolocation';
import { PermissionsAndroid, Platform } from 'react-native';

export interface Coords {
  latitude: number;
  longitude: number;
}

let allowed: Promise<boolean> | null = null;

// Ask once per app launch so the 60 s refresh never re-prompts.
function permission() {
  allowed ??=
    Platform.OS === 'android'
      ? PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
        ).then(result => result === PermissionsAndroid.RESULTS.GRANTED)
      : Promise.resolve(true);
  return allowed;
}

// Resolves null on denial or failure; the server then uses the saved city.
export async function getCoords(): Promise<Coords | null> {
  if (!(await permission().catch(() => false))) return null;
  // Two decimals (about 1 km) is enough for weather.
  const round = (value: number) => Math.round(value * 100) / 100;
  return new Promise(resolve => {
    Geolocation.getCurrentPosition(
      ({ coords }) =>
        resolve({
          latitude: round(coords.latitude),
          longitude: round(coords.longitude),
        }),
      () => resolve(null),
      { enableHighAccuracy: false, timeout: 5000, maximumAge: 600000 },
    );
  });
}

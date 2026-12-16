/**
 * App configuration
 * Update API_BASE_URL for your backend.
 * - iOS Simulator: localhost works
 * - Android Emulator: use 10.0.2.2 to reach host machine's localhost
 * - Physical device: use your machine's LAN IP (e.g. 192.168.1.x:3001)
 */

import {Platform} from 'react-native';

// Change this for your environment
const DEV_BASE = Platform.OS === 'android'
  ? 'http://10.0.2.2:3001'
  : 'http://localhost:3001';

export const config = {
  API_BASE_URL: 'https://lms-api.educkshetra.com',
};

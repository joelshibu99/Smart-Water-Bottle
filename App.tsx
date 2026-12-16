/**
 * HydraSense Smart Bottle companion app
 * React Native (bare) - no Expo
 * See docs/STUDENT_MOBILE_REQUIREMENTS.md for API spec
 */

import React from 'react';
import {StatusBar} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {AuthProvider} from './src/context/AuthContext';
import {HydrationProvider} from './src/context/HydrationContext';
import {AppNavigator} from './src/navigation/AppNavigator';
import {colors} from './src/theme/colors';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} />
      <AuthProvider>
        <HydrationProvider>
          <NavigationContainer>
            <AppNavigator />
          </NavigationContainer>
        </HydrationProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { PlatformPressable } from '@react-navigation/elements';
import { useAuth } from '../context/AuthContext';
import { LoginScreen } from '../screens/LoginScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { InsightsScreen } from '../screens/InsightsScreen';
import { BottleScreen } from '../screens/BottleScreen';
import { UserProfileScreen } from '../screens/UserProfileScreen';
import { MoreScreen } from '../screens/MoreScreen';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import Ionicons from 'react-native-vector-icons/Ionicons';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const TABS = [
  {
    name: 'Dashboard',
    label: 'Today',
    icon: 'home',
    component: DashboardScreen,
  },
  {
    name: 'Insights',
    label: 'Insights',
    icon: 'stats-chart',
    component: InsightsScreen,
  },
  { name: 'Bottle', label: 'Bottle', icon: 'water', component: BottleScreen },
  { name: 'You', label: 'Settings', icon: 'settings', component: MoreScreen },
];

// The default Android ripple spills outside the floating pill.
function TabButton(props: React.ComponentProps<typeof PlatformPressable>) {
  return <PlatformPressable {...props} pressColor="transparent" />;
}

function MainTabs() {
  const { bottom } = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        tabBarHideOnKeyboard: true,
        tabBarButton: TabButton,
        // Floating pill; screens pad their content to scroll clear of it.
        tabBarStyle: {
          position: 'absolute',
          marginHorizontal: 16,
          bottom: bottom + 12,
          height: 68,
          paddingTop: 8,
          paddingBottom: 8,
          borderRadius: 34,
          borderTopWidth: 0,
          backgroundColor: colors.surface,
          boxShadow: '0px 10px 30px rgba(13, 45, 92, 0.22)',
        },
      }}
    >
      {TABS.map(tab => (
        <Tab.Screen
          key={tab.name}
          name={tab.name}
          component={tab.component}
          options={{
            tabBarLabel: tab.label,
            tabBarIcon: ({ focused, color }) => (
              <View style={[styles.icon, focused && styles.iconActive]}>
                <Ionicons
                  name={focused ? tab.icon : tab.icon + '-outline'}
                  size={21}
                  color={color}
                />
              </View>
            ),
          }}
        />
      ))}
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  const { isAuthenticated, ready } = useAuth();
  if (!ready) return null;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!isAuthenticated ? (
        <Stack.Screen name="Login" component={LoginScreen} />
      ) : (
        <>
          <Stack.Screen name="Main" component={MainTabs} />
          <Stack.Screen name="UserProfile" component={UserProfileScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  icon: {
    width: 48,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconActive: { backgroundColor: colors.primarySoft },
});

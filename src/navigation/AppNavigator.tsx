import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View, Platform } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/AuthContext';
import { LoginScreen } from '../screens/LoginScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { MarksScreen } from '../screens/MarksScreen';
import { InsightsScreen } from '../screens/InsightsScreen';
import { BottleScreen } from '../screens/BottleScreen';
import { UserProfileScreen } from '../screens/UserProfileScreen';
import  AcademicScreen  from '../screens/AcademicScreen'
import  ContentScreen  from '../screens/ContentScreen';
import { EditProfileScreen } from '../screens/EditProfileScreen';
import { MoreScreen } from '../screens/MoreScreen';
import { ChangePasswordScreen } from '../screens/ChangePasswordScreen';
import { ContactScreen } from '../screens/ContactScreen' ;
import { colors } from '../theme/colors';
import Ionicons from 'react-native-vector-icons/Ionicons';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

/** Premium Tab Item Component */
function TabIcon({
  name,
  focused,
  label,
}: {
  name: string;
  focused: boolean;
  label: string;
}) {
  return (
    <View style={styles.tabItemContainer}>
      {focused && <View style={styles.activeIndicator} />}

      <Ionicons
        name={focused ? name : `${name}-outline`}
        size={22}
        color={focused ? colors.primary : '#94A3B8'}
        style={{ marginBottom: 4 }}
      />

      <Text
        numberOfLines={1}
        style={[
          styles.tabLabelText,
          { color: focused ? colors.primary : '#94A3B8' },
        ]}>
        {label}
      </Text>
    </View>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
        headerStyle: styles.header,
        headerTitleStyle: styles.headerTitle,
        headerShadowVisible: false,
        headerTitleAlign: 'center',
      }}>
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarIcon: ({ focused }) => (
  <TabIcon name="home" label="Today" focused={focused} />
),
        }}
      />
      <Tab.Screen
        name="Insights"
        component={InsightsScreen}
        options={{
          title: 'Insights',
        tabBarIcon: ({ focused }) => (
          <TabIcon name="analytics" label="Insights" focused={focused} />
        ),        
      }}
      />
      <Tab.Screen
        name="Bottle"
        component={BottleScreen}
        options={{
          title: 'Bottle',
        tabBarIcon: ({ focused }) => (
        <TabIcon name="water" label="Bottle" focused={focused} />
      ),
        }}
      />
      <Tab.Screen
        name="You"
        component={MoreScreen}
        options={{
          title: 'Settings',
        tabBarIcon: ({ focused }) => (
          <TabIcon name="options" label="Settings" focused={focused} />
        ),  
        }}
      />
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#FFFFFF' },
        headerTitleStyle: { fontWeight: '800', fontSize: 17, color: '#1E293B' },
        headerTintColor: colors.primary,
        headerShadowVisible: false,
      }}>
      {!isAuthenticated ? (
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
      ) : (
        <>
          <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
          <Stack.Screen name="UserProfile" component={UserProfileScreen} options={{ headerShown: false }} />
          <Stack.Screen name="ProfileDetails" component={ProfileScreen} options={{ title: 'Profile Details' }} />
          <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} options={{ title: 'Change Password' }} />
          <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ title: 'Edit Profile' }} />
          <Stack.Screen name="MarksScreen" component={MarksScreen} options={{ title: 'Mark Screen' }} />
          <Stack.Screen name="ContentScreen" component={ContentScreen} options={{ title: 'Content Screen' }} />
          <Stack.Screen name="ContactScreen" component={ContactScreen} options={{title: 'Contact Screen'}}/>
          <Stack.Screen name="MoreScreen" component={MoreScreen} options={{title: 'More Screen'}}/>
          <Stack.Screen name="AcademicScreen" component={AcademicScreen} options={{title: 'Report Download'}}/>

        </>
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFFFFF' },
  tabBar: {
    backgroundColor: '#FFFFFF',
    height: Platform.OS === 'ios' ? 90 : 72,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingBottom: Platform.OS === 'ios' ? 30 : 12,
    paddingTop: 8,
    elevation: 10,
  },
  tabItemContainer: { alignItems: 'center', justifyContent: 'center', width: 65 },
  tabEmoji: { fontSize: 22, marginBottom: 4 },
  tabLabelText: { fontSize: 9, fontWeight: '700', letterSpacing: 0.2, textAlign: 'center' },
  activeIndicator: {
    position: 'absolute',
    top: -8,
    width: 22,
    height: 3,
    backgroundColor: colors.primary,
    borderRadius: 10,
  },
  header: { backgroundColor: '#FFFFFF' },
  headerTitle: {
    fontWeight: '900',
    fontSize: 19,
    color: '#0F172A',
    letterSpacing: -0.5,
  },
});

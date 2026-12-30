import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Button, Card, Row, Screen, Stat, text } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useHydration } from '../context/HydrationContext';
import { colors } from '../theme/colors';

export function MoreScreen() {
  const navigation = useNavigation();
  const { user, logout } = useAuth();
  const {
    targetMl,
    updateSettings,
    profile,
    busy,
    refreshing,
    stale,
    refresh,
  } = useHydration();
  const name = profile?.name || user?.name || 'Your profile';
  const edit = () => navigation.navigate('UserProfile' as never);
  const locked = busy || stale;

  return (
    <Screen
      title="Settings"
      notice={stale ? 'Offline. Pull down to retry.' : undefined}
      refreshing={refreshing}
      onRefresh={refresh}
      hero={
        <View style={styles.identity}>
          <View style={styles.avatar}>
            <Text style={styles.initial}>{name.charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={styles.name}>{name}</Text>
        </View>
      }
    >
      {profile && (
        <View style={styles.stats}>
          <Stat label="Age" value={String(profile.age)} detail="years" />
          <Stat label="Height" value={String(profile.heightCm)} detail="cm" />
          <Stat label="Weight" value={String(profile.weightKg)} detail="kg" />
        </View>
      )}

      <Card>
        <Text style={text.heading}>Daily goal</Text>
        <View style={styles.stepper}>
          <Button
            title="−"
            variant="soft"
            style={styles.step}
            disabled={locked || targetMl <= 1000}
            onPress={() => updateSettings({ targetMl: targetMl - 100 })}
          />
          <Text style={styles.goal}>{targetMl.toLocaleString()} ml</Text>
          <Button
            title="+"
            variant="soft"
            style={styles.step}
            disabled={locked || targetMl >= 5000}
            onPress={() => updateSettings({ targetMl: targetMl + 100 })}
          />
        </View>
        <View style={styles.choices}>
          {[2000, 2500, 3000].map(value => (
            <Button
              key={value}
              title={value / 1000 + ' L'}
              variant={targetMl === value ? 'primary' : 'soft'}
              style={styles.choice}
              disabled={locked}
              onPress={() => updateSettings({ targetMl: value })}
            />
          ))}
        </View>
      </Card>

      <Card>
        <Row
          icon="person-outline"
          title="Personal details"
          detail={
            profile
              ? 'Body, activity and city: ' +
                (profile.weatherCity || 'your location')
              : 'Not set up yet'
          }
          onPress={edit}
        />
        <Row
          icon="water-outline"
          title="Smart bottle"
          detail="Status and controls"
          onPress={() => navigation.navigate('Bottle' as never)}
        />
      </Card>

      <Button
        title="Sign out"
        variant="danger"
        onPress={logout}
        style={styles.signOut}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  identity: { alignItems: 'center', marginTop: 12 },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.35)',
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: { fontSize: 34, fontWeight: '800', color: colors.white },
  name: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.white,
    marginTop: 10,
  },
  stats: { flexDirection: 'row', gap: 12 },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 14,
  },
  step: { width: 52 },
  goal: { fontSize: 30, fontWeight: '800', color: colors.textPrimary },
  choices: { flexDirection: 'row', gap: 8 },
  choice: { flex: 1 },
  signOut: { marginTop: 20 },
});

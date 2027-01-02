import React, { useState } from 'react';
import {
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { ForecastCard } from '../components/ForecastCard';
import { Button, Card, Row, Screen, Stat, text } from '../components/ui';
import { WaterOrb } from '../components/WaterOrb';
import { WeekChart } from '../components/WeekChart';
import { useAuth } from '../context/AuthContext';
import { useHydration } from '../context/HydrationContext';
import { colors, gradients } from '../theme/colors';

const QUICK = [
  { ml: 100, label: 'Sip', icon: 'water-outline' },
  { ml: 250, label: 'Glass', icon: 'pint-outline' },
  { ml: 500, label: 'Bottle', icon: 'flask-outline' },
];

export function DashboardScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const {
    intakeMl,
    targetMl,
    history,
    addIntake,
    undoIntake,
    profile,
    busy,
    refreshing,
    stale,
    refresh,
    weather,
    prediction,
    insight,
    bottle,
    streak,
    bestStreak,
  } = useHydration();
  const firstName = (profile?.name || user?.name || '').trim().split(/\s+/)[0];
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  const left = Math.max(0, targetMl - intakeMl);
  const [custom, setCustom] = useState('');
  const customValid = Number(custom) >= 1 && Number(custom) <= 2000;
  const addCustom = async () => {
    Keyboard.dismiss();
    if (await addIntake(Number(custom))) setCustom('');
  };

  return (
    <Screen
      title={firstName ? 'Hi, ' + firstName : 'Today'}
      subtitle={today}
      notice={stale ? 'Offline. Pull down to retry.' : undefined}
      refreshing={refreshing}
      onRefresh={refresh}
      hero={
        <WaterOrb
          progress={intakeMl / targetMl}
          value={intakeMl.toLocaleString() + ' ml'}
          caption={'of ' + targetMl.toLocaleString() + ' ml'}
        />
      }
    >
      <Card>
        <Text style={text.heading}>Add water</Text>

        <View style={styles.quickRow}>
          {QUICK.map(item => (
            <TouchableOpacity
              key={item.ml}
              accessibilityRole="button"
              accessibilityLabel={'Add ' + item.ml + ' millilitres'}
              disabled={busy || stale}
              onPress={() => addIntake(item.ml)}
              style={[styles.quick, (busy || stale) && styles.disabled]}
            >
              <Ionicons name={item.icon} size={24} color={colors.primary} />
              <Text style={styles.quickMl}>+{item.ml} ml</Text>
              <Text style={styles.quickLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.customRow}>
          <TextInput
            accessibilityLabel="Custom amount in millilitres"
            placeholder="Other amount (ml)"
            placeholderTextColor={colors.textMuted}
            keyboardType="number-pad"
            returnKeyType="done"
            maxLength={4}
            value={custom}
            onChangeText={value => setCustom(value.replace(/\D/g, ''))}
            onSubmitEditing={() => customValid && !busy && !stale && addCustom()}
            style={styles.customInput}
          />
          <Button
            title="Add"
            variant={customValid ? 'primary' : 'soft'}
            disabled={busy || stale || !customValid}
            onPress={addCustom}
            style={styles.addButton}
          />
        </View>

        {intakeMl > 0 && (
          <Button
            title="Undo last drink"
            variant="text"
            disabled={busy || stale}
            onPress={undoIntake}
            style={styles.undo}
          />
        )}
      </Card>

      {profile && (
        <ForecastCard
          prediction={prediction}
          insight={insight}
          targetMl={targetMl}
          minutes={profile.plannedActivityMin}
          weather={weather}
          onEdit={() => navigation.navigate('UserProfile' as never)}
        />
      )}

      <View style={styles.stats}>
        <Stat label="Remaining" value={left.toLocaleString()} detail="ml" />
        <Stat label="Streak" value={String(streak)} detail="days" />
        <Stat label="Best" value={String(bestStreak)} detail="days" />
      </View>

      {!profile && (
        <Card>
          <Row
            icon="person-outline"
            title="Set up your profile"
            detail="Get a daily goal that fits you"
            onPress={() => navigation.navigate('UserProfile' as never)}
          />
        </Card>
      )}

      <Card>
        <Text style={text.heading}>This week</Text>
        <WeekChart history={history} todayMl={intakeMl} targetMl={targetMl} />
      </Card>

      {prediction && profile ? null : weather ? (
        <Card style={styles.weather}>
          <View style={styles.weatherRow}>
            <Ionicons
              name="partly-sunny-outline"
              size={40}
              color={colors.white}
            />
            <View style={styles.weatherCopy}>
              <Text style={styles.temperature}>{weather.tempC}°C</Text>
              <Text style={styles.weatherText}>{weather.city}</Text>
            </View>
            <View style={styles.humidity}>
              <Text style={styles.humidityValue}>{weather.humidityPct}%</Text>
              <Text style={styles.weatherText}>Humidity</Text>
            </View>
          </View>
        </Card>
      ) : (
        <Card>
          <Row
            icon="partly-sunny-outline"
            title="Weather unavailable"
            detail="Allow location or add a city in your profile"
            onPress={() => navigation.navigate('UserProfile' as never)}
          />
        </Card>
      )}

      <Card>
        <Row
          icon="water-outline"
          title="Smart bottle"
          detail={
            bottle
              ? (bottle.online ? 'Online' : 'Offline') +
                ' · ' +
                bottle.batteryPct +
                '% battery'
              : 'Not connected'
          }
          onPress={() => navigation.navigate('Bottle' as never)}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  quickRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  quick: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: colors.primarySoft,
  },
  disabled: { opacity: 0.45 },
  quickMl: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: 8,
  },
  quickLabel: { fontSize: 12, color: colors.textSecondary },
  customRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  customInput: {
    flex: 1,
    height: 48,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    fontSize: 16,
    color: colors.textPrimary,
  },
  addButton: { minWidth: 84 },
  undo: { marginTop: 6 },
  stats: { flexDirection: 'row', gap: 12 },
  weather: {
    backgroundColor: colors.primary,
    experimental_backgroundImage: gradients.accent,
  },
  weatherRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  weatherCopy: { flex: 1 },
  temperature: { fontSize: 30, fontWeight: '800', color: colors.white },
  weatherText: { fontSize: 13, color: '#dcefff' },
  humidity: { alignItems: 'flex-end' },
  humidityValue: { fontSize: 22, fontWeight: '800', color: colors.white },
});

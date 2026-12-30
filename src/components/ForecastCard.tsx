import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import type { Dashboard } from '../api/hydrasense';
import { colors } from '../theme/colors';
import { Button, Card, text } from './ui';

export function ForecastCard({
  prediction,
  insight,
  minutes,
  targetMl,
  weather,
  onEdit,
}: {
  prediction: Dashboard['prediction'];
  insight: string | null;
  minutes?: number;
  targetMl: number;
  weather: Dashboard['weather'];
  onEdit: () => void;
}) {
  const header = (
    <View style={styles.header}>
      <Ionicons name="water-outline" size={20} color={colors.primary} />
      <Text
        accessibilityRole="header"
        style={[text.heading, styles.headerText]}
      >
        Today's forecast
      </Text>
    </View>
  );

  if (!prediction) {
    // Nothing for the user to fix (e.g. no approved model on the server).
    if (minutes && weather) {
      return null;
    }
    return (
      <Card>
        {header}
        <Text style={[text.body, styles.gap]}>
          {!minutes
            ? 'Add your planned activity minutes to get a forecast.'
            : 'Allow location to get a forecast.'}
        </Text>
        <Button
          title="Edit details"
          variant="soft"
          onPress={onEdit}
          style={styles.gap}
        />
      </Card>
    );
  }

  const { predictedMl, simulated } = prediction;
  const extra = predictedMl - targetMl;
  const chips = [
    weather && { icon: 'thermometer-outline', label: weather.tempC + '°C' },
    weather && {
      icon: 'rainy-outline',
      label: weather.humidityPct + '% humid',
    },
    minutes ? { icon: 'walk-outline', label: minutes + ' min active' } : null,
  ].filter(chip => !!chip);

  return (
    <Card>
      {header}
      <Text style={styles.value}>About {predictedMl.toLocaleString()} ml</Text>
      <Text style={text.body}>
        {extra > 0
          ? extra.toLocaleString() + ' ml more than your daily goal.'
          : 'Your daily goal covers this.'}
      </Text>
      <View style={styles.chips}>
        {chips.map(chip => (
          <View key={chip.icon} style={styles.chip}>
            <Ionicons name={chip.icon} size={15} color={colors.primary} />
            <Text style={styles.chipText}>{chip.label}</Text>
          </View>
        ))}
      </View>
      {!simulated && insight ? (
        <Text style={styles.note}>{insight}</Text>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerText: { flex: 1 },
  value: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: 8,
  },
  gap: { marginTop: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primarySoft,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  chipText: { fontSize: 13, fontWeight: '600', color: colors.textPrimary },
  note: { fontSize: 12, color: colors.textMuted, marginTop: 10 },
});

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, gradients } from '../theme/colors';

type Day = { date: string; intakeMl: number; targetMl: number };

const pad = (n: number) => String(n).padStart(2, '0');
const key = (d: Date) =>
  d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());

/** Last seven days ending today. Days without records show an empty track. */
export function WeekChart({
  history,
  todayMl,
  targetMl,
}: {
  history: Day[];
  todayMl: number;
  targetMl: number;
}) {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const today = index === 6;
    const record = history.find(day => day.date === key(date));
    const ml = today ? todayMl : record?.intakeMl ?? 0;
    const goal = today ? targetMl : record?.targetMl ?? targetMl;
    return {
      id: key(date),
      label: today ? 'Today' : 'SMTWTFS'[date.getDay()],
      share: Math.min(ml / goal, 1),
      met: ml >= goal,
      ml,
      today,
    };
  });

  return (
    <View style={styles.chart}>
      {days.map(day => (
        <View
          key={day.id}
          accessible
          accessibilityLabel={day.id + ': ' + day.ml + ' ml'}
          style={styles.column}
        >
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                day.met && styles.met,
                { height: `${day.share * 100}%` },
              ]}
            />
          </View>
          <Text style={[styles.label, day.today && styles.today]}>
            {day.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  chart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  column: { alignItems: 'center', gap: 8, width: 38 },
  track: {
    height: 110,
    width: 16,
    borderRadius: 8,
    backgroundColor: colors.primarySoft,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  fill: {
    borderRadius: 8,
    backgroundColor: colors.primary,
    experimental_backgroundImage: gradients.water,
  },
  met: {
    experimental_backgroundImage:
      'linear-gradient(180deg, #3fd19b 0%, #178a66 100%)',
  },
  label: { fontSize: 12, color: colors.textMuted },
  today: { color: colors.primary, fontWeight: '700' },
});

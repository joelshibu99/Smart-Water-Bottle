import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card, Screen, Stat, text } from '../components/ui';
import { WeekChart } from '../components/WeekChart';
import { useHydration } from '../context/HydrationContext';
import { colors } from '../theme/colors';

export function InsightsScreen() {
  const {
    intakeMl,
    targetMl,
    history,
    streak,
    bestStreak,
    refreshing,
    stale,
    refresh,
  } = useHydration();
  const average = history.length
    ? history.reduce((sum, day) => sum + day.intakeMl, 0) / history.length
    : 0;
  const goalDays = history.filter(day => day.intakeMl >= day.targetMl).length;

  return (
    <Screen
      title="Insights"
      subtitle="How your week is going"
      notice={stale ? 'Offline. Pull down to retry.' : undefined}
      refreshing={refreshing}
      onRefresh={refresh}
      hero={
        <View style={styles.hero}>
          <Text style={styles.big}>
            {((history.length ? average : intakeMl) / 1000).toFixed(1)} L
          </Text>
          <Text style={styles.caption}>
            {history.length
              ? 'daily average over ' + history.length + ' days'
              : 'today so far. Averages start after your first full day.'}
          </Text>
        </View>
      }
    >
      <Card>
        <Text style={text.heading}>Last 7 days</Text>
        <WeekChart history={history} todayMl={intakeMl} targetMl={targetMl} />
        <Text style={[text.body, styles.legend]}>
          Green bars reached the goal.
        </Text>
      </Card>
      <View style={styles.row}>
        <Stat label="Current streak" value={String(streak)} detail="days" />
        <Stat label="Best streak" value={String(bestStreak)} detail="days" />
      </View>
      <View style={styles.row}>
        <Stat
          label="Goal reached"
          value={String(goalDays)}
          detail={
            history.length ? 'of ' + history.length + ' past days' : 'days'
          }
        />
        <Stat
          label="Today"
          value={Math.round((intakeMl / targetMl) * 100) + '%'}
          detail="of your goal"
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { marginTop: 18 },
  big: { fontSize: 52, fontWeight: '800', color: colors.white },
  caption: { fontSize: 14, color: colors.onNavy },
  legend: { marginTop: 12 },
  row: { flexDirection: 'row', gap: 12 },
});

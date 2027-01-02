import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Button, Card, Field, Progress, Screen, text } from '../components/ui';
import { useHydration } from '../context/HydrationContext';
import { useBottlePairing } from '../context/useBottlePairing';
import { colors, gradients, shadow } from '../theme/colors';

function Action({
  icon,
  title,
  detail,
  onPress,
  disabled,
  active,
}: {
  icon: string;
  title: string;
  detail: string;
  onPress: () => void;
  disabled?: boolean;
  active?: boolean;
}) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.action, active && styles.actionActive]}
    >
      <View style={styles.actionIcon}>
        <Ionicons name={icon} size={28} color={colors.white} />
      </View>
      <Text style={styles.actionTitle}>{title}</Text>
      <Text style={styles.actionDetail}>{detail}</Text>
    </TouchableOpacity>
  );
}

export function BottleScreen() {
  const {
    bottle,
    command,
    stale,
    busy,
    refreshing,
    refresh,
    intakeMl,
    targetMl,
  } = useHydration();
  const { paired, working, load, pair, unpair } = useBottlePairing(refresh);
  const [hardwareId, setHardwareId] = useState('');
  const [key, setKey] = useState('');

  const level = Math.min(intakeMl / targetMl, 1);
  const linked = !!paired || !!bottle;
  const online = bottle?.online ?? paired?.online ?? false;
  const battery = bottle?.batteryPct ?? paired?.batteryPercent ?? null;
  const firmware = bottle?.firmware ?? paired?.firmwareVersion ?? null;
  const cleaning = bottle?.uvActive ?? false;
  // Start was sent and the bottle has not reported UV-C on yet.
  const [starting, setStarting] = useState(false);
  const running = cleaning || starting;
  useEffect(() => {
    if (!starting) return;
    if (cleaning) {
      setStarting(false);
      return;
    }
    const timer = setTimeout(() => {
      setStarting(false);
      Alert.alert('Cleaning did not start', 'Check the bottle and try again.');
    }, 15000);
    return () => clearTimeout(timer);
  }, [starting, cleaning]);
  const stop = () => {
    setStarting(false);
    command('uv_stop');
  };

  // Buttons stay tappable so they can say why they cannot run yet.
  const ready = () => {
    if (!linked) Alert.alert('Pair your bottle first');
    else if (stale) Alert.alert('You are offline', 'Pull down to retry.');
    else if (!online)
      Alert.alert(
        'Bottle is offline',
        'Switch it on and keep it connected to the internet.',
      );
    else return true;
    return false;
  };
  const toggleUv = () => {
    if (running) {
      stop();
      return;
    }
    if (!ready()) return;
    Alert.alert(
      'UV-C safety check',
      'UV-C light can harm eyes and skin. Start only with the bottle closed.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Start cleaning',
          onPress: () => command('uv_start').then(setStarting),
        },
      ],
    );
  };
  const find = () => {
    if (!ready()) return;
    command('find').then(ok => {
      if (ok) Alert.alert('Request sent', 'Your bottle will flash and beep.');
    });
  };
  const submit = async () => {
    if (!hardwareId.trim() || !key.trim())
      return Alert.alert('Enter the bottle ID and pairing key');
    if (await pair(hardwareId.trim(), key.trim())) {
      setHardwareId('');
      setKey('');
    }
  };
  const confirmUnpair = () =>
    Alert.alert('Unpair bottle?', 'You can pair it again later.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Unpair',
        style: 'destructive',
        onPress: () => paired && unpair(paired.id),
      },
    ]);

  return (
    <Screen
      title="Bottle"
      subtitle={
        !linked ? 'Not paired yet' : online ? 'Connected' : 'Paired, offline'
      }
      notice={stale ? 'Offline. Pull down to retry.' : undefined}
      refreshing={refreshing}
      onRefresh={() => {
        refresh();
        load();
      }}
      hero={
        <View style={styles.art}>
          <View
            style={styles.center}
            importantForAccessibility="no-hide-descendants"
          >
            <View style={styles.cap} />
            <View style={styles.neck} />
            <View style={styles.body}>
              {/* Level shows today's goal progress, not a sensor reading. */}
              <View style={[styles.water, { height: `${level * 100}%` }]} />
            </View>
          </View>
          <Text style={styles.artCaption}>
            Today's goal: {Math.round(level * 100)}%
          </Text>
        </View>
      }
    >
      <View style={styles.actions}>
        <Action
          icon="sunny-outline"
          title={running ? 'Stop cleaning' : 'UV-C clean'}
          detail={cleaning ? 'Working' : starting ? 'Starting…' : 'Tap to start'}
          active={running}
          // Stop must stay available even if the last report is stale.
          disabled={busy}
          onPress={toggleUv}
        />
        <Action
          icon="locate-outline"
          title="Find bottle"
          detail="Flash and beep"
          disabled={busy}
          onPress={find}
        />
      </View>

      {running ? (
        <Card>
          <Text style={text.heading} accessibilityLiveRegion="polite">
            {cleaning ? 'UV-C is working' : 'Starting UV-C…'}
          </Text>
          <Text style={[text.body, styles.gap]}>
            Keep the bottle closed while it cleans.
          </Text>
          <Button title="Stop cleaning" loading={busy} onPress={stop} />
        </Card>
      ) : null}

      {linked ? (
        <Card>
          <View style={styles.line}>
            <Text style={text.heading}>{paired?.name ?? 'Your bottle'}</Text>
            <Text style={[styles.badge, online && styles.badgeOn]}>
              {online ? 'Online' : 'Offline'}
            </Text>
          </View>
          <View style={styles.line}>
            <Text style={text.body}>Battery</Text>
            <Text style={text.heading}>
              {battery === null ? 'Not reported yet' : battery + '%'}
            </Text>
          </View>
          <Progress value={(battery ?? 0) / 100} />
          <View style={styles.line}>
            <Text style={text.body}>Firmware</Text>
            <Text style={text.body}>{firmware ?? '—'}</Text>
          </View>
          {paired && (
            <>
              <View style={styles.line}>
                <Text style={text.body}>Bottle ID</Text>
                <Text style={text.body}>{paired.hardwareId}</Text>
              </View>
              <Button
                title="Unpair bottle"
                variant="text"
                loading={working}
                onPress={confirmUnpair}
              />
            </>
          )}
        </Card>
      ) : (
        <Card>
          <Text style={text.heading}>Pair your bottle</Text>
          <Text style={[text.body, styles.gap]}>
            Enter the ID and pairing key that came with your HydraSense bottle.
          </Text>
          <Field
            label="Bottle ID"
            value={hardwareId}
            onChangeText={setHardwareId}
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={120}
          />
          <Field
            label="Pairing key"
            value={key}
            onChangeText={setKey}
            autoCapitalize="none"
            autoCorrect={false}
            secureTextEntry
          />
          <Button title="Pair bottle" loading={working} onPress={submit} />
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  art: { marginTop: 8 },
  center: { alignItems: 'center' },
  cap: {
    width: 36,
    height: 18,
    borderRadius: 7,
    backgroundColor: colors.aqua,
  },
  neck: {
    width: 26,
    height: 10,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  body: {
    width: 84,
    height: 140,
    borderRadius: 28,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.45)',
    backgroundColor: 'rgba(255,255,255,0.10)',
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  water: {
    experimental_backgroundImage: gradients.water,
    backgroundColor: colors.aqua,
  },
  artCaption: {
    textAlign: 'center',
    color: colors.onNavy,
    marginTop: 8,
    fontSize: 13,
  },
  actions: { flexDirection: 'row', gap: 12 },
  action: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 18,
    borderRadius: 22,
    backgroundColor: colors.surface,
    boxShadow: shadow,
  },
  actionActive: { backgroundColor: colors.primarySoft },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    experimental_backgroundImage: gradients.accent,
    marginBottom: 10,
  },
  actionTitle: { fontSize: 16, fontWeight: '800', color: colors.textPrimary },
  actionDetail: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  line: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 8,
  },
  badge: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    backgroundColor: colors.background,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
    overflow: 'hidden',
  },
  badgeOn: { color: colors.white, backgroundColor: colors.success },
  gap: { marginTop: 4, marginBottom: 14 },
});

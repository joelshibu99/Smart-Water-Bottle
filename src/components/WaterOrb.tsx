import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { colors, gradients } from '../theme/colors';

const SIZE = 216;
const WAVE = SIZE * 1.8;

/** Glass orb whose water level follows progress; the surface is a turning blob. */
export function WaterOrb({
  progress,
  value,
  caption,
}: {
  progress: number;
  value: string;
  caption: string;
}) {
  const spin = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 9000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [spin]);

  const level = Math.min(Math.max(progress, 0), 1);
  const percent = Math.round(level * 100);
  // Keep a sliver of water visible at zero.
  const top = SIZE * (1 - Math.max(level, 0.06));
  const rotate = (turns: string) =>
    spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', turns] });

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      style={styles.ring}
    >
      <View style={styles.glass}>
        <View style={[styles.water, { top: top + 10 }]} />
        <Animated.View
          style={[
            styles.wave,
            styles.back,
            { top: top - 4, transform: [{ rotate: rotate('-360deg') }] },
          ]}
        />
        <Animated.View
          style={[
            styles.wave,
            { top, transform: [{ rotate: rotate('360deg') }] },
          ]}
        />
        <View style={styles.label}>
          <Text style={styles.percent}>{percent}%</Text>
          <Text style={styles.value}>{value}</Text>
          <Text style={styles.caption}>{caption}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: {
    alignSelf: 'center',
    marginTop: 20,
    padding: 8,
    borderRadius: SIZE,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  glass: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  water: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    experimental_backgroundImage: gradients.water,
    backgroundColor: colors.primary,
  },
  wave: {
    position: 'absolute',
    left: (SIZE - WAVE) / 2,
    width: WAVE,
    height: WAVE,
    borderRadius: WAVE * 0.44,
    backgroundColor: 'rgba(39,196,217,0.75)',
  },
  back: { backgroundColor: 'rgba(160,232,245,0.35)' },
  label: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  percent: {
    fontSize: 54,
    fontWeight: '800',
    color: colors.white,
    textShadowColor: 'rgba(3,25,55,0.45)',
    textShadowRadius: 8,
  },
  value: { fontSize: 18, fontWeight: '700', color: colors.white },
  caption: { fontSize: 13, color: colors.white, marginTop: 2 },
});

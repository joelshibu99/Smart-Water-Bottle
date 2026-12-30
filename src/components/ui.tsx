import React from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { colors, gradients, shadow } from '../theme/colors';

export function Screen({
  title,
  subtitle,
  notice,
  refreshing,
  onRefresh,
  hero,
  children,
}: {
  title?: string;
  hero?: React.ReactNode;
  subtitle?: string;
  notice?: string;
  refreshing?: boolean;
  onRefresh?: () => void;
  children: React.ReactNode;
}) {
  return (
    <SafeAreaView style={styles.page} edges={['top']}>
      <KeyboardAvoidingView style={styles.fill} behavior="padding">
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.grow}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={
            onRefresh ? (
              <RefreshControl
                refreshing={!!refreshing}
                onRefresh={onRefresh}
                colors={[colors.primary]}
              />
            ) : undefined
          }
        >
          <View style={styles.hero}>
            {title ? (
              <Text accessibilityRole="header" style={styles.title}>
                {title}
              </Text>
            ) : null}
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
            {hero}
          </View>
          <View style={styles.content}>
            {notice ? (
              <Text accessibilityLiveRegion="polite" style={styles.notice}>
                {notice}
              </Text>
            ) : null}
            {children}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Button({
  title,
  onPress,
  disabled,
  loading,
  variant = 'primary',
  style,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'soft' | 'text' | 'danger';
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled, busy: !!loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={[
        styles.button,
        styles[variant],
        variant === 'primary' && styles.gradient,
        (disabled || loading) && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' ? colors.white : colors.primary}
        />
      ) : (
        <Text style={[styles.buttonText, styles[`${variant}Text`]]}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

export function Field({
  label,
  suffix,
  trailing,
  ...input
}: TextInputProps & {
  label: string;
  suffix?: string;
  trailing?: React.ReactNode;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputRow}>
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={colors.textMuted}
          {...input}
          style={styles.input}
        />
        {suffix ? <Text style={styles.suffix}>{suffix}</Text> : null}
        {trailing}
      </View>
    </View>
  );
}

export function Row({
  icon,
  title,
  detail,
  onPress,
  right,
}: {
  icon: string;
  title: string;
  detail?: string;
  onPress?: () => void;
  right?: React.ReactNode;
}) {
  return (
    <TouchableOpacity
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={styles.row}
    >
      <View style={styles.icon}>
        <Ionicons name={icon} size={20} color={colors.primary} />
      </View>
      <View style={styles.rowCopy}>
        <Text style={styles.rowTitle}>{title}</Text>
        {detail ? <Text style={styles.detail}>{detail}</Text> : null}
      </View>
      {right ??
        (onPress ? (
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        ) : null)}
    </TouchableOpacity>
  );
}

export function Stat({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail?: string;
}) {
  return (
    <Card style={styles.stat}>
      <Text style={styles.detail}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
      {detail ? <Text style={styles.detail}>{detail}</Text> : null}
    </Card>
  );
}

export function Progress({ value }: { value: number }) {
  const percent = Math.round(Math.min(Math.max(value, 0), 1) * 100);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      style={styles.track}
    >
      <View style={[styles.fillBar, { width: `${percent}%` }]} />
    </View>
  );
}

export const text = StyleSheet.create({
  section: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 8,
    marginBottom: 10,
  },
  heading: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  body: { fontSize: 14, lineHeight: 20, color: colors.textSecondary },
});

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.navy },
  fill: { flex: 1 },
  scroll: { backgroundColor: colors.background },
  grow: { flexGrow: 1 },
  hero: {
    experimental_backgroundImage: gradients.hero,
    backgroundColor: colors.navy,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 56,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  content: { paddingHorizontal: 20, paddingBottom: 120, marginTop: -40 },
  title: { fontSize: 28, fontWeight: '800', color: colors.white },
  subtitle: { fontSize: 14, color: colors.onNavy, marginTop: 4 },
  notice: {
    fontSize: 14,
    color: colors.warning,
    backgroundColor: '#fdf3e3',
    borderRadius: 14,
    padding: 12,
    marginTop: 12,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 22,
    padding: 18,
    marginTop: 14,
    boxShadow: shadow,
  },
  gradient: { experimental_backgroundImage: gradients.accent },
  button: {
    minHeight: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  primary: { backgroundColor: colors.primary },
  soft: { backgroundColor: colors.primarySoft },
  text: { backgroundColor: 'transparent' },
  danger: { backgroundColor: colors.surface },
  disabled: { opacity: 0.45 },
  buttonText: { fontSize: 16, fontWeight: '700' },
  primaryText: { color: colors.white },
  softText: { color: colors.primary },
  textText: { color: colors.primary },
  dangerText: { color: colors.error },
  field: { marginBottom: 14 },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 6,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: colors.surface,
  },
  input: { flex: 1, fontSize: 16, color: colors.textPrimary },
  suffix: { fontSize: 14, color: colors.textMuted },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 56, gap: 12 },
  rowCopy: { flex: 1 },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: { fontSize: 16, fontWeight: '600', color: colors.textPrimary },
  detail: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  stat: { flex: 1 },
  statValue: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: 4,
  },
  track: {
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.border,
    overflow: 'hidden',
  },
  fillBar: { height: '100%', backgroundColor: colors.primary },
});

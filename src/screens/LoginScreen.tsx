import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Button, Card, Field, Screen } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/colors';

export function LoginScreen() {
  const { login, register } = useAuth();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const title = creating ? 'Create account' : 'Sign in';

  const submit = async () => {
    const trimmed = email.trim();
    if (creating && !name.trim()) return Alert.alert('Enter your name');
    if (!/^\S+@\S+\.\S+$/.test(trimmed))
      return Alert.alert('Enter a valid email');
    if (password.length < 8)
      return Alert.alert('Password needs at least 8 characters');
    setLoading(true);
    try {
      await (creating
        ? register(name.trim(), trimmed, password)
        : login(trimmed, password));
    } catch (error) {
      Alert.alert(
        title + ' failed',
        error instanceof Error ? error.message : 'Try again.',
      );
      setLoading(false);
    }
  };

  return (
    <Screen
      hero={
        <View style={styles.brand}>
          <View style={styles.mark}>
            <Ionicons name="water" size={40} color={colors.primary} />
          </View>
          <Text accessibilityRole="header" style={styles.name}>
            HydraSense
          </Text>
          <Text style={styles.tagline}>Track your water, every day.</Text>
        </View>
      }
    >
      <Card>
        <Text style={styles.heading}>
          {creating ? 'Create your account' : 'Welcome back'}
        </Text>
        {creating && (
          <Field
            label="Name"
            value={name}
            onChangeText={setName}
            autoComplete="name"
            maxLength={60}
            editable={!loading}
          />
        )}
        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          placeholder="you@example.com"
          keyboardType="email-address"
          editable={!loading}
        />
        <Field
          label="Password"
          value={password}
          onChangeText={setPassword}
          autoCapitalize="none"
          secureTextEntry={!showPassword}
          placeholder={creating ? 'At least 8 characters' : 'Your password'}
          returnKeyType="go"
          onSubmitEditing={submit}
          editable={!loading}
          trailing={
            <TouchableOpacity
              accessibilityLabel={
                showPassword ? 'Hide password' : 'Show password'
              }
              hitSlop={12}
              onPress={() => setShowPassword(value => !value)}
            >
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={22}
                color={colors.textMuted}
              />
            </TouchableOpacity>
          }
        />
        <Button title={title} loading={loading} onPress={submit} />
      </Card>
      <Button
        variant="text"
        title={
          creating ? 'I already have an account' : 'New here? Create an account'
        }
        disabled={loading}
        onPress={() => setCreating(value => !value)}
        style={styles.switch}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: { alignItems: 'center', paddingVertical: 40 },
  mark: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    boxShadow: '0px 0px 0px 10px rgba(255,255,255,0.14)',
  },
  name: { fontSize: 32, fontWeight: '800', color: colors.white },
  tagline: { fontSize: 15, color: colors.onNavy, marginTop: 6 },
  heading: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 16,
  },
  switch: { marginTop: 12 },
});

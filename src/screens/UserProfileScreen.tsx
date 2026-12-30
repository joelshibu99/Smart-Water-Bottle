import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Button, Card, Field, Screen, text } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import {
  estimateDailyTargetMl,
  type ActivityLevel,
  type HydrationProfile,
  useHydration,
} from '../context/HydrationContext';

const activities: Array<{
  value: ActivityLevel;
  title: string;
  subtitle: string;
}> = [
  { value: 'low', title: 'Low', subtitle: 'Mostly sitting' },
  { value: 'moderate', title: 'Moderate', subtitle: 'Some daily movement' },
  { value: 'high', title: 'High', subtitle: 'Active most days' },
];

export function UserProfileScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { profile, updateSettings, busy, stale, targetMl } = useHydration();
  const [name, setName] = useState(profile?.name ?? user?.name ?? '');
  const [age, setAge] = useState(profile?.age.toString() ?? '');
  const [height, setHeight] = useState(profile?.heightCm.toString() ?? '');
  const [weight, setWeight] = useState(profile?.weightKg.toString() ?? '');
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(
    profile?.activityLevel ?? 'moderate',
  );

  const [city, setCity] = useState(profile?.weatherCity ?? '');
  const [minutes, setMinutes] = useState(
    profile?.plannedActivityMin?.toString() ?? '',
  );

  const numericAge = Number(age);
  const numericHeight = Number(height);
  const numericWeight = Number(weight);
  const complete =
    Boolean(name.trim() && age.trim() && height.trim() && weight.trim()) &&
    Number.isFinite(numericAge) &&
    Number.isFinite(numericHeight) &&
    Number.isFinite(numericWeight);
  const estimate = complete
    ? estimateDailyTargetMl({
        name: name.trim(),
        age: numericAge,
        heightCm: numericHeight,
        weightKg: numericWeight,
        activityLevel,
      })
    : null;

  const save = async () => {
    const nextProfile: HydrationProfile = {
      name: name.trim(),
      age: numericAge,
      heightCm: numericHeight,
      weightKg: numericWeight,
      activityLevel,
      weatherCity: city.trim(),
      plannedActivityMin: minutes.trim() ? Number(minutes) : undefined,
    };
    if (
      !nextProfile.name ||
      !Number.isInteger(nextProfile.age) ||
      nextProfile.age < 13 ||
      nextProfile.age > 100
    ) {
      Alert.alert(
        'Check your details',
        'Enter a name and an age between 13 and 100.',
      );
      return;
    }
    if (
      !complete ||
      nextProfile.heightCm < 100 ||
      nextProfile.heightCm > 230 ||
      nextProfile.weightKg < 30 ||
      nextProfile.weightKg > 300
    ) {
      Alert.alert(
        'Check your details',
        'Enter a height from 100 to 230 cm and a weight from 30 to 300 kg.',
      );
      return;
    }

    if (
      minutes.trim() &&
      (!/^\d+$/.test(minutes.trim()) || Number(minutes) > 1440)
    ) {
      Alert.alert('Check your plan', 'Enter 0 to 1440 whole minutes.');
      return;
    }
    const keepGoal =
      profile &&
      profile.weightKg === numericWeight &&
      profile.activityLevel === activityLevel;
    const saved = await updateSettings({
      profile: nextProfile,
      targetMl: keepGoal ? targetMl : estimateDailyTargetMl(nextProfile),
    });
    if (saved) navigation.goBack();
  };

  return (
    <Screen
      title="Your profile"
      subtitle="Used to set your daily goal"
      notice={stale ? 'Offline. Saving is paused.' : undefined}
    >
      <Card>
        <Field
          label="Name"
          value={name}
          onChangeText={setName}
          maxLength={60}
          autoCapitalize="words"
        />
        <Field
          label="Age"
          value={age}
          onChangeText={setAge}
          suffix="years"
          maxLength={3}
          keyboardType="number-pad"
        />
        <Field
          label="Height"
          value={height}
          onChangeText={setHeight}
          suffix="cm"
          maxLength={5}
          keyboardType="decimal-pad"
        />
        <Field
          label="Weight"
          value={weight}
          onChangeText={setWeight}
          suffix="kg"
          maxLength={5}
          keyboardType="decimal-pad"
        />
      </Card>

      <Text style={[text.section, styles.section]}>Activity level</Text>
      <View style={styles.levels}>
        {activities.map(option => (
          <Button
            key={option.value}
            title={option.title}
            variant={activityLevel === option.value ? 'primary' : 'soft'}
            style={styles.level}
            onPress={() => setActivityLevel(option.value)}
          />
        ))}
      </View>
      <Text style={[text.body, styles.section]}>
        {activities.find(option => option.value === activityLevel)?.subtitle}
      </Text>

      <Card>
        <Field
          label="City (optional)"
          value={city}
          onChangeText={setCity}
          placeholder="City, state, country"
          maxLength={60}
        />
        <Field
          label="Planned activity (optional)"
          value={minutes}
          onChangeText={setMinutes}
          suffix="min a day"
          maxLength={4}
          keyboardType="number-pad"
        />
        <Text style={text.body}>
          Weather uses your approximate location when allowed, otherwise this
          city.
        </Text>
      </Card>

      {estimate ? (
        <Text style={[text.heading, styles.estimate]}>
          Suggested goal: {estimate.toLocaleString()} ml a day
        </Text>
      ) : null}
      <Button
        title="Save"
        loading={busy}
        disabled={stale}
        onPress={save}
        style={styles.section}
      />
      <Button
        title="Cancel"
        variant="text"
        onPress={() => navigation.goBack()}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 12 },
  levels: { flexDirection: 'row', gap: 8 },
  level: { flex: 1, paddingHorizontal: 4 },
  estimate: { textAlign: 'center', marginTop: 20 },
});

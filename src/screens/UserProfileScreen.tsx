import React, {useEffect, useState} from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useAuth} from '../context/AuthContext';
import {
  estimateDailyTargetMl,
  type ActivityLevel,
  type HydrationProfile,
  useHydration,
} from '../context/HydrationContext';

const ink = '#182a3a';
const muted = '#748397';
const activities: Array<{value: ActivityLevel; title: string; subtitle: string}> = [
  {value: 'low', title: 'Low', subtitle: 'Mostly sitting'},
  {value: 'moderate', title: 'Moderate', subtitle: 'Some daily movement'},
  {value: 'high', title: 'High', subtitle: 'Active most days'},
];

export function UserProfileScreen() {
  const navigation = useNavigation();
  const {user} = useAuth();
  const {profile, profileLoaded, saveProfile} = useHydration();
  const [name, setName] = useState(profile?.name ?? user?.name ?? '');
  const [age, setAge] = useState(profile?.age.toString() ?? '');
  const [height, setHeight] = useState(profile?.heightCm.toString() ?? '');
  const [weight, setWeight] = useState(profile?.weightKg.toString() ?? '');
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(profile?.activityLevel ?? 'moderate');

  useEffect(() => {
    if (!profileLoaded || !profile) {
      return;
    }
    setName(profile.name);
    setAge(profile.age.toString());
    setHeight(profile.heightCm.toString());
    setWeight(profile.weightKg.toString());
    setActivityLevel(profile.activityLevel);
  }, [profile, profileLoaded]);

  const numericAge = Number(age);
  const numericHeight = Number(height);
  const numericWeight = Number(weight);
  const complete = Boolean(name.trim() && age.trim() && height.trim() && weight.trim()) &&
    Number.isFinite(numericAge) && Number.isFinite(numericHeight) && Number.isFinite(numericWeight);
  const estimate = complete
    ? estimateDailyTargetMl({name: name.trim(), age: numericAge, heightCm: numericHeight, weightKg: numericWeight, activityLevel})
    : null;

  const save = () => {
    const nextProfile: HydrationProfile = {
      name: name.trim(),
      age: numericAge,
      heightCm: numericHeight,
      weightKg: numericWeight,
      activityLevel,
    };
    if (!nextProfile.name || !Number.isInteger(nextProfile.age) || nextProfile.age < 13 || nextProfile.age > 100) {
      Alert.alert('Check your details', 'Enter a name and an age between 13 and 100.');
      return;
    }
    if (nextProfile.heightCm < 100 || nextProfile.heightCm > 230 || nextProfile.weightKg < 30 || nextProfile.weightKg > 300) {
      Alert.alert('Check your details', 'Enter a height from 100 to 230 cm and a weight from 30 to 300 kg.');
      return;
    }

    saveProfile(nextProfile);
    navigation.goBack();
  };

  if (!profileLoaded) {
    return <SafeAreaView style={styles.page} edges={['top']}><StatusBar barStyle="dark-content" backgroundColor="#f5f8fc" /></SafeAreaView>;
  }

  return (
    <SafeAreaView style={styles.page} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="#f5f8fc" />
      <KeyboardAvoidingView style={styles.keyboard} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} accessibilityLabel="Go back">
            <Ionicons name="arrow-back" size={20} color={ink} />
          </TouchableOpacity>
          <Text style={styles.kicker}>YOUR HYDRASENSE PROFILE</Text>
          <Text style={styles.title}>A goal that fits you.</Text>
          <Text style={styles.intro}>Add a few details to personalize your hydration starting point.</Text>

          <View style={styles.formCard}>
            <Field label="Name" value={name} onChangeText={setName} placeholder="Your name" keyboardType="default" />
            <View style={styles.fieldRow}>
              <Field label="Age" value={age} onChangeText={setAge} placeholder="25" suffix="years" keyboardType="number-pad" />
              <Field label="Height" value={height} onChangeText={setHeight} placeholder="170" suffix="cm" keyboardType="decimal-pad" />
            </View>
            <Field label="Weight" value={weight} onChangeText={setWeight} placeholder="65" suffix="kg" keyboardType="decimal-pad" />
          </View>

          <Text style={styles.sectionTitle}>DAILY ACTIVITY</Text>
          <View style={styles.activityList}>
            {activities.map(option => {
              const selected = activityLevel === option.value;
              return (
                <TouchableOpacity key={option.value} style={[styles.activityOption, selected && styles.activitySelected]} onPress={() => setActivityLevel(option.value)} accessibilityRole="radio" accessibilityState={{selected}}>
                  <View style={styles.activityCopy}><Text style={[styles.activityTitle, selected && styles.activityTitleSelected]}>{option.title}</Text><Text style={[styles.activitySubtitle, selected && styles.activitySubtitleSelected]}>{option.subtitle}</Text></View>
                  <Ionicons name={selected ? 'checkmark-circle' : 'ellipse-outline'} size={20} color={selected ? '#3c83cf' : '#b6c1cc'} />
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.estimateCard}>
            <View style={styles.estimateIcon}><Ionicons name="water-outline" size={19} color="#3c83cf" /></View>
            <View style={styles.estimateCopy}>
              <Text style={styles.estimateLabel}>SUGGESTED STARTING GOAL</Text>
              <Text style={styles.estimateValue}>{estimate ? `${(estimate / 1000).toFixed(1)} L` : '—'}<Text style={styles.estimatePerDay}>{estimate ? ' / day' : ''}</Text></Text>
            </View>
          </View>
          <Text style={styles.disclaimer}>Estimate is based on weight and activity. Change your goal anytime in Settings.</Text>
          <TouchableOpacity style={styles.saveButton} onPress={save}>
            <Text style={styles.saveText}>Save profile and goal</Text><Ionicons name="arrow-forward" size={17} color="#fff" />
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Field({label, value, onChangeText, placeholder, suffix, keyboardType}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  suffix?: string;
  keyboardType: 'default' | 'number-pad' | 'decimal-pad';
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.inputRow}>
        <TextInput style={styles.input} value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="#a5b1bd" keyboardType={keyboardType} maxLength={label === 'Name' ? 60 : label === 'Age' ? 3 : 5} autoCapitalize={label === 'Name' ? 'words' : 'none'} />
        {suffix ? <Text style={styles.suffix}>{suffix}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {flex: 1, backgroundColor: '#f5f8fc'},
  keyboard: {flex: 1},
  content: {paddingHorizontal: 20, paddingTop: 10, paddingBottom: 34},
  backButton: {width: 38, height: 38, borderRadius: 13, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e6edf4', alignItems: 'center', justifyContent: 'center', marginBottom: 17},
  kicker: {fontSize: 9, letterSpacing: 1.1, color: '#748397', fontWeight: '800'},
  title: {fontSize: 26, lineHeight: 32, fontWeight: '800', letterSpacing: -0.6, color: ink, marginTop: 5},
  intro: {fontSize: 11, color: muted, lineHeight: 17, marginTop: 5, marginBottom: 17},
  formCard: {backgroundColor: '#fff', borderRadius: 19, borderWidth: 1, borderColor: '#eaf0f6', padding: 14, marginBottom: 17},
  field: {flex: 1, marginBottom: 11},
  fieldRow: {flexDirection: 'row', gap: 12},
  fieldLabel: {fontSize: 10, color: '#53677a', fontWeight: '700', marginBottom: 6},
  inputRow: {height: 43, borderRadius: 12, borderWidth: 1, borderColor: '#e3ebf2', backgroundColor: '#fbfdff', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 11},
  input: {flex: 1, color: ink, fontSize: 13, paddingVertical: 0},
  suffix: {fontSize: 10, color: muted, fontWeight: '700', marginLeft: 8},
  sectionTitle: {fontSize: 9, color: muted, letterSpacing: 0.9, fontWeight: '800', marginLeft: 2, marginBottom: 9},
  activityList: {gap: 7, marginBottom: 14},
  activityOption: {minHeight: 51, paddingHorizontal: 12, borderRadius: 14, backgroundColor: '#fff', borderWidth: 1, borderColor: '#eaf0f6', flexDirection: 'row', alignItems: 'center'},
  activitySelected: {backgroundColor: '#edf5fd', borderColor: '#b5d5f2'},
  activityCopy: {flex: 1},
  activityTitle: {fontSize: 11, color: ink, fontWeight: '800'},
  activityTitleSelected: {color: '#286ba9'},
  activitySubtitle: {fontSize: 9, color: muted, marginTop: 3},
  activitySubtitleSelected: {color: '#567b99'},
  estimateCard: {flexDirection: 'row', alignItems: 'center', backgroundColor: '#e8f2ff', borderRadius: 16, padding: 13, marginBottom: 10},
  estimateIcon: {width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#d5e9fb', marginRight: 10},
  estimateCopy: {flex: 1},
  estimateLabel: {fontSize: 8, letterSpacing: 0.7, color: '#54708a', fontWeight: '800'},
  estimateValue: {fontSize: 19, color: ink, fontWeight: '800', marginTop: 3},
  estimatePerDay: {fontSize: 10, color: muted, fontWeight: '600'},
  disclaimer: {fontSize: 9, color: '#7d8b99', lineHeight: 14, marginBottom: 17},
  saveButton: {minHeight: 48, backgroundColor: '#1d3449', borderRadius: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8},
  saveText: {fontSize: 12, color: '#fff', fontWeight: '800'},
});

import React from 'react';
import {Alert, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useAuth} from '../context/AuthContext';
import {useHydration} from '../context/HydrationContext';

const palette = {ink: '#182a3a', muted: '#748397', blue: '#3c83cf', pale: '#e8f2ff', canvas: '#f5f8fc', line: '#e6edf4', white: '#ffffff', mint: '#dff5ef'};

function SectionTitle({title, action, onPress}: {title: string; action?: string; onPress?: () => void}) {
  return <View style={styles.sectionHeading}><Text style={styles.sectionTitle}>{title}</Text>{action ? <TouchableOpacity onPress={onPress}><Text style={styles.link}>{action}</Text></TouchableOpacity> : null}</View>;
}

export function DashboardScreen() {
  const navigation = useNavigation();
  const {user} = useAuth();
  const {intakeMl: intake, targetMl: target, addIntake, profile} = useHydration();
  const progress = Math.min(intake / target, 1);
  const firstName = profile?.name.trim().split(/\s+/)[0] || user?.name?.trim().split(/\s+/)[0] || 'there';
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).toUpperCase();

  return (
    <SafeAreaView style={styles.page} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={palette.canvas} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View><Text style={styles.eyebrow}>{today}</Text><Text style={styles.greeting}>Hi, {firstName}</Text></View>
          <TouchableOpacity style={styles.avatar} onPress={() => navigation.navigate('You' as never)} accessibilityLabel="Open profile"><Ionicons name="person-outline" size={21} color={palette.ink} /></TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.devicePill} onPress={() => navigation.navigate('Bottle' as never)} activeOpacity={0.8}>
          <View style={styles.liveDot} /><Text style={styles.deviceText}>HYDRASENSE BOTTLE</Text><Text style={styles.connected}>Preview mode</Text><Ionicons name="chevron-forward" size={14} color={palette.muted} />
        </TouchableOpacity>

        <View style={styles.heroCard}>
          <View style={styles.heroTop}><View><Text style={styles.cardEyebrow}>TODAY'S WATER</Text><Text style={styles.heroAmount}>{(intake / 1000).toFixed(2)}<Text style={styles.heroUnit}> L</Text></Text></View><View style={styles.goalBadge}><Ionicons name="flag-outline" size={14} color={palette.blue} /><Text style={styles.goalBadgeText}> {target / 1000} L goal</Text></View></View>
          <View style={styles.progressTrack}><View style={[styles.progressFill, {width: `${progress * 100}%`}]} /></View>
          <View style={styles.progressLabels}><Text style={styles.progressCaption}>{Math.round(progress * 100)}% completed</Text><Text style={styles.progressCaption}>{Math.max(0, target - intake)} ml to go</Text></View>
          <View style={styles.heroBottom}>
            <View style={styles.streak}><Text style={styles.streakIcon}>✦</Text><Text style={styles.streakText}> 6 day streak</Text></View>
            <TouchableOpacity style={styles.addButton} onPress={() => addIntake(250)} activeOpacity={0.85}><Ionicons name="add" size={20} color={palette.white} /><Text style={styles.addText}>250 ml</Text></TouchableOpacity>
          </View>
        </View>

        <View style={styles.suggestionCard}><View style={styles.aiIcon}><Ionicons name="sparkles" size={17} color="#2d6f73" /></View><View style={styles.suggestionCopy}><Text style={styles.suggestionTitle}>A little sip now</Text><Text style={styles.suggestionBody}>At your current pace, you’re on track to reach 2.1 L today. Have 200 ml in the next 30 minutes.</Text></View><Ionicons name="chevron-forward" size={17} color="#688184" /></View>

        <SectionTitle title="Bottle conditions" action="Details" onPress={() => navigation.navigate('Bottle' as never)} />
        <View style={styles.metricRow}>
          <View style={styles.metricCard}><View style={[styles.metricIcon, {backgroundColor: '#e9f4ff'}]}><Ionicons name="thermometer-outline" size={18} color={palette.blue} /></View><Text style={styles.metricLabel}>Temperature</Text><Text style={styles.metricValue}>24.6<Text style={styles.metricUnit}>°C</Text></Text><Text style={styles.metricFoot}>Inside bottle</Text></View>
          <View style={styles.metricCard}><View style={[styles.metricIcon, {backgroundColor: '#e7f6f1'}]}><Ionicons name="water-outline" size={18} color="#398d76" /></View><Text style={styles.metricLabel}>Humidity</Text><Text style={styles.metricValue}>48<Text style={styles.metricUnit}>%</Text></Text><Text style={styles.metricFoot}>Ambient sensor</Text></View>
        </View>

        <View style={styles.oledRow}><View style={styles.oledIcon}><Ionicons name="phone-portrait-outline" size={18} color="#d6f7ff" /></View><View style={styles.oledText}><Text style={styles.oledTitle}>Bottle display</Text><Text style={styles.oledSubtitle}>OLED · Ready · {intake} ml today</Text></View><View style={styles.oledLive}><View style={styles.liveDot} /><Text style={styles.oledLiveText}>ON</Text></View></View>

        <SectionTitle title="Quick controls" action="Bottle" onPress={() => navigation.navigate('Bottle' as never)} />
        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Bottle' as never)}><View style={styles.actionIcon}><Ionicons name="sunny-outline" size={20} color="#c48122" /></View><Text style={styles.actionTitle}>UV clean</Text><Text style={styles.actionSub}>Safety lock on</Text></TouchableOpacity>
          <TouchableOpacity style={styles.actionCard} onPress={() => Alert.alert('Find your bottle', 'Your HydraSense bottle will flash and play a short sound when this feature is connected.')}><View style={[styles.actionIcon, {backgroundColor: '#e8f2ff'}]}><Ionicons name="locate-outline" size={20} color={palette.blue} /></View><Text style={styles.actionTitle}>Find bottle</Text><Text style={styles.actionSub}>Ring & flash</Text></TouchableOpacity>
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Bottle' as never)}><View style={[styles.actionIcon, {backgroundColor: '#edf0fa'}]}><Ionicons name="battery-half-outline" size={20} color="#5b68a5" /></View><Text style={styles.actionTitle}>Battery</Text><Text style={styles.actionSub}>84% remaining</Text></TouchableOpacity>
        </View>
        <Text style={styles.demoNote}>Bottle readings shown here are sample values until your device sync is connected.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: {flex: 1, backgroundColor: palette.canvas}, content: {paddingHorizontal: 20, paddingTop: 16, paddingBottom: 34},
  header: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16}, eyebrow: {fontSize: 10, color: palette.muted, fontWeight: '700', letterSpacing: 1.1}, greeting: {fontSize: 27, fontWeight: '800', color: palette.ink, marginTop: 4, letterSpacing: -0.6}, avatar: {width: 42, height: 42, borderRadius: 21, backgroundColor: palette.white, borderWidth: 1, borderColor: palette.line, alignItems: 'center', justifyContent: 'center'},
  devicePill: {height: 38, borderRadius: 19, backgroundColor: '#eaf3fd', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, marginBottom: 14}, liveDot: {width: 7, height: 7, borderRadius: 4, backgroundColor: '#36a884', marginRight: 7}, deviceText: {fontSize: 9, fontWeight: '800', letterSpacing: 0.75, color: palette.ink, flex: 1}, connected: {fontSize: 11, fontWeight: '600', color: '#37816e', marginRight: 4},
  heroCard: {backgroundColor: palette.white, borderRadius: 24, padding: 20, borderWidth: 1, borderColor: '#eaf0f6', marginBottom: 12}, heroTop: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start'}, cardEyebrow: {fontSize: 10, fontWeight: '800', color: palette.muted, letterSpacing: 1}, heroAmount: {fontSize: 43, lineHeight: 52, fontWeight: '800', color: palette.ink, letterSpacing: -1.5}, heroUnit: {fontSize: 21, color: palette.muted, fontWeight: '600'}, goalBadge: {flexDirection: 'row', alignItems: 'center', backgroundColor: '#edf5ff', paddingHorizontal: 10, paddingVertical: 7, borderRadius: 12, marginTop: 3}, goalBadgeText: {fontSize: 11, fontWeight: '700', color: palette.blue}, progressTrack: {height: 10, borderRadius: 6, backgroundColor: '#e9eff5', overflow: 'hidden', marginTop: 15}, progressFill: {height: '100%', backgroundColor: palette.blue, borderRadius: 6}, progressLabels: {flexDirection: 'row', justifyContent: 'space-between', marginTop: 8}, progressCaption: {fontSize: 10, color: palette.muted, fontWeight: '600'}, heroBottom: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#edf1f5', paddingTop: 15, marginTop: 17}, streak: {flexDirection: 'row', alignItems: 'center'}, streakIcon: {fontSize: 17, color: '#da9a48'}, streakText: {fontSize: 12, fontWeight: '700', color: palette.ink}, addButton: {height: 40, paddingHorizontal: 14, backgroundColor: '#1d3449', borderRadius: 13, flexDirection: 'row', alignItems: 'center'}, addText: {color: palette.white, fontWeight: '700', fontSize: 12, marginLeft: 4},
  suggestionCard: {flexDirection: 'row', alignItems: 'center', backgroundColor: '#e7f4f2', borderRadius: 18, padding: 14, marginBottom: 21}, aiIcon: {width: 34, height: 34, borderRadius: 12, backgroundColor: '#d4ebe6', alignItems: 'center', justifyContent: 'center', marginRight: 11}, suggestionCopy: {flex: 1}, suggestionTitle: {fontSize: 12, fontWeight: '800', color: '#23494b', marginBottom: 3}, suggestionBody: {fontSize: 10, color: '#4f7172', lineHeight: 15, paddingRight: 5}, sectionHeading: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 11}, sectionTitle: {fontSize: 15, color: palette.ink, fontWeight: '800', letterSpacing: -0.2}, link: {fontSize: 11, color: palette.blue, fontWeight: '700'},
  metricRow: {flexDirection: 'row', marginHorizontal: -5, marginBottom: 10}, metricCard: {flex: 1, marginHorizontal: 5, backgroundColor: palette.white, borderRadius: 18, padding: 13, borderWidth: 1, borderColor: '#eaf0f6'}, metricIcon: {width: 32, height: 32, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginBottom: 10}, metricLabel: {fontSize: 10, color: palette.muted, fontWeight: '600'}, metricValue: {fontSize: 25, color: palette.ink, fontWeight: '800', marginTop: 1}, metricUnit: {fontSize: 14, color: palette.muted, fontWeight: '700'}, metricFoot: {fontSize: 9, color: '#9aa6b5', marginTop: 1},
  oledRow: {flexDirection: 'row', alignItems: 'center', backgroundColor: '#182832', padding: 13, borderRadius: 17, marginBottom: 21}, oledIcon: {width: 34, height: 34, borderRadius: 11, backgroundColor: '#253e4a', alignItems: 'center', justifyContent: 'center', marginRight: 10}, oledText: {flex: 1}, oledTitle: {fontSize: 11, fontWeight: '800', color: '#f1f7f9'}, oledSubtitle: {fontSize: 9, color: '#9cb3bc', marginTop: 3}, oledLive: {flexDirection: 'row', alignItems: 'center'}, oledLiveText: {fontSize: 9, fontWeight: '800', color: '#c6f0df'}, actionsRow: {flexDirection: 'row', marginHorizontal: -4}, actionCard: {flex: 1, marginHorizontal: 4, backgroundColor: palette.white, borderRadius: 16, padding: 11, borderWidth: 1, borderColor: '#eaf0f6'}, actionIcon: {width: 32, height: 32, borderRadius: 11, backgroundColor: '#fff3df', alignItems: 'center', justifyContent: 'center', marginBottom: 8}, actionTitle: {fontSize: 10, color: palette.ink, fontWeight: '800'}, actionSub: {fontSize: 8, color: palette.muted, marginTop: 3}, demoNote: {fontSize: 9, color: '#9aa6b5', textAlign: 'center', marginTop: 15, lineHeight: 13},
});

import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {createContext, useContext, useEffect, useState} from 'react';

export type ActivityLevel = 'low' | 'moderate' | 'high';

export interface HydrationProfile {
  name: string;
  age: number;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
}

const STORAGE_KEY = '@hydrasense_profile';

export function estimateDailyTargetMl(profile: HydrationProfile): number {
  const activityAdjustment = {
    low: 0,
    moderate: 250,
    high: 500,
  }[profile.activityLevel];
  const estimate = profile.weightKg * 30 + activityAdjustment;
  return Math.min(4000, Math.max(1500, Math.round(estimate / 100) * 100));
}

interface HydrationContextValue {
  intakeMl: number;
  targetMl: number;
  profile: HydrationProfile | null;
  profileLoaded: boolean;
  addIntake: (amountMl: number) => void;
  setTargetMl: (amountMl: number) => void;
  saveProfile: (profile: HydrationProfile) => number;
}

const HydrationContext = createContext<HydrationContextValue | null>(null);

export function HydrationProvider({children}: {children: React.ReactNode}) {
  const [intakeMl, setIntakeMl] = useState(1250);
  const [targetMl, setTargetMl] = useState(2500);
  const [profile, setProfile] = useState<HydrationProfile | null>(null);
  const [profileLoaded, setProfileLoaded] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then(raw => {
        if (!isCurrent || !raw) {
          return;
        }

        const saved = JSON.parse(raw) as {
          profile?: HydrationProfile;
          targetMl?: number;
        };
        const savedProfile = saved.profile;
        const validActivity = savedProfile?.activityLevel === 'low' ||
          savedProfile?.activityLevel === 'moderate' ||
          savedProfile?.activityLevel === 'high';
        if (
          savedProfile &&
          typeof savedProfile.name === 'string' &&
          Number.isFinite(savedProfile.age) &&
          Number.isFinite(savedProfile.heightCm) &&
          Number.isFinite(savedProfile.weightKg) &&
          validActivity
        ) {
          setProfile(savedProfile);
        }
        if (Number.isFinite(saved.targetMl) && saved.targetMl) {
          setTargetMl(saved.targetMl);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (isCurrent) {
          setProfileLoaded(true);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  useEffect(() => {
    if (!profileLoaded) {
      return;
    }
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({profile, targetMl})).catch(() => undefined);
  }, [profile, profileLoaded, targetMl]);

  const saveProfile = (nextProfile: HydrationProfile) => {
    const suggestedTarget = estimateDailyTargetMl(nextProfile);
    setProfile(nextProfile);
    setTargetMl(suggestedTarget);
    return suggestedTarget;
  };

  const value: HydrationContextValue = {
    intakeMl,
    targetMl,
    profile,
    profileLoaded,
    addIntake: amountMl => setIntakeMl(current => Math.min(current + amountMl, 5000)),
    setTargetMl,
    saveProfile,
  };

  return <HydrationContext.Provider value={value}>{children}</HydrationContext.Provider>;
}

export function useHydration() {
  const context = useContext(HydrationContext);
  if (!context) {
    throw new Error('useHydration must be used within HydrationProvider');
  }
  return context;
}

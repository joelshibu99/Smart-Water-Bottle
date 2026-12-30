import type { Dashboard } from '../src/api/hydrasense';

export function dashboardFixture(): Dashboard {
  const now = new Date().toISOString();
  return {
    intakeMl: 1250,
    targetMl: 2500,
    profile: null,
    reminders: true,
    smartTiming: true,
    streak: 2,
    bestStreak: 9,
    history: [1600, 2500, 1900, 2000, 1800, 2600, 2800].map(
      (intakeMl, index) => {
        const date = new Date();
        date.setDate(date.getDate() - 7 + index);
        return {
          date: date.toISOString().slice(0, 10),
          intakeMl,
          targetMl: 2500,
        };
      },
    ),
    weather: {
      city: 'Sample city',
      tempC: 28.4,
      humidityPct: 68,
      observedAt: now,
    },
    prediction: { predictedMl: 2100, generatedAt: now },
    insight:
      'This example uses hourly outdoor conditions and planned activity.',
    bottle: {
      online: true,
      batteryPct: 84,
      firmware: 'Demo',
      oledOn: true,
      uvActive: false,
    },
  };
}


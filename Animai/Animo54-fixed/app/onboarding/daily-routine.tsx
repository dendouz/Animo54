import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { View, Text, StyleSheet } from "react-native";
import { ONBOARDING_THEME as T } from "@/components/onboarding/onboardingTheme";
import { OnboardingStepLayout } from "@/components/onboarding/OnboardingStepLayout";
import { SingleSelectList } from "@/components/onboarding/SingleSelectList";
import {
  DAILY_ACTIVITY_LEVEL_OPTIONS,
  MENTAL_STIMULATION_OPTIONS,
  TIME_ALONE_OPTIONS,
  WALKS_PER_DAY_OPTIONS,
  type DailyActivityLevelId,
  type MentalStimulationId,
  type TimeAloneId,
  type WalksPerDayId,
  ONBOARDING_KEYS,
} from "@/lib/onboarding/profile";

export default function OnboardingDailyRoutineScreen() {
  const router = useRouter();
  const [walksPerDay, setWalksPerDay] = useState<WalksPerDayId | null>(null);
  const [dailyActivityLevel, setDailyActivityLevel] =
    useState<DailyActivityLevelId | null>(null);
  const [timeAlone, setTimeAlone] = useState<TimeAloneId | null>(null);
  const [mentalStimulation, setMentalStimulation] =
    useState<MentalStimulationId | null>(null);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const [walksRaw, dailyRaw, aloneRaw, mentalRaw] = await Promise.all([
          AsyncStorage.getItem(ONBOARDING_KEYS.WALKS_PER_DAY),
          AsyncStorage.getItem(ONBOARDING_KEYS.DAILY_ACTIVITY_LEVEL),
          AsyncStorage.getItem(ONBOARDING_KEYS.TIME_ALONE),
          AsyncStorage.getItem(ONBOARDING_KEYS.MENTAL_STIMULATION),
        ]);

        setWalksPerDay(
          walksRaw && WALKS_PER_DAY_OPTIONS.some((o) => o.id === walksRaw)
            ? (walksRaw as WalksPerDayId)
            : null
        );
        setDailyActivityLevel(
          dailyRaw &&
            DAILY_ACTIVITY_LEVEL_OPTIONS.some((o) => o.id === dailyRaw)
            ? (dailyRaw as DailyActivityLevelId)
            : null
        );
        setTimeAlone(
          aloneRaw && TIME_ALONE_OPTIONS.some((o) => o.id === aloneRaw)
            ? (aloneRaw as TimeAloneId)
            : null
        );
        setMentalStimulation(
          mentalRaw &&
            MENTAL_STIMULATION_OPTIONS.some((o) => o.id === mentalRaw)
            ? (mentalRaw as MentalStimulationId)
            : null
        );
      })();
    }, [])
  );

  const continueDisabled =
    !walksPerDay ||
    !dailyActivityLevel ||
    !timeAlone ||
    !mentalStimulation;

  return (
    <OnboardingStepLayout
      stepProgress={{ current: 12, total: 15 }}
      hero="walk"
      title="Son rythme de journée"
      subtitle="Promenades, énergie, temps seul, jeux — le quotidien qui change tout."
      reassuranceStyle="inline"
      reassurance="Répondez comme c'est vraiment, pas comme « il faudrait »."
      onBack={() => router.back()}
      continueDisabled={continueDisabled}
      continueLabel="Voir le récapitulatif"
      onContinue={() => router.push("/onboarding/profile-summary")}
    >
      <View style={styles.section}>
        <Text style={styles.questionTitle}>1. Promenades par jour ?</Text>
        <SingleSelectList
          options={WALKS_PER_DAY_OPTIONS}
          selectedId={walksPerDay}
          onSelect={async (id) => {
            setWalksPerDay(id);
            await AsyncStorage.setItem(ONBOARDING_KEYS.WALKS_PER_DAY, id);
          }}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.questionTitle}>
          2. Énergie dépensée chaque jour ?
        </Text>
        <SingleSelectList
          options={DAILY_ACTIVITY_LEVEL_OPTIONS}
          selectedId={dailyActivityLevel}
          onSelect={async (id) => {
            setDailyActivityLevel(id);
            await AsyncStorage.setItem(
              ONBOARDING_KEYS.DAILY_ACTIVITY_LEVEL,
              id
            );
          }}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.questionTitle}>3. Temps seul par jour ?</Text>
        <SingleSelectList
          options={TIME_ALONE_OPTIONS}
          selectedId={timeAlone}
          onSelect={async (id) => {
            setTimeAlone(id);
            await AsyncStorage.setItem(ONBOARDING_KEYS.TIME_ALONE, id);
          }}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.questionTitle}>
          4. Jeux, mastication ou petits exercices ?
        </Text>
        <SingleSelectList
          options={MENTAL_STIMULATION_OPTIONS}
          selectedId={mentalStimulation}
          onSelect={async (id) => {
            setMentalStimulation(id);
            await AsyncStorage.setItem(
              ONBOARDING_KEYS.MENTAL_STIMULATION,
              id
            );
          }}
        />
      </View>
    </OnboardingStepLayout>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 28,
  },
  questionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: T.text,
    marginBottom: 14,
    lineHeight: 20,
    letterSpacing: 0.2,
    textTransform: "uppercase",
  },
});

import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { View, Text, StyleSheet } from "react-native";
import { ONBOARDING_THEME as T } from "@/components/onboarding/onboardingTheme";
import { OnboardingStepLayout } from "@/components/onboarding/OnboardingStepLayout";
import { SingleSelectList } from "@/components/onboarding/SingleSelectList";
import { MultiSelectList } from "@/components/onboarding/MultiSelectList";
import {
  HOUSEHOLD_COMPOSITION_OPTIONS,
  LIVING_ENVIRONMENT_OPTIONS,
  OUTDOOR_ACCESS_OPTIONS,
  type HouseholdCompositionId,
  type LivingEnvironmentId,
  type OutdoorAccessId,
  ONBOARDING_KEYS,
} from "@/lib/onboarding/profile";

export default function OnboardingLivingEnvironmentScreen() {
  const router = useRouter();
  const [livingEnvironment, setLivingEnvironment] =
    useState<LivingEnvironmentId | null>(null);
  const [householdComposition, setHouseholdComposition] = useState<
    HouseholdCompositionId[]
  >([]);
  const [outdoorAccess, setOutdoorAccess] = useState<OutdoorAccessId | null>(
    null
  );

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const [livingEnvRaw, outdoorRaw] = await Promise.all([
          AsyncStorage.getItem(ONBOARDING_KEYS.LIVING_ENVIRONMENT),
          AsyncStorage.getItem(ONBOARDING_KEYS.OUTDOOR_ACCESS),
        ]);

        setLivingEnvironment(
          livingEnvRaw &&
            LIVING_ENVIRONMENT_OPTIONS.some((o) => o.id === livingEnvRaw)
            ? (livingEnvRaw as LivingEnvironmentId)
            : null
        );

        setOutdoorAccess(
          outdoorRaw &&
            OUTDOOR_ACCESS_OPTIONS.some((o) => o.id === outdoorRaw)
            ? (outdoorRaw as OutdoorAccessId)
            : null
        );

        const householdRaw = await AsyncStorage.getItem(
          ONBOARDING_KEYS.HOUSEHOLD_COMPOSITION
        );
        try {
          const parsed = householdRaw ? JSON.parse(householdRaw) : [];
          const arr = Array.isArray(parsed)
            ? parsed.filter((x) => typeof x === "string")
            : [];
          const allowed = new Set(
            HOUSEHOLD_COMPOSITION_OPTIONS.map((o) => o.id)
          );
          setHouseholdComposition(
            arr.filter((id) =>
              allowed.has(id as HouseholdCompositionId)
            ) as HouseholdCompositionId[]
          );
        } catch {
          setHouseholdComposition([]);
        }
      })();
    }, [])
  );

  const handleSelectLivingEnvironment = async (id: LivingEnvironmentId) => {
    setLivingEnvironment(id);
    await AsyncStorage.setItem(ONBOARDING_KEYS.LIVING_ENVIRONMENT, id);
  };

  const handleToggleHouseholdComposition = async (
    id: HouseholdCompositionId
  ) => {
    setHouseholdComposition((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
      AsyncStorage.setItem(
        ONBOARDING_KEYS.HOUSEHOLD_COMPOSITION,
        JSON.stringify(next)
      ).catch(() => undefined);
      return next;
    });
  };

  const handleSelectOutdoorAccess = async (id: OutdoorAccessId) => {
    setOutdoorAccess(id);
    await AsyncStorage.setItem(ONBOARDING_KEYS.OUTDOOR_ACCESS, id);
  };

  const continueDisabled =
    !livingEnvironment ||
    !outdoorAccess ||
    householdComposition.length === 0;

  return (
    <OnboardingStepLayout
      stepProgress={{ current: 11, total: 15 }}
      hero="home"
      title="Chez vous, c'est comment ?"
      subtitle="Même comportement, autre contexte : on tient compte de votre foyer."
      onBack={() => router.back()}
      continueDisabled={continueDisabled}
      continueLabel="Continuer"
      onContinue={() => router.push("/onboarding/daily-routine")}
    >
      <View style={styles.section}>
        <Text style={styles.questionTitle}>1. Où vit-il surtout ?</Text>
        <SingleSelectList
          options={LIVING_ENVIRONMENT_OPTIONS}
          selectedId={livingEnvironment}
          onSelect={handleSelectLivingEnvironment}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.questionTitle}>2. Avec qui à la maison ?</Text>
        <MultiSelectList
          options={HOUSEHOLD_COMPOSITION_OPTIONS}
          selectedIds={householdComposition}
          onToggle={handleToggleHouseholdComposition}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.questionTitle}>3. Accès facile dehors ?</Text>
        <SingleSelectList
          options={OUTDOOR_ACCESS_OPTIONS}
          selectedId={outdoorAccess}
          onSelect={handleSelectOutdoorAccess}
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

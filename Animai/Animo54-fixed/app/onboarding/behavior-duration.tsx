import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { OnboardingStepLayout } from "@/components/onboarding/OnboardingStepLayout";
import { SingleSelectList } from "@/components/onboarding/SingleSelectList";
import {
  BEHAVIOR_DURATION_OPTIONS,
  type BehaviorDurationId,
  ONBOARDING_KEYS,
} from "@/lib/onboarding/profile";

export default function OnboardingBehaviorDurationScreen() {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<BehaviorDurationId | null>(
    null
  );

  useFocusEffect(
    useCallback(() => {
      AsyncStorage.getItem(ONBOARDING_KEYS.BEHAVIOR_DURATION).then((raw) => {
        if (!raw) {
          setSelectedId(null);
          return;
        }
        const valid = BEHAVIOR_DURATION_OPTIONS.some((o) => o.id === raw);
        setSelectedId(valid ? (raw as BehaviorDurationId) : null);
      });
    }, [])
  );

  const handleSelect = async (id: BehaviorDurationId) => {
    setSelectedId(id);
    await AsyncStorage.setItem(ONBOARDING_KEYS.BEHAVIOR_DURATION, id);
  };

  return (
    <OnboardingStepLayout
      stepProgress={{ current: 8, total: 15 }}
      hero="timeline"
      title="Depuis combien de temps ?"
      subtitle="Récent ou ancré : on adapte le tempo."
      reassuranceStyle="banner"
      reassurance="Une estimation honnête suffit — pas besoin de la date du premier jour."
      onBack={() => router.back()}
      continueDisabled={!selectedId}
      continueLabel="Continuer"
      onContinue={() => router.push("/onboarding/behavior-frequency")}
    >
      <SingleSelectList
        options={BEHAVIOR_DURATION_OPTIONS}
        selectedId={selectedId}
        onSelect={handleSelect}
      />
    </OnboardingStepLayout>
  );
}

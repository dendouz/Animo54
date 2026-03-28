import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { OnboardingStepLayout } from "@/components/onboarding/OnboardingStepLayout";
import { SingleSelectList } from "@/components/onboarding/SingleSelectList";
import {
  BEHAVIOR_FREQUENCY_OPTIONS,
  type BehaviorFrequencyId,
  ONBOARDING_KEYS,
} from "@/lib/onboarding/profile";

export default function OnboardingBehaviorFrequencyScreen() {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<BehaviorFrequencyId | null>(
    null
  );

  useFocusEffect(
    useCallback(() => {
      AsyncStorage.getItem(ONBOARDING_KEYS.BEHAVIOR_FREQUENCY).then((raw) => {
        if (!raw) {
          setSelectedId(null);
          return;
        }
        const valid = BEHAVIOR_FREQUENCY_OPTIONS.some((o) => o.id === raw);
        setSelectedId(valid ? (raw as BehaviorFrequencyId) : null);
      });
    }, [])
  );

  const handleSelect = async (id: BehaviorFrequencyId) => {
    setSelectedId(id);
    await AsyncStorage.setItem(ONBOARDING_KEYS.BEHAVIOR_FREQUENCY, id);
  };

  return (
    <OnboardingStepLayout
      stepProgress={{ current: 9, total: 15 }}
      hero="pulse"
      title="Ça arrive souvent ?"
      subtitle="Pour qu'on propose des gestes réalistes dans votre semaine."
      reassuranceStyle="inline"
      reassurance="Pas besoin d'être exact — une impression honnête suffit."
      onBack={() => router.back()}
      continueDisabled={!selectedId}
      continueLabel="Continuer"
      onContinue={() => router.push("/onboarding/behavior-contexts")}
    >
      <SingleSelectList
        options={BEHAVIOR_FREQUENCY_OPTIONS}
        selectedId={selectedId}
        onSelect={handleSelect}
      />
    </OnboardingStepLayout>
  );
}

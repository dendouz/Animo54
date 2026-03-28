import { useCallback, useEffect, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useRouter, useLocalSearchParams } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { OnboardingStepLayout } from "@/components/onboarding/OnboardingStepLayout";
import { SingleSelectList } from "@/components/onboarding/SingleSelectList";
import {
  ONBOARDING_KEYS,
  PRIMARY_CHALLENGE_OPTIONS,
  type PrimaryChallengeId,
} from "@/lib/onboarding/profile";

export default function OnboardingChallengeScreen() {
  const router = useRouter();
  const { dogName: paramName } = useLocalSearchParams<{ dogName?: string }>();
  const [dogName, setDogName] = useState<string | null>(
    paramName?.trim() ? paramName.trim() : null
  );
  const [selectedId, setSelectedId] = useState<PrimaryChallengeId | null>(
    null
  );

  useEffect(() => {
    if (paramName?.trim()) return;
    AsyncStorage.getItem(ONBOARDING_KEYS.DOG_NAME).then((stored) => {
      const t = stored?.trim();
      setDogName(t && t.length > 0 ? t : null);
    });
  }, [paramName]);

  const loadStoredChallenge = useCallback(async () => {
    const raw = await AsyncStorage.getItem(ONBOARDING_KEYS.PRIMARY_CHALLENGE);
    if (!raw) {
      setSelectedId(null);
      return;
    }
    const valid = PRIMARY_CHALLENGE_OPTIONS.some((o) => o.id === raw);
    setSelectedId(valid ? (raw as PrimaryChallengeId) : null);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadStoredChallenge();
    }, [loadStoredChallenge])
  );

  const displayName =
    dogName && dogName.length > 0 ? dogName : "lui";

  const handleSelect = async (id: PrimaryChallengeId) => {
    setSelectedId(id);
    await AsyncStorage.setItem(ONBOARDING_KEYS.PRIMARY_CHALLENGE, id);
  };

  const handleContinue = () => {
    if (!selectedId) return;
    router.push("/onboarding/behavior-duration");
  };

  return (
    <OnboardingStepLayout
      stepProgress={{ current: 7, total: 15 }}
      hero="paw"
      title={`Avec ${displayName}, c'est quoi le plus dur ?`}
      subtitle="Une seule réponse — celle qui compte pour vous aujourd'hui."
      reassuranceStyle="inline"
      reassurance="Vous n'êtes pas seul·e : on construit des réponses concrètes à partir de ça."
      onBack={() => router.back()}
      continueDisabled={!selectedId}
      continueLabel="Continuer"
      onContinue={handleContinue}
    >
      <SingleSelectList
        options={PRIMARY_CHALLENGE_OPTIONS}
        selectedId={selectedId}
        onSelect={handleSelect}
        density="comfort"
      />
    </OnboardingStepLayout>
  );
}

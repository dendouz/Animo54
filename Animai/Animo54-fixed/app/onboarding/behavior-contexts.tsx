import { useCallback, useMemo, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { OnboardingStepLayout } from "@/components/onboarding/OnboardingStepLayout";
import { MultiSelectList } from "@/components/onboarding/MultiSelectList";
import {
  getContextOptionsForPrimaryChallenge,
  type BehaviorContextId,
  type PrimaryChallengeId,
  ONBOARDING_KEYS,
} from "@/lib/onboarding/profile";

export default function OnboardingBehaviorContextsScreen() {
  const router = useRouter();
  const [primaryChallengeId, setPrimaryChallengeId] =
    useState<PrimaryChallengeId | null>(null);
  const [selectedIds, setSelectedIds] = useState<BehaviorContextId[]>([]);

  const options = useMemo(
    () => getContextOptionsForPrimaryChallenge(primaryChallengeId),
    [primaryChallengeId]
  );

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const pcRaw = await AsyncStorage.getItem(
          ONBOARDING_KEYS.PRIMARY_CHALLENGE
        );
        const pcValid =
          pcRaw && typeof pcRaw === "string"
            ? (pcRaw as PrimaryChallengeId)
            : null;
        setPrimaryChallengeId(pcValid);

        try {
          const contextsRaw = await AsyncStorage.getItem(
            ONBOARDING_KEYS.BEHAVIOR_CONTEXTS
          );
          const parsed = contextsRaw ? JSON.parse(contextsRaw) : [];
          const ids = Array.isArray(parsed)
            ? parsed.filter((x) => typeof x === "string")
            : [];
          const allowedSet = new Set(
            getContextOptionsForPrimaryChallenge(pcValid).map((o) => o.id)
          );
          setSelectedIds(
            ids.filter((id) =>
              allowedSet.has(id as BehaviorContextId)
            ) as BehaviorContextId[]
          );
        } catch {
          setSelectedIds([]);
        }
      })();
    }, [])
  );

  const persist = async (ids: BehaviorContextId[]) => {
    await AsyncStorage.setItem(
      ONBOARDING_KEYS.BEHAVIOR_CONTEXTS,
      JSON.stringify(ids)
    );
  };

  const handleToggle = async (id: BehaviorContextId) => {
    setSelectedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
      persist(next).catch(() => undefined);
      return next;
    });
  };

  return (
    <OnboardingStepLayout
      stepProgress={{ current: 10, total: 15 }}
      hero="layers"
      title="Surtout dans quels moments ?"
      subtitle="Tout ce qui vous parle — approximatif, c'est parfait."
      onBack={() => router.back()}
      continueDisabled={selectedIds.length === 0}
      continueLabel="Suite"
      onContinue={() => router.push("/onboarding/living-environment")}
    >
      <MultiSelectList
        options={options}
        selectedIds={selectedIds}
        onToggle={handleToggle}
      />
    </OnboardingStepLayout>
  );
}

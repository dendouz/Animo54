import { useCallback, useMemo, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useRouter, type Href } from "expo-router";
import { Pressable, StyleSheet, Text, View, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ONBOARDING_THEME as T } from "@/components/onboarding/onboardingTheme";
import { OnboardingStepLayout } from "@/components/onboarding/OnboardingStepLayout";
import type { OnboardingProfile } from "@/lib/onboarding/profile";
import { generatePersonalProgram } from "@/lib/onboarding/analysis";
import { loadOnboardingProfile, markOnboardingDone } from "@/lib/onboarding/profile";

const GROUP_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  "Aujourd'hui": "sunny-outline",
  "Cette semaine": "calendar-outline",
  "À surveiller": "eye-outline",
};

export default function OnboardingPersonalizedProgramScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<OnboardingProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadOnboardingProfile()
        .then((p) => setProfile(p))
        .finally(() => setLoading(false));
    }, [])
  );

  const program = useMemo(() => {
    if (!profile) return null;
    return generatePersonalProgram(profile);
  }, [profile]);

  const requiredMissing = useMemo(() => {
    if (!profile) return true;
    return !(
      profile.primaryChallenge &&
      profile.behaviorDuration &&
      profile.behaviorFrequency &&
      profile.behaviorContexts.length &&
      profile.livingEnvironment &&
      profile.householdComposition.length &&
      profile.outdoorAccess &&
      profile.walksPerDay &&
      profile.dailyActivityLevel &&
      profile.timeAlone &&
      profile.mentalStimulation
    );
  }, [profile]);

  const title = program?.title ?? "Votre plan";
  const subtitle = program?.subtitle ?? "";

  return (
    <OnboardingStepLayout
      stepProgress={{ current: 15, total: 15 }}
      hero="plan"
      title={title}
      subtitle={subtitle}
      onBack={() => router.back()}
      continueDisabled={loading || requiredMissing || !program}
      continueLabel="Entrer dans mon espace"
      onContinue={async () => {
        await markOnboardingDone();
        router.replace("/companion" as Href);
      }}
    >
      {loading || !program ? (
        <View style={styles.loadingBox}>
          <Text style={styles.loadingText}>On prépare ça…</Text>
        </View>
      ) : (
        <View style={styles.stack}>
          <View style={styles.kicker}>
            <Ionicons
              name="checkmark-done-outline"
              size={18}
              color={T.mintDark}
            />
            <Text style={styles.kickerText}>
              Vous pouvez commencer aujourd'hui — petit à petit.
            </Text>
          </View>

          {program.groups.map((group) => (
            <View key={group.title} style={styles.card}>
              <View style={styles.cardHead}>
                <View style={styles.iconBubble}>
                  <Ionicons
                    name={GROUP_ICONS[group.title] ?? "paw-outline"}
                    size={20}
                    color={T.mint}
                  />
                </View>
                <Text style={styles.groupTitle}>{group.title}</Text>
              </View>
              <View style={styles.actions}>
                {group.actions.map((a, idx) => (
                  <View
                    key={`${group.title}-${idx}`}
                    style={styles.actionRow}
                  >
                    <View style={styles.actionIndex}>
                      <Text style={styles.actionIndexText}>
                        {idx + 1}
                      </Text>
                    </View>
                    <Text style={styles.actionText}>{a}</Text>
                  </View>
                ))}
              </View>
            </View>
          ))}

          <Pressable
            style={styles.modifyButton}
            onPress={() =>
              router.replace("/onboarding/profile-summary")
            }
          >
            <Text style={styles.modifyButtonText}>
              Ajuster mon profil
            </Text>
          </Pressable>
        </View>
      )}
    </OnboardingStepLayout>
  );
}

const styles = StyleSheet.create({
  loadingBox: {
    paddingTop: 40,
    paddingBottom: 40,
    alignItems: "center",
  },
  loadingText: {
    fontSize: 15,
    color: T.textSoft,
    fontWeight: "600",
  },
  stack: {
    gap: 14,
  },
  kicker: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: T.mintSoft,
    borderRadius: T.radiusMd,
    borderWidth: 1,
    borderColor: T.mintMuted,
  },
  kickerText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
    color: T.mintDark,
    lineHeight: 20,
  },
  modifyButton: {
    alignItems: "center",
    paddingVertical: 16,
    marginTop: 4,
  },
  modifyButtonText: {
    color: T.mintDark,
    fontSize: 14,
    fontWeight: "700",
    textDecorationLine: "underline",
  },
  card: {
    backgroundColor: T.backgroundElevated,
    borderWidth: 1,
    borderColor: T.border,
    borderRadius: T.radiusLg,
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: T.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 1,
        shadowRadius: 12,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  cardHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 14,
  },
  iconBubble: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: T.mintSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  groupTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: "800",
    color: T.text,
    letterSpacing: -0.2,
  },
  actions: {
    gap: 12,
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  actionIndex: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: T.mintSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  actionIndexText: {
    fontSize: 13,
    fontWeight: "800",
    color: T.mintDark,
  },
  actionText: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
    color: T.text,
    lineHeight: 22,
    paddingTop: 1,
  },
});

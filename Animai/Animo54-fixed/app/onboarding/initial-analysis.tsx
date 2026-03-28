import { useCallback, useMemo, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useRouter } from "expo-router";
import { StyleSheet, Text, View, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ONBOARDING_THEME as T } from "@/components/onboarding/onboardingTheme";
import { OnboardingStepLayout } from "@/components/onboarding/OnboardingStepLayout";
import type { OnboardingProfile } from "@/lib/onboarding/profile";
import type { AnalysisBlockKind } from "@/lib/onboarding/analysis";
import { generateInitialAnalysis } from "@/lib/onboarding/analysis";
import { loadOnboardingProfile } from "@/lib/onboarding/profile";

const BLOCK_ACCENT: Record<
  AnalysisBlockKind,
  {
    icon: keyof typeof Ionicons.glyphMap;
    tint: string;
    soft: string;
  }
> = {
  noticed: { icon: "eye-outline", tint: T.mintDark, soft: T.mintSoft },
  meaning: { icon: "bulb-outline", tint: "#7C6A58", soft: "#F3EEE8" },
  goodNews: { icon: "heart-outline", tint: T.mintDark, soft: T.mintSoft },
  helpsNow: { icon: "flash-outline", tint: "#2563EB", soft: "#EEF4FF" },
};

export default function OnboardingInitialAnalysisScreen() {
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

  const analysis = useMemo(() => {
    if (!profile) return null;
    return generateInitialAnalysis(profile);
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

  return (
    <OnboardingStepLayout
      stepProgress={{ current: 14, total: 15 }}
      hero="insights"
      title="Ce que votre récit nous dit"
      subtitle="Pas un diagnostic — une lecture utile, pour avancer sans culpabiliser."
      reassuranceStyle="inline"
      reassurance="La suite : un plan concret, taillé pour vous."
      onBack={() => router.back()}
      continueDisabled={loading || requiredMissing || !analysis}
      continueLabel="Voir mon plan"
      onContinue={() => router.push("/onboarding/personalized-program")}
    >
      {loading || !analysis ? (
        <View style={styles.loadingBox}>
          <Text style={styles.loadingText}>Un instant…</Text>
        </View>
      ) : (
        <View style={styles.stack}>
          {analysis.blocks.map((block, bi) => {
            const accent = BLOCK_ACCENT[block.kind];
            return (
              <View key={`${block.kind}-${bi}`} style={styles.card}>
                <View
                  style={[
                    styles.cardHead,
                    { backgroundColor: accent.soft },
                  ]}
                >
                  <View
                    style={[
                      styles.iconBubble,
                      { backgroundColor: T.white },
                    ]}
                  >
                    <Ionicons
                      name={accent.icon}
                      size={20}
                      color={accent.tint}
                    />
                  </View>
                  <Text
                    style={[
                      styles.cardTitle,
                      { color: accent.tint },
                    ]}
                  >
                    {block.title}
                  </Text>
                </View>
                <View style={styles.bullets}>
                  {block.bullets.map((line, i) => (
                    <View key={i} style={styles.bulletRow}>
                      <View style={styles.bulletDot} />
                      <Text style={styles.bulletText}>{line}</Text>
                    </View>
                  ))}
                </View>
              </View>
            );
          })}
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
  card: {
    backgroundColor: T.backgroundElevated,
    borderWidth: 1,
    borderColor: T.border,
    borderRadius: T.radiusLg,
    overflow: "hidden",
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
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  iconBubble: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: T.border,
  },
  cardTitle: {
    flex: 1,
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  bullets: {
    gap: 10,
    paddingHorizontal: 14,
    paddingBottom: 14,
    paddingTop: 4,
  },
  bulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: T.mint,
    marginTop: 8,
  },
  bulletText: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
    color: T.text,
    lineHeight: 22,
  },
});

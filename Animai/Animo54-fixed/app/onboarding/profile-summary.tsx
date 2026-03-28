import {
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ONBOARDING_THEME as T } from "@/components/onboarding/onboardingTheme";
import { OnboardingStepLayout } from "@/components/onboarding/OnboardingStepLayout";
import type {
  OnboardingProfile,
  PrimaryChallengeId,
} from "@/lib/onboarding/profile";
import {
  BEHAVIOR_DURATION_OPTIONS,
  BEHAVIOR_FREQUENCY_OPTIONS,
  getContextLabel,
  labelFromOptions,
  LIVING_ENVIRONMENT_OPTIONS,
  HOUSEHOLD_COMPOSITION_OPTIONS,
  OUTDOOR_ACCESS_OPTIONS,
  PRIMARY_CHALLENGE_LABELS,
  WALKS_PER_DAY_OPTIONS,
  DAILY_ACTIVITY_LEVEL_OPTIONS,
  TIME_ALONE_OPTIONS,
  MENTAL_STIMULATION_OPTIONS,
  loadOnboardingProfile,
} from "@/lib/onboarding/profile";

function formatContexts(profile: OnboardingProfile) {
  if (!profile.behaviorContexts.length) return "—";
  return profile.behaviorContexts
    .map((c) => getContextLabel(c))
    .join(" · ");
}

function formatHousehold(profile: OnboardingProfile) {
  if (!profile.householdComposition.length) return "—";
  return profile.householdComposition
    .map((id) =>
      labelFromOptions(HOUSEHOLD_COMPOSITION_OPTIONS, id)
    )
    .filter(Boolean)
    .join(" · ");
}

function formatBirthdate(profile: OnboardingProfile) {
  if (!profile.dogBirthdate) return "—";
  const d = new Date(profile.dogBirthdate);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function Section(props: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  children: ReactNode;
}) {
  return (
    <View style={sectionStyles.wrap}>
      <View style={sectionStyles.head}>
        <View style={sectionStyles.iconWrap}>
          <Ionicons
            name={props.icon}
            size={18}
            color={T.mint}
          />
        </View>
        <Text style={sectionStyles.title}>{props.title}</Text>
      </View>
      {props.children}
    </View>
  );
}

function KV(props: {
  label: string;
  value: string;
  emphasize?: boolean;
}) {
  return (
    <View
      style={[
        kvStyles.row,
        props.emphasize && kvStyles.rowEmph,
      ]}
    >
      <Text style={kvStyles.label}>{props.label}</Text>
      <Text
        style={[
          kvStyles.value,
          props.emphasize && kvStyles.valueEmph,
        ]}
      >
        {props.value}
      </Text>
    </View>
  );
}

const sectionStyles = StyleSheet.create({
  wrap: {
    backgroundColor: T.backgroundElevated,
    borderRadius: T.radiusLg,
    borderWidth: 1,
    borderColor: T.border,
    padding: 16,
    marginBottom: 12,
    ...Platform.select({
      ios: {
        shadowColor: T.shadow,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 1,
        shadowRadius: 10,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 14,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: T.mintSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 15,
    fontWeight: "800",
    color: T.text,
    letterSpacing: -0.2,
  },
});

const kvStyles = StyleSheet.create({
  row: {
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: T.border,
  },
  rowEmph: {
    backgroundColor: T.mintSoft,
    marginHorizontal: -8,
    paddingHorizontal: 8,
    borderRadius: T.radiusSm,
    borderTopWidth: 0,
    marginTop: 4,
    marginBottom: 4,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    color: T.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.4,
    marginBottom: 4,
  },
  value: {
    fontSize: 15,
    fontWeight: "600",
    color: T.text,
    lineHeight: 21,
  },
  valueEmph: {
    fontSize: 16,
    fontWeight: "800",
    color: T.mintDark,
  },
});

export default function OnboardingProfileSummaryScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<OnboardingProfile | null>(
    null
  );
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadOnboardingProfile()
        .then((p) => setProfile(p))
        .finally(() => setLoading(false));
    }, [])
  );

  const dogName = profile?.dogName ?? "votre chien";

  const continueDisabled = useMemo(() => {
    if (!profile) return true;
    const required = [
      profile.primaryChallenge,
      profile.behaviorDuration,
      profile.behaviorFrequency,
      profile.behaviorContexts.length ? "ok" : null,
      profile.livingEnvironment,
      profile.householdComposition.length ? "ok" : null,
      profile.outdoorAccess,
      profile.walksPerDay,
      profile.dailyActivityLevel,
      profile.timeAlone,
      profile.mentalStimulation,
    ];
    return required.some((v) => !v);
  }, [profile]);

  const primaryLabel = useMemo(() => {
    const id = profile?.primaryChallenge as
      | PrimaryChallengeId
      | null;
    if (!id) return null;
    return PRIMARY_CHALLENGE_LABELS[id] ?? null;
  }, [profile]);

  return (
    <OnboardingStepLayout
      stepProgress={{ current: 13, total: 15 }}
      hero="sparkles"
      title={`${dogName}, en un coup d'œil`}
      subtitle="On en fait une lecture utile — pas une fiche scolaire."
      reassuranceStyle="inline"
      reassurance="Ce récap sert à préparer votre analyse et votre plan. Tout pourra évoluer."
      onBack={() => router.back()}
      continueDisabled={continueDisabled}
      continueLabel="Lancer mon analyse"
      onContinue={() =>
        router.push("/onboarding/initial-analysis")
      }
    >
      {loading || !profile ? (
        <View style={styles.loadingBox}>
          <Text style={styles.loadingText}>
            Chargement…
          </Text>
        </View>
      ) : (
        <View>
          <View style={styles.leadCard}>
            <Text style={styles.leadName}>{dogName}</Text>
            <Text style={styles.leadMeta}>
              {profile.dogAge ?? "—"} · {profile.dogBreed?.trim() ? profile.dogBreed : "race à préciser"}
            </Text>
            <View style={styles.pill}>
              <Text
                style={styles.pillText}
                numberOfLines={2}
              >
                Focus : {primaryLabel ?? "—"}
              </Text>
            </View>
          </View>

          <Section icon="person-outline" title="Identité">
            <KV
              label="Naissance"
              value={formatBirthdate(profile)}
            />
          </Section>

          <Section
            icon="heart-outline"
            title="Ce que vous vivez"
          >
            <KV
              label="Depuis"
              value={
                labelFromOptions(
                  BEHAVIOR_DURATION_OPTIONS,
                  profile.behaviorDuration
                ) ?? "—"
              }
            />
            <KV
              label="Fréquence"
              value={
                labelFromOptions(
                  BEHAVIOR_FREQUENCY_OPTIONS,
                  profile.behaviorFrequency
                ) ?? "—"
              }
            />
            <KV
              label="Contextes"
              value={formatContexts(profile)}
              emphasize
            />
          </Section>

          <Section icon="home-outline" title="Maison & quotidien">
            <KV
              label="Logement"
              value={
                labelFromOptions(
                  LIVING_ENVIRONMENT_OPTIONS,
                  profile.livingEnvironment
                ) ?? "—"
              }
            />
            <KV
              label="Foyer"
              value={formatHousehold(profile)}
            />
            <KV
              label="Extérieur"
              value={
                labelFromOptions(
                  OUTDOOR_ACCESS_OPTIONS,
                  profile.outdoorAccess
                ) ?? "—"
              }
            />
          </Section>

          <Section icon="walk-outline" title="Rythme">
            <KV
              label="Promenades / jour"
              value={
                labelFromOptions(
                  WALKS_PER_DAY_OPTIONS,
                  profile.walksPerDay
                ) ?? "—"
              }
            />
            <KV
              label="Énergie"
              value={
                labelFromOptions(
                  DAILY_ACTIVITY_LEVEL_OPTIONS,
                  profile.dailyActivityLevel
                ) ?? "—"
              }
            />
            <KV
              label="Temps seul"
              value={
                labelFromOptions(
                  TIME_ALONE_OPTIONS,
                  profile.timeAlone
                ) ?? "—"
              }
            />
            <KV
              label="Jeux & cerveau"
              value={
                labelFromOptions(
                  MENTAL_STIMULATION_OPTIONS,
                  profile.mentalStimulation
                ) ?? "—"
              }
            />
          </Section>

          <Pressable
            style={styles.modifyButton}
            onPress={() => router.back()}
          >
            <Text style={styles.modifyButtonText}>
              Corriger une réponse
            </Text>
          </Pressable>
        </View>
      )}
    </OnboardingStepLayout>
  );
}

const styles = StyleSheet.create({
  loadingBox: {
    paddingTop: 36,
    paddingBottom: 36,
    alignItems: "center",
  },
  loadingText: {
    fontSize: 15,
    color: T.textSoft,
    fontWeight: "600",
  },
  leadCard: {
    backgroundColor: T.mintSoft,
    borderRadius: T.radiusLg,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: T.mintMuted,
  },
  leadName: {
    fontSize: 26,
    fontWeight: "800",
    color: T.text,
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  leadMeta: {
    fontSize: 14,
    fontWeight: "600",
    color: T.textSoft,
    marginBottom: 12,
  },
  pill: {
    alignSelf: "flex-start",
    backgroundColor: T.white,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    maxWidth: "100%",
  },
  pillText: {
    fontSize: 14,
    fontWeight: "700",
    color: T.mintDark,
  },
  modifyButton: {
    marginTop: 8,
    paddingVertical: 16,
    alignItems: "center",
  },
  modifyButtonText: {
    color: T.mintDark,
    fontSize: 14,
    fontWeight: "700",
    textDecorationLine: "underline",
  },
});

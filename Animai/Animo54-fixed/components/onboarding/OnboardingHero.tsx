import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ONBOARDING_THEME as T } from "./onboardingTheme";

export type OnboardingHeroKind =
  | "paw"
  | "calendar"
  | "timeline"
  | "pulse"
  | "layers"
  | "home"
  | "walk"
  | "sparkles"
  | "insights"
  | "plan";

const HERO_CONFIG: Record<
  OnboardingHeroKind,
  { name: keyof typeof Ionicons.glyphMap; label: string }
> = {
  paw: { name: "paw", label: "Votre compagnon" },
  calendar: { name: "calendar-outline", label: "Son âge" },
  timeline: { name: "git-commit-outline", label: "Dans le temps" },
  pulse: { name: "pulse", label: "Au quotidien" },
  layers: { name: "layers-outline", label: "Les contextes" },
  home: { name: "home-outline", label: "Chez vous" },
  walk: { name: "walk-outline", label: "Son rythme" },
  sparkles: { name: "sparkles-outline", label: "Presque prêt" },
  insights: { name: "bulb-outline", label: "Compréhension" },
  plan: { name: "ribbon-outline", label: "Votre plan" },
};

export function OnboardingHero(props: { kind: OnboardingHeroKind }) {
  const { kind } = props;
  const cfg = HERO_CONFIG[kind];

  return (
    <View style={styles.wrap}>
      <View style={styles.blobOuter}>
        <View style={styles.blobInner}>
          <Ionicons name={cfg.name} size={44} color={T.mint} />
        </View>
      </View>
      <Text style={styles.caption}>{cfg.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    marginBottom: 22,
  },
  blobOuter: {
    width: 112,
    height: 112,
    borderRadius: 36,
    backgroundColor: T.mintSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  blobInner: {
    width: 84,
    height: 84,
    borderRadius: 28,
    backgroundColor: T.white,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: T.shadowStrong,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 20,
    elevation: 4,
  },
  caption: {
    fontSize: 13,
    fontWeight: "600",
    color: T.textSoft,
    letterSpacing: 0.3,
  },
});

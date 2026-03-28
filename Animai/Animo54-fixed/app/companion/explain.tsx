import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { Pressable, ScrollView, StyleSheet, Text, View, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ONBOARDING_THEME as T } from "@/components/onboarding/onboardingTheme";
import { getExpressionLens } from "@/lib/companion/expression";
import { loadOnboardingProfile, type PrimaryChallengeId } from "@/lib/onboarding/profile";

export default function ExplainScreen() {
  const router = useRouter();
  const [primary, setPrimary] = useState<PrimaryChallengeId | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadOnboardingProfile().then((p) => setPrimary(p.primaryChallenge));
    }, [])
  );

  const lens = getExpressionLens(primary);

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={styles.backWrap}>
          <Text style={styles.back}>← Retour</Text>
        </Pressable>

        <Text style={styles.title}>{lens.title}</Text>
        <Text style={styles.lead}>{lens.lead}</Text>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>Pistes de lecture</Text>
          {lens.reformulations.map((line, i) => (
            <Text key={i} style={styles.bullet}>
              · {line}
            </Text>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>Besoins souvent derrière</Text>
          {lens.needs.map((line, i) => (
            <Text key={i} style={styles.bullet}>
              · {line}
            </Text>
          ))}
        </View>

        <Text style={styles.footerNote}>
          Affiné selon le défi principal de votre profil — vous pourrez le mettre à jour plus tard.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: T.background,
  },
  scroll: {
    paddingHorizontal: 22,
    paddingBottom: 40,
  },
  backWrap: {
    alignSelf: "flex-start",
    marginBottom: 16,
    paddingVertical: 4,
  },
  back: {
    fontSize: 16,
    fontWeight: "600",
    color: T.textSoft,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: T.text,
    letterSpacing: -0.4,
    marginBottom: 10,
  },
  lead: {
    fontSize: 15,
    fontWeight: "500",
    color: T.textSoft,
    lineHeight: 22,
    marginBottom: 18,
  },
  card: {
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
  cardLabel: {
    fontSize: 12,
    fontWeight: "800",
    color: T.mintDark,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: 10,
  },
  bullet: {
    fontSize: 15,
    fontWeight: "500",
    color: T.text,
    lineHeight: 22,
    marginBottom: 8,
  },
  footerNote: {
    fontSize: 13,
    fontWeight: "500",
    color: T.textMuted,
    lineHeight: 19,
    marginTop: 8,
  },
});

import { Pressable, ScrollView, StyleSheet, Text, View, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, type Href } from "expo-router";
import { ONBOARDING_THEME as T } from "@/components/onboarding/onboardingTheme";
import { DAILY_SCENARIOS } from "@/lib/companion/scenarios";

export default function ScenariosScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={styles.backWrap}>
          <Text style={styles.back}>← Retour</Text>
        </Pressable>

        <Text style={styles.title}>Situations du quotidien</Text>
        <Text style={styles.subtitle}>
          Base pour de futurs guides contextuels. Pour l'instant : repères + lien vers « Que faire
          maintenant ».
        </Text>

        {DAILY_SCENARIOS.map((s) => (
          <Pressable
            key={s.id}
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            onPress={() => router.push("/companion/now" as Href)}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{s.title}</Text>
              <Text style={styles.rowHint}>{s.hint}</Text>
            </View>
            <Text style={styles.chev}>›</Text>
          </Pressable>
        ))}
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
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: "500",
    color: T.textSoft,
    lineHeight: 22,
    marginBottom: 18,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: T.backgroundElevated,
    borderRadius: T.radiusLg,
    borderWidth: 1,
    borderColor: T.border,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 10,
    ...Platform.select({
      ios: {
        shadowColor: T.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 1,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  rowPressed: {
    opacity: 0.92,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: T.text,
    marginBottom: 4,
  },
  rowHint: {
    fontSize: 14,
    fontWeight: "500",
    color: T.textSoft,
  },
  chev: {
    fontSize: 22,
    fontWeight: "300",
    color: T.textMuted,
  },
});

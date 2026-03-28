import { Pressable, ScrollView, StyleSheet, Text, View, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, type Href } from "expo-router";
import { ONBOARDING_THEME as T } from "@/components/onboarding/onboardingTheme";
import { NOW_SITUATION_LIST } from "@/lib/companion/now-what";

export default function NowWhatListScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={styles.backWrap}>
          <Text style={styles.back}>← Retour</Text>
        </Pressable>

        <Text style={styles.title}>Que faire maintenant ?</Text>
        <Text style={styles.subtitle}>
          Choisissez ce qui ressemble à votre moment — pas besoin d'être exact.
        </Text>

        {NOW_SITUATION_LIST.map((item) => (
          <Pressable
            key={item.id}
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            onPress={() =>
              router.push({
                pathname: "/companion/now/[id]",
                params: { id: item.id },
              } as Href)
            }
          >
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>{item.title}</Text>
              <Text style={styles.rowHint}>{item.oneLiner}</Text>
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
    marginBottom: 20,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: T.backgroundElevated,
    borderRadius: T.radiusLg,
    borderWidth: 1,
    borderColor: T.border,
    paddingVertical: 16,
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
  rowText: {
    flex: 1,
    paddingRight: 8,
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

import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, type Href } from "expo-router";
import { useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { ONBOARDING_THEME as T } from "@/components/onboarding/onboardingTheme";
import { pickEncouragement } from "@/lib/companion/micro-victories";
import { loadOnboardingProfile } from "@/lib/onboarding/profile";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState } from "react";

type Tile = {
  href: Href;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
};

const TILES: Tile[] = [
  {
    href: "/companion/now" as Href,
    title: "Que faire maintenant ?",
    subtitle: "3 gestes, 3 erreurs, un plan calme",
    icon: "flash-outline",
  },
  {
    href: "/companion/explain" as Href,
    title: "Ce qu'il exprime",
    subtitle: "Besoin, émotion, piste",
    icon: "chatbubble-ellipses-outline",
  },
  {
    href: "/companion/progress" as Href,
    title: "Mon ressenti",
    subtitle: "Mieux · pareil · plus dur",
    icon: "trending-up-outline",
  },
  {
    href: "/companion/journal" as Href,
    title: "Journal express",
    subtitle: "Une ligne, un jour",
    icon: "book-outline",
  },
  {
    href: "/companion/scenarios" as Href,
    title: "Situations du quotidien",
    subtitle: "Sonnette, promenade, invités…",
    icon: "list-outline",
  },
  {
    href: "/companion/worried" as Href,
    title: "Je suis inquiet",
    subtitle: "Repères sans dramatiser",
    icon: "shield-checkmark-outline",
  },
];

export default function CompanionHubScreen() {
  const router = useRouter();
  const [dogName, setDogName] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadOnboardingProfile().then((p) =>
        setDogName(p.dogName?.trim() || null)
      );
    }, [])
  );

  const encouragement = useMemo(
    () => pickEncouragement(dogName ?? "animo"),
    [dogName]
  );

  return (
    <SafeAreaView
      style={styles.safe}
      edges={["top", "left", "right"]}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <Pressable
            onPress={() =>
              router.canGoBack()
                ? router.back()
                : router.replace("/(tabs)" as Href)
            }
            hitSlop={12}
            style={styles.backWrap}
          >
            <Text style={styles.back}>← Retour</Text>
          </Pressable>
          <Pressable
            onPress={() => router.replace("/(tabs)")}
            hitSlop={12}
          >
            <Text style={styles.tabsLink}>Accueil</Text>
          </Pressable>
        </View>

        <Text style={styles.title}>Espace accompagnement</Text>
        <Text style={styles.subtitle}>
          {dogName
            ? `Avec ${dogName}, vous n'êtes pas seul·e face au quotidien.`
            : "Des outils courts pour les moments qui comptent."}
        </Text>

        <View style={styles.encouragement}>
          <Ionicons
            name="sparkles-outline"
            size={18}
            color={T.mintDark}
          />
          <Text style={styles.encouragementText}>
            {encouragement}
          </Text>
        </View>

        <View style={styles.grid}>
          {TILES.map((t) => (
            <Pressable
              key={t.title}
              style={({ pressed }) => [
                styles.tile,
                pressed && styles.tilePressed,
              ]}
              onPress={() => router.push(t.href)}
            >
              <View style={styles.tileIcon}>
                <Ionicons
                  name={t.icon}
                  size={22}
                  color={T.mint}
                />
              </View>
              <Text style={styles.tileTitle}>{t.title}</Text>
              <Text style={styles.tileSub}>{t.subtitle}</Text>
            </Pressable>
          ))}
        </View>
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
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    paddingTop: 4,
  },
  backWrap: {
    minWidth: 80,
  },
  back: {
    fontSize: 16,
    fontWeight: "600",
    color: T.textSoft,
  },
  tabsLink: {
    fontSize: 15,
    fontWeight: "700",
    color: T.mintDark,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: T.text,
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: "500",
    color: T.textSoft,
    lineHeight: 22,
    marginBottom: 16,
  },
  encouragement: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: T.mintSoft,
    padding: 14,
    borderRadius: T.radiusMd,
    borderWidth: 1,
    borderColor: T.mintMuted,
    marginBottom: 22,
  },
  encouragementText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
    color: T.mintDark,
    lineHeight: 20,
    fontStyle: "italic",
  },
  grid: {
    gap: 12,
  },
  tile: {
    backgroundColor: T.backgroundElevated,
    borderRadius: T.radiusLg,
    borderWidth: 1,
    borderColor: T.border,
    padding: 16,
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
  tilePressed: {
    opacity: 0.94,
    transform: [{ scale: 0.995 }],
  },
  tileIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: T.mintSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  tileTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: T.text,
    marginBottom: 4,
  },
  tileSub: {
    fontSize: 14,
    fontWeight: "500",
    color: T.textSoft,
    lineHeight: 20,
  },
});

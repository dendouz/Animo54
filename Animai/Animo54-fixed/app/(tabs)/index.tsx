import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Image,
  ScrollView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, type Href } from "expo-router";
import { ONBOARDING_THEME as T } from "@/components/onboarding/onboardingTheme";

export default function HomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView
      style={styles.screen}
      edges={["top", "left", "right"]}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.brand}>Animo54</Text>
        <Text style={styles.mainTitle}>Votre espace chien</Text>
        <Text style={styles.subText}>
          Retrouvez l'accompagnement quotidien : gestes immédiats,
          ressenti, journal court.
        </Text>

        <View style={styles.imageContainer}>
          <Image
            source={require("../../assets/images/login-dog.png")}
            style={styles.heroImage}
            resizeMode="contain"
          />
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.primaryCta,
            pressed && styles.primaryCtaPressed,
          ]}
          onPress={() =>
            router.push("/companion" as Href)
          }
        >
          <Text style={styles.primaryCtaLabel}>
            Ouvrir l'accompagnement
          </Text>
          <Text style={styles.primaryCtaHint}>
            Que faire maintenant, journal, ressenti…
          </Text>
        </Pressable>

        <Pressable
          style={styles.secondary}
          onPress={() =>
            router.push("/onboarding" as Href)
          }
        >
          <Text style={styles.secondaryLabel}>
            Reprendre ou refaire l'évaluation
          </Text>
        </Pressable>

        <Pressable
          style={styles.secondary}
          onPress={() => router.push("/auth" as Href)}
        >
          <Text style={styles.secondaryLabel}>
            Connexion / créer un compte
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: T.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
    paddingHorizontal: 22,
  },
  brand: {
    fontSize: 13,
    fontWeight: "800",
    color: T.mint,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 8,
    marginTop: 8,
  },
  mainTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: T.text,
    letterSpacing: -0.5,
    lineHeight: 34,
    marginBottom: 10,
  },
  subText: {
    fontSize: 15,
    fontWeight: "500",
    color: T.textSoft,
    lineHeight: 22,
    marginBottom: 20,
    maxWidth: 360,
  },
  imageContainer: {
    width: "100%",
    height: 220,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  heroImage: {
    width: "100%",
    height: 220,
  },
  primaryCta: {
    width: "100%",
    backgroundColor: T.mint,
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderRadius: T.radiusLg,
    marginBottom: 12,
    ...Platform.select({
      ios: {
        shadowColor: T.mintDark,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.28,
        shadowRadius: 12,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  primaryCtaPressed: {
    opacity: 0.94,
    transform: [{ scale: 0.99 }],
  },
  primaryCtaLabel: {
    color: T.white,
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 4,
  },
  primaryCtaHint: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 13,
    fontWeight: "600",
  },
  secondary: {
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: "center",
  },
  secondaryLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: T.mintDark,
  },
});

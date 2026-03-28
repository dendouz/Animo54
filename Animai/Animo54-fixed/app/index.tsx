import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Image,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, type Href } from "expo-router";

const PALETTE = {
  screen: "#EDE6DE",
  title: "#3E3429",
  body: "#5A5045",
  button: "#5C4A3D",
  buttonText: "#F8F4EE",
  link: "#5C4A3D",
};

/** Landing d'introduction au lancement — avant la page Apple / Google / Email (`/auth`). */
export default function LandingScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topSection}>
          <Text style={styles.logo}>Animo</Text>
          <Text style={styles.mainTitle}>
            Commencez à personnaliser Animo
          </Text>
          <Text style={styles.subText}>
            Répondez à quelques questions pour qu'Animo s'adapte à vous et à
            votre chien.
          </Text>
          <View style={styles.imageContainer}>
            <Image
              source={require("../assets/images/login-dog.png")}
              style={styles.heroImage}
              resizeMode="contain"
            />
          </View>
        </View>

        <View style={styles.bottomSection}>
          <Pressable
            style={styles.cta}
            onPress={() => router.push("/auth" as Href)}
          >
            <Text style={styles.ctaLabel}>Commencer</Text>
          </Pressable>

          <Pressable
            style={styles.secondary}
            onPress={() => router.push("/login" as Href)}
          >
            <Text style={styles.secondaryLabel}>Se connecter</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#EDD9BC",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: "#EDD9BC",
    paddingBottom: 40,
  },
  topSection: {
    width: "100%",
    alignItems: "center",
    paddingTop: 24,
    paddingBottom: 12,
    paddingHorizontal: 20,
  },
  logo: {
    fontSize: 22,
    fontWeight: "800",
    color: PALETTE.title,
    letterSpacing: -0.3,
    marginBottom: 16,
  },
  mainTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: PALETTE.title,
    textAlign: "center",
    lineHeight: 32,
    marginBottom: 14,
    paddingHorizontal: 8,
  },
  subText: {
    fontSize: 15,
    fontWeight: "400",
    color: PALETTE.body,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 24,
    maxWidth: 340,
    paddingHorizontal: 8,
  },
  imageContainer: {
    width: "100%",
    height: 280,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EDD9BC",
  },
  heroImage: {
    width: "100%",
    height: 280,
  },
  bottomSection: {
    width: "100%",
    paddingHorizontal: 24,
    paddingTop: 20,
    alignItems: "center",
    maxWidth: 400,
    alignSelf: "center",
  },
  cta: {
    width: "100%",
    backgroundColor: PALETTE.button,
    paddingVertical: 18,
    borderRadius: 999,
    alignItems: "center",
    marginBottom: 20,
    shadowColor: "#2C2419",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  ctaLabel: {
    color: PALETTE.buttonText,
    fontSize: 17,
    fontWeight: "700",
  },
  secondary: {
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  secondaryLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: PALETTE.link,
  },
});

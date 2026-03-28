import {
  View,
  Text,
  StyleSheet,
  Pressable,
  SafeAreaView,
  ScrollView,
  Image,
  ActivityIndicator,
  Platform,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useState, useEffect } from "react";
import * as WebBrowser from "expo-web-browser";
import * as AuthSession from "expo-auth-session";
import {
  makeRedirectUri,
  useAuthRequest,
  useAutoDiscovery,
} from "expo-auth-session";
import * as AppleAuthentication from "expo-apple-authentication";
import Constants from "expo-constants";
import { setOAuthSession } from "@/lib/auth-store";

// Ferme la session navigateur au retour du redirect OAuth (obligatoire pour que le flow se termine correctement).
WebBrowser.maybeCompleteAuthSession();

const COLORS = {
  mint: "#2D8B6F",
  mintLight: "#7ED6B2",
  beige: "#F5F2EA",
  background: "#FAFAF8",
  text: "#1F2937",
  textSoft: "#6B7280",
  white: "#FFFFFF",
};

// Client ID Google : lu depuis app.config.js (extra) ou .env.
const GOOGLE_WEB_CLIENT_ID =
  Constants.expoConfig?.extra?.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ??
  process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ??
  "";

// Mode test : session mock + redirection directe vers /(tabs), sans OAuth (pratique sans Mac/dev build).
const USE_GOOGLE_MOCK =
  Constants.expoConfig?.extra?.EXPO_PUBLIC_USE_GOOGLE_MOCK === true ||
  process.env.EXPO_PUBLIC_USE_GOOGLE_MOCK === "true" ||
  process.env.EXPO_PUBLIC_USE_GOOGLE_MOCK === "1";

export default function AuthScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState<"google" | "apple" | null>(null);
  const [appleAvailable, setAppleAvailable] = useState<boolean | null>(null);

  const discovery = useAutoDiscovery("https://accounts.google.com");

  // Redirect URI exact pour Google Cloud Console. Sur natif : animo54://auth (scheme dans app.config.js).
  const redirectUri =
    Platform.OS === "web"
      ? makeRedirectUri({ scheme: "animo54", path: "auth" })
      : "animo54://auth";

  const [request, response, promptAsync] = useAuthRequest(
    {
      clientId: GOOGLE_WEB_CLIENT_ID,
      scopes: ["openid", "email", "profile"],
      redirectUri,
    },
    discovery ?? null
  );

  // Vérifier si Sign in with Apple est disponible (iOS uniquement).
  useEffect(() => {
    if (Platform.OS === "ios") {
      AppleAuthentication.isAvailableAsync().then(setAppleAvailable);
    } else {
      setAppleAvailable(false);
    }
  }, []);

  // Réinitialiser le loading si l'utilisateur annule le flux Google.
  useEffect(() => {
    if (response && response.type !== "success" && response.type !== "locked") {
      setLoading((prev) => (prev === "google" ? null : prev));
    }
  }, [response]);

  // Une fois le redirect Google revenu, traiter le succès et naviguer.
  useEffect(() => {
    if (!response || response.type !== "success") return;

    const run = async () => {
      setLoading("google");
      try {
        const params = response.params as Record<string, string>;
        let email = "";

        if (params.access_token && discovery?.userInfoEndpoint) {
          const userInfo = await AuthSession.fetchUserInfoAsync(
            { accessToken: params.access_token },
            discovery
          );
          email =
            (userInfo as { email?: string }).email ??
            (userInfo as { sub?: string }).sub ??
            "";
        }

        if (!email && params.id_token) {
          try {
            const payload = JSON.parse(
              atob(params.id_token.split(".")[1] ?? "")
            ) as { email?: string; sub?: string };
            email = payload.email ?? payload.sub ?? "google-user";
          } catch {
            email = "google-user";
          }
        }

        if (!email && params.code) {
          email = "google-user";
        }

        if (email) {
          await setOAuthSession("google", email);
          router.replace("/onboarding");
        }
      } catch (e) {
        console.error("Google auth error:", e);
        Alert.alert(
          "Erreur de connexion",
          "Impossible de finaliser la connexion Google. Vérifiez le Client ID et les redirect URI."
        );
      } finally {
        setLoading(null);
      }
    };

    run();
  }, [response, discovery, router]);

  const handleGooglePress = async () => {
    if (USE_GOOGLE_MOCK) {
      setLoading("google");
      try {
        await setOAuthSession("google", "test@gmail.com");
        router.replace("/onboarding");
      } finally {
        setLoading(null);
      }
      return;
    }

    if (!request) return;

    setLoading("google");
    try {
      await promptAsync();
      if (response?.type !== "success") {
        setLoading(null);
      }
    } catch (e) {
      console.error("Google prompt error:", e);
      setLoading(null);
      if ((e as { code?: string })?.code !== "ERR_REQUEST_CANCELED") {
        Alert.alert("Erreur", "La connexion Google a échoué.");
      }
    }
  };

  const handleApplePress = async () => {
    if (Platform.OS !== "ios" || appleAvailable !== true) {
      Alert.alert(
        "Non disponible",
        "Connexion avec Apple est disponible sur iOS uniquement."
      );
      return;
    }

    setLoading("apple");
    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });

      const email =
        credential.email ??
        (credential.fullName?.givenName
          ? `${credential.fullName.givenName}@privaterelay.appleid.com`
          : null) ??
        `apple-${credential.user}`;

      await setOAuthSession("apple", email);
      router.replace("/onboarding");
    } catch (e: unknown) {
      const err = e as { code?: string };
      if (err?.code === "ERR_REQUEST_CANCELED") {
        // Utilisateur a annulé : ne rien afficher.
      } else {
        console.error("Apple auth error:", e);
        Alert.alert("Erreur", "La connexion Apple a échoué.");
      }
    } finally {
      setLoading(null);
    }
  };

  const googleReady = USE_GOOGLE_MOCK || (!!request && !!GOOGLE_WEB_CLIENT_ID);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
          hitSlop={12}
        >
          <Text style={styles.backButtonText}>← Retour</Text>
        </Pressable>

        <View style={styles.hero}>
          <View style={styles.imageContainer}>
            <Image
              source={require("../assets/images/login-dog.png")}
              style={styles.heroImage}
              resizeMode="contain"
            />
          </View>

          <Text style={styles.brandTitle}>Animo54</Text>

          <Text style={styles.heroLead}>
            Comprendre ce qu'il exprime. Avancer dans le quotidien.
          </Text>

          <Text style={styles.heroSubtitle}>
            Des pistes claires, pas du blabla : ce qui se passe, pourquoi c'est
            fréquent, quoi essayer pas à pas.
          </Text>

          <View style={styles.promiseRow}>
            <Text style={styles.promiseItem}>· Moins seul·e</Text>
            <Text style={styles.promiseItem}>· Gestes concrets</Text>
            <Text style={styles.promiseItem}>· À votre rythme</Text>
          </View>
        </View>

        <View style={styles.actions}>
          {/* Ouvre le flow OAuth Google (navigateur → animo54://auth), pas de redirection vers /login. */}
          <Pressable
            style={[
              styles.googleButton,
              (!googleReady || loading) && styles.buttonDisabled,
            ]}
            onPress={handleGooglePress}
            disabled={!googleReady || !!loading}
          >
            {loading === "google" ? (
              <ActivityIndicator color={COLORS.text} />
            ) : (
              <Text style={styles.googleText}>Continuer avec Google</Text>
            )}
          </Pressable>

          {USE_GOOGLE_MOCK && (
            <Text style={styles.hint}>
              Mode test : connexion mock (sans OAuth).
            </Text>
          )}

          {!USE_GOOGLE_MOCK && !GOOGLE_WEB_CLIENT_ID && (
            <Text style={styles.hint}>
              Définir EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID pour activer Google.
            </Text>
          )}

          {appleAvailable === true && (
            <Pressable
              style={[
                styles.appleButton,
                !!loading && styles.buttonDisabled,
              ]}
              onPress={handleApplePress}
              disabled={!!loading}
            >
              {loading === "apple" ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <Text style={styles.appleText}>Continuer avec Apple</Text>
              )}
            </Pressable>
          )}

          {appleAvailable === false && Platform.OS === "ios" && (
            <Text style={styles.hint}>
              Connexion Apple non disponible sur cet appareil.
            </Text>
          )}

          <Pressable
            style={styles.emailButton}
            onPress={() => router.push("/login")}
          >
            <Text style={styles.emailText}>Continuer avec Email</Text>
          </Pressable>

          <Pressable
            style={styles.haveAccountLink}
            onPress={() => router.push("/login")}
          >
            <Text style={styles.haveAccountText}>J'ai déjà un compte</Text>
          </Pressable>
        </View>

        <Text style={styles.footer}>
          En continuant vous acceptez les conditions d'utilisation.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 40,
    alignItems: "center",
  },
  backButton: {
    alignSelf: "flex-start",
    paddingVertical: 8,
    paddingHorizontal: 4,
    marginBottom: 8,
    zIndex: 10,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.mint,
  },
  hero: {
    alignItems: "center",
    marginBottom: 36,
  },
  brandTitle: {
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
    color: COLORS.text,
    marginBottom: 10,
  },
  heroLead: {
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.text,
    textAlign: "center",
    paddingHorizontal: 12,
    lineHeight: 26,
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 15,
    color: COLORS.textSoft,
    textAlign: "center",
    marginBottom: 16,
    paddingHorizontal: 8,
    lineHeight: 22,
    fontWeight: "500",
  },
  promiseRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
    marginBottom: 12,
    paddingHorizontal: 8,
  },
  promiseItem: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.mint,
  },
  imageContainer: {
    width: 240,
    height: 200,
    marginBottom: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  heroImage: {
    width: 240,
    height: 200,
  },
  actions: {
    width: "100%",
    maxWidth: 360,
    gap: 14,
    alignItems: "center",
  },
  googleButton: {
    width: "100%",
    backgroundColor: COLORS.white,
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 20,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E8E6E3",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  googleText: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.text,
  },
  appleButton: {
    width: "100%",
    backgroundColor: "#111827",
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  appleText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "600",
  },
  emailButton: {
    width: "100%",
    backgroundColor: COLORS.mint,
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 20,
    alignItems: "center",
    shadowColor: COLORS.mint,
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  emailText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "600",
  },
  haveAccountLink: {
    marginTop: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  haveAccountText: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.mint,
  },
  hint: {
    fontSize: 12,
    color: COLORS.textSoft,
    textAlign: "center",
    marginTop: -4,
  },
  footer: {
    marginTop: 28,
    textAlign: "center",
    color: "#9CA3AF",
    fontSize: 12,
    lineHeight: 18,
    paddingHorizontal: 16,
  },
});

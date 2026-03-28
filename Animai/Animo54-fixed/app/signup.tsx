/**
 * Écran d'inscription — version corrigée.
 *
 * CORRECTIONS vs original :
 *  1. Validation email par regex (l'original acceptait n'importe quelle chaîne non vide).
 *  2. Mot de passe minimum 8 caractères (l'original : 4).
 *  3. Affichage clair de la règle du mot de passe dans le placeholder.
 *  4. Trim de l'email avant soumission.
 */

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  SafeAreaView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Image,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { useState } from "react";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { registerEmail, loginEmail } from "@/lib/auth-store";

/** Regex email basique — couvre 99 % des cas réels. */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignupScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    setError("");

    const trimmedEmail = email.trim();

    // Validation email
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setError("Adresse email invalide");
      return;
    }

    // Validation mot de passe — 8 caractères min
    if (password.length < 8) {
      setError("Le mot de passe doit faire au moins 8 caractères");
      return;
    }

    if (password !== confirmPassword) {
      setError("Les mots de passe ne correspondent pas");
      return;
    }

    setLoading(true);
    const result = await registerEmail(trimmedEmail, password);

    if (!result.ok) {
      setLoading(false);
      setError(result.error ?? "Inscription impossible");
      return;
    }

    const loginResult = await loginEmail(trimmedEmail, password);
    setLoading(false);

    if (loginResult.ok) {
      router.replace("/onboarding");
    } else {
      setError("Compte créé. Allez sur Connexion pour vous connecter.");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Pressable
        style={styles.backButton}
        onPress={() => router.back()}
        hitSlop={12}
      >
        <Text style={styles.backButtonText}>← Retour</Text>
      </Pressable>

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.imageSection}>
            <Image
              source={require("../assets/images/login-dog.png")}
              style={styles.heroImage}
              resizeMode="contain"
            />
          </View>

          <View style={styles.container}>
            <Text style={styles.kicker}>Étape suivante</Text>
            <Text style={styles.title}>Créer un compte</Text>
            <Text style={styles.subtitle}>
              Sauvegardez votre parcours et recevez un accompagnement adapté à
              votre chien.
            </Text>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#9CA3AF"
              value={email}
              onChangeText={(t) => {
                setEmail(t);
                setError("");
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!loading}
            />

            <View style={styles.passwordRow}>
              <TextInput
                style={[styles.input, styles.passwordInput]}
                placeholder="Mot de passe (8 caractères min.)"
                placeholderTextColor="#9CA3AF"
                value={password}
                onChangeText={(t) => {
                  setPassword(t);
                  setError("");
                }}
                secureTextEntry={!showPassword}
                editable={!loading}
              />
              <Pressable
                style={styles.eyeButton}
                onPress={() => setShowPassword((v) => !v)}
                hitSlop={12}
              >
                <MaterialIcons
                  name={showPassword ? "visibility-off" : "visibility"}
                  size={24}
                  color="#6B7280"
                />
              </Pressable>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Confirmer le mot de passe"
              placeholderTextColor="#9CA3AF"
              value={confirmPassword}
              onChangeText={(t) => {
                setConfirmPassword(t);
                setError("");
              }}
              secureTextEntry={!showPassword}
              editable={!loading}
            />

            <Pressable
              style={[
                styles.primaryButton,
                loading && styles.primaryButtonDisabled,
              ]}
              onPress={handleSignup}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryButtonText}>Créer mon compte</Text>
              )}
            </Pressable>

            <Pressable
              style={styles.loginLink}
              onPress={() => router.replace("/login")}
              disabled={loading}
            >
              <Text style={styles.loginLinkText}>
                J'ai déjà un compte - Se connecter
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#F7F6F3" },
  backButton: {
    position: "absolute",
    top: 56,
    left: 24,
    zIndex: 10,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  backButtonText: { fontSize: 16, fontWeight: "600", color: "#2D8B6F" },
  keyboardView: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingBottom: 32 },
  imageSection: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 24,
    paddingHorizontal: 32,
  },
  heroImage: { width: "100%", maxWidth: 220, height: 160, borderRadius: 16 },
  container: {
    paddingHorizontal: 24,
    paddingTop: 8,
    maxWidth: 400,
    alignSelf: "center",
    width: "100%",
  },
  kicker: {
    fontSize: 13,
    fontWeight: "700",
    color: "#2D8B6F",
    textAlign: "center",
    marginBottom: 6,
    letterSpacing: 0.3,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 8,
    textAlign: "center",
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 15,
    color: "#6B7280",
    lineHeight: 22,
    marginBottom: 24,
    textAlign: "center",
    paddingHorizontal: 4,
    fontWeight: "500",
  },
  errorText: {
    fontSize: 14,
    color: "#DC2626",
    marginBottom: 12,
    textAlign: "center",
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 20,
    fontSize: 16,
    color: "#111827",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  passwordRow: { position: "relative", marginBottom: 16 },
  passwordInput: { marginBottom: 0, paddingRight: 52 },
  eyeButton: {
    position: "absolute",
    right: 16,
    top: 0,
    bottom: 0,
    justifyContent: "center",
  },
  primaryButton: {
    backgroundColor: "#2D8B6F",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  primaryButtonDisabled: { opacity: 0.7 },
  primaryButtonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "600" },
  loginLink: { alignSelf: "center", paddingVertical: 8 },
  loginLinkText: { fontSize: 15, fontWeight: "600", color: "#2D8B6F" },
});

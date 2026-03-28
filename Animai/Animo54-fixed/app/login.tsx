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
import { loginEmail } from "@/lib/auth-store";

const MINT = "#2D8B6F";
const BG = "#F7F6F3";

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setError("");
    setLoading(true);
    const result = await loginEmail(email, password);
    setLoading(false);
    if (result.ok) {
      router.replace("/onboarding");
    } else {
      setError(result.error ?? "Connexion impossible");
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
            <Text style={styles.kicker}>Content de vous revoir</Text>
            <Text style={styles.title}>Connexion</Text>
            <Text style={styles.subtitle}>
              Retrouvez votre parcours et les conseils adaptés à votre chien.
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
                placeholder="Mot de passe"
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

            <Pressable
              style={[
                styles.primaryButton,
                loading && styles.primaryButtonDisabled,
              ]}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryButtonText}>Me connecter</Text>
              )}
            </Pressable>

            <Pressable
              style={styles.signupLink}
              onPress={() => router.push("/signup")}
              disabled={loading}
            >
              <Text style={styles.signupLinkText}>Créer un compte</Text>
            </Pressable>

            <Pressable style={styles.forgotLink} onPress={() => {}}>
              <Text style={styles.forgotLinkText}>Mot de passe oublié ?</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: BG,
  },
  backButton: {
    position: "absolute",
    top: 56,
    left: 24,
    zIndex: 10,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: MINT,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 32,
  },
  imageSection: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 20,
    paddingHorizontal: 32,
  },
  heroImage: {
    width: "100%",
    maxWidth: 200,
    height: 140,
    borderRadius: 20,
  },
  container: {
    paddingHorizontal: 24,
    paddingTop: 4,
    maxWidth: 400,
    alignSelf: "center",
    width: "100%",
  },
  kicker: {
    fontSize: 13,
    fontWeight: "700",
    color: MINT,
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
    borderColor: "#E8E6E1",
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 18,
    fontSize: 16,
    color: "#111827",
    marginBottom: 14,
  },
  passwordRow: {
    position: "relative",
    marginBottom: 14,
  },
  passwordInput: {
    marginBottom: 0,
    paddingRight: 52,
  },
  eyeButton: {
    position: "absolute",
    right: 16,
    top: 0,
    bottom: 0,
    justifyContent: "center",
  },
  primaryButton: {
    backgroundColor: MINT,
    paddingVertical: 17,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 8,
    marginBottom: 12,
    shadowColor: MINT,
    shadowOpacity: 0.28,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  primaryButtonDisabled: {
    opacity: 0.7,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
  },
  signupLink: {
    alignSelf: "center",
    paddingVertical: 8,
    marginBottom: 8,
  },
  signupLinkText: {
    fontSize: 15,
    fontWeight: "700",
    color: MINT,
  },
  forgotLink: {
    alignSelf: "center",
    paddingVertical: 8,
  },
  forgotLinkText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6B7280",
  },
});

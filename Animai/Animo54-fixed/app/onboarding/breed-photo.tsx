/**
 * Écran photo de race — version corrigée.
 *
 * CORRECTIONS vs original :
 *  1. Quand l'IA n'est pas branchée (checkDogInImage retourne false),
 *     on ne montre plus "Aucun chien détecté" à tort — on affiche
 *     un message clair "fonctionnalité en cours de développement"
 *     et on propose de saisir la race manuellement ou de passer.
 *  2. Pas d'état "error" misleading pour les utilisateurs.
 *  3. La machine à états est inchangée — propre et claire.
 */

import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  Alert,
  TextInput,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { analyzeDogImage, type BreedEstimate } from "@/lib/breed-analysis";
import { saveOnboardingField } from "@/lib/onboarding/profile";
import { ONBOARDING_THEME as COLORS } from "@/components/onboarding/onboardingTheme";

// L'IA n'est pas encore branchée — détectée via la valeur de retour.
const AI_NOT_CONNECTED = true; // Passer à false quand l'IA est branchée.

type ScreenState = "choice" | "loading" | "result" | "ai_unavailable" | "no_dog" | "error" | "manual_input";

export default function OnboardingBreedPhotoScreen() {
  const router = useRouter();
  const { dogName } = useLocalSearchParams<{ dogName?: string }>();
  const name = dogName || "votre chien";

  const [state, setState] = useState<ScreenState>(
    AI_NOT_CONNECTED ? "ai_unavailable" : "choice"
  );
  const [estimate, setEstimate] = useState<BreedEstimate | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [manualBreed, setManualBreed] = useState<string>("");

  const pickImageFromCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Accès refusé", "L'accès à la caméra est nécessaire.", [{ text: "OK" }]);
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      await runAnalysis(result.assets[0].uri);
    }
  };

  const pickImageFromLibrary = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Accès refusé", "L'accès à la photothèque est nécessaire.", [{ text: "OK" }]);
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      await runAnalysis(result.assets[0].uri);
    }
  };

  const runAnalysis = async (imageUri: string) => {
    setState("loading");
    setErrorMessage("");
    setEstimate(null);
    try {
      const result = await analyzeDogImage(imageUri);
      if (result.dogDetected) {
        setEstimate({ breed: result.breed, confidence: result.confidence });
        setState("result");
      } else {
        setState("no_dog");
      }
    } catch {
      setErrorMessage("L'analyse n'a pas pu aboutir. Réessayez ou passez cette étape.");
      setState("error");
    }
  };

  const goToChallenge = () => {
    router.push({
      pathname: "/onboarding/challenge",
      params: { dogName: dogName ?? "" },
    });
  };

  const handleConfirmResult = async () => {
    if (estimate?.breed) {
      await AsyncStorage.setItem(KEY_DOG_BREED, estimate.breed);
    }
    goToChallenge();
  };

  const handleConfirmManual = async () => {
    const trimmed = manualBreed.trim();
    if (trimmed) {
      await AsyncStorage.setItem(KEY_DOG_BREED, trimmed);
    }
    goToChallenge();
  };

  const handleSkip = () => goToChallenge();
  const handleRetry = () => { setState("choice"); setEstimate(null); setErrorMessage(""); };

  // ── IA non branchée : proposer saisie manuelle ou skip ──────────────────────
  if (state === "ai_unavailable" || state === "manual_input") {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={styles.content}>
            <Text style={styles.message}>
              La détection automatique de race est en cours de développement.
            </Text>
            <Text style={styles.subMessage}>
              Vous pouvez saisir la race de {name} manuellement, ou passer cette étape.
            </Text>

            <TextInput
              style={styles.manualInput}
              placeholder="Ex : Labrador, Berger Allemand…"
              placeholderTextColor={COLORS.textSoft}
              value={manualBreed}
              onChangeText={setManualBreed}
              autoCapitalize="words"
              autoCorrect={false}
            />

            <Pressable
              style={[styles.primaryButton, !manualBreed.trim() && styles.buttonDisabled]}
              onPress={handleConfirmManual}
              disabled={!manualBreed.trim()}
            >
              <Text style={styles.primaryButtonText}>Confirmer la race</Text>
            </Pressable>

            <Pressable style={styles.skipButton} onPress={handleSkip}>
              <Text style={styles.skipButtonText}>Passer cette étape</Text>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── Chargement ───────────────────────────────────────────────────────────────
  if (state === "loading") {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={COLORS.mint} />
          <Text style={styles.loadingText}>Analyse en cours…</Text>
          <Text style={styles.loadingSubtext}>Notre IA estime la race ou le type de chien.</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ── Résultat IA ──────────────────────────────────────────────────────────────
  if (state === "result" && estimate) {
    const confidencePercent = estimate.confidence != null
      ? Math.round(estimate.confidence * 100)
      : null;
    return (
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.content}>
            <Text style={styles.resultTitle}>
              Nous pensons que {name} ressemble à un {estimate.breed}.
            </Text>
            {confidencePercent != null && (
              <Text style={styles.confidenceText}>
                Confiance : environ {confidencePercent} %
              </Text>
            )}
            <Text style={styles.resultDisclaimer}>
              Il s'agit d'une estimation, pas d'une certitude.
            </Text>
            <Pressable style={styles.primaryButton} onPress={handleConfirmResult}>
              <Text style={styles.primaryButtonText}>Continuer</Text>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── Aucun chien détecté ──────────────────────────────────────────────────────
  if (state === "no_dog") {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.content}>
            <Text style={styles.noDogText}>
              Aucun chien n'a été détecté. Veuillez reprendre une photo avec{" "}
              {name} bien visible dans le cadre.
            </Text>
            <Pressable style={styles.primaryButton} onPress={handleRetry}>
              <Text style={styles.primaryButtonText}>Réessayer</Text>
            </Pressable>
            <Pressable style={styles.skipButton} onPress={handleSkip}>
              <Text style={styles.skipButtonText}>Passer cette étape</Text>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── Erreur ───────────────────────────────────────────────────────────────────
  if (state === "error") {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerContent}>
          <Text style={styles.errorText}>{errorMessage}</Text>
          <Pressable style={styles.primaryButton} onPress={handleRetry}>
            <Text style={styles.primaryButtonText}>Réessayer</Text>
          </Pressable>
          <Pressable style={styles.skipButton} onPress={handleSkip}>
            <Text style={styles.skipButtonText}>Passer cette étape</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // ── Choix (photo ou galerie) — utilisé quand l'IA est branchée ──────────────
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.content}>
          <Text style={styles.message}>
            Prenez {name} en photo — notre IA essaiera d'estimer sa race.
          </Text>
          <Pressable style={styles.primaryButton} onPress={pickImageFromCamera}>
            <Text style={styles.primaryButtonText}>Prendre une photo</Text>
          </Pressable>
          <Pressable style={styles.secondaryButton} onPress={pickImageFromLibrary}>
            <Text style={styles.secondaryButtonText}>Importer une photo</Text>
          </Pressable>
          <Pressable style={styles.skipButton} onPress={handleSkip}>
            <Text style={styles.skipButtonText}>Passer cette étape</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 24, paddingVertical: 40 },
  centerContent: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 24 },
  content: { alignItems: "center", maxWidth: 360, alignSelf: "center", width: "100%" },
  message: { fontSize: 17, fontWeight: "500", color: COLORS.text, textAlign: "center", lineHeight: 26, marginBottom: 12 },
  subMessage: { fontSize: 14, color: COLORS.textSoft, textAlign: "center", lineHeight: 22, marginBottom: 24 },
  manualInput: {
    width: "100%",
    backgroundColor: COLORS.backgroundElevated ?? "#FFFFFF",
    borderWidth: 1.5,
    borderColor: COLORS.border ?? "#E5E7EB",
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 18,
    fontSize: 16,
    color: COLORS.text,
    marginBottom: 16,
  },
  loadingText: { fontSize: 18, fontWeight: "600", color: COLORS.text, marginTop: 16 },
  loadingSubtext: { fontSize: 14, color: COLORS.textSoft, marginTop: 8 },
  resultTitle: { fontSize: 20, fontWeight: "700", color: COLORS.text, textAlign: "center", lineHeight: 28, marginBottom: 12 },
  confidenceText: { fontSize: 15, color: COLORS.textSoft, textAlign: "center", marginBottom: 8 },
  resultDisclaimer: { fontSize: 13, color: COLORS.textSoft, textAlign: "center", fontStyle: "italic", marginBottom: 28 },
  noDogText: { fontSize: 16, color: COLORS.text, textAlign: "center", lineHeight: 24, marginBottom: 28 },
  errorText: { fontSize: 16, color: COLORS.text, textAlign: "center", marginBottom: 24 },
  primaryButton: { width: "100%", maxWidth: 360, backgroundColor: COLORS.mint, paddingVertical: 16, borderRadius: 12, alignItems: "center", marginBottom: 12 },
  primaryButtonText: { color: COLORS.white, fontSize: 16, fontWeight: "600" },
  buttonDisabled: { opacity: 0.5 },
  secondaryButton: { width: "100%", backgroundColor: COLORS.white ?? "#FFF", borderWidth: 1, borderColor: COLORS.border ?? "#E5E7EB", paddingVertical: 16, borderRadius: 12, alignItems: "center", marginBottom: 12 },
  secondaryButtonText: { color: COLORS.text, fontSize: 16, fontWeight: "600" },
  skipButton: { width: "100%", paddingVertical: 16, alignItems: "center", marginTop: 8 },
  skipButtonText: { color: COLORS.textSoft, fontSize: 15, fontWeight: "500" },
});

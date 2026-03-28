import {
  Text,
  StyleSheet,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { OnboardingStepLayout } from "@/components/onboarding/OnboardingStepLayout";
import { ONBOARDING_THEME as T } from "@/components/onboarding/onboardingTheme";

const KEY_DOG_NAME = "@animo54/dog_name";

export default function OnboardingDogNameScreen() {
  const router = useRouter();
  const [dogName, setDogName] = useState("");
  const trimmed = dogName.trim();

  const handleContinue = async () => {
    if (!trimmed) return;
    await AsyncStorage.setItem(KEY_DOG_NAME, trimmed);
    router.replace({
      pathname: "/onboarding/age",
      params: { dogName: trimmed },
    });
  };

  return (
    <OnboardingStepLayout
      stepProgress={{ current: 1, total: 15 }}
      hero="paw"
      showTagline
      title="Il s'appelle comment ?"
      subtitle="Comme vous l'appelez tous les jours — on l'utilisera avec vous."
      reassuranceStyle="inline"
      reassurance="C'est le début du fil qui relie tout le reste."
      continueDisabled={!trimmed}
      continueLabel="Continuer"
      onContinue={handleContinue}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 8 : 0}
      >
        <Text style={styles.fieldLabel}>Prénom</Text>
        <TextInput
          style={styles.input}
          placeholder="Max, Bella…"
          placeholderTextColor={T.textMuted}
          value={dogName}
          onChangeText={setDogName}
          autoCapitalize="words"
          autoCorrect={false}
          editable
        />
      </KeyboardAvoidingView>
    </OnboardingStepLayout>
  );
}

const styles = StyleSheet.create({
  fieldLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: T.textSoft,
    marginBottom: 8,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  input: {
    width: "100%",
    backgroundColor: T.backgroundElevated,
    borderWidth: 1.5,
    borderColor: T.border,
    borderRadius: T.radiusLg,
    paddingVertical: 18,
    paddingHorizontal: 18,
    fontSize: 18,
    fontWeight: "700",
    color: T.text,
  },
});

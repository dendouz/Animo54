import { useState, useEffect } from "react";
import { View, Text, StyleSheet, Pressable, Platform } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { OnboardingStepLayout } from "@/components/onboarding/OnboardingStepLayout";
import { ONBOARDING_THEME as T } from "@/components/onboarding/onboardingTheme";

const KEY_DOG_NAME = "@animo54/dog_name";

type Choice = "yes" | "unsure" | "no";

export default function OnboardingBreedScreen() {
  const router = useRouter();
  const { dogName: paramName } = useLocalSearchParams<{ dogName?: string }>();
  const [name, setName] = useState<string | null>(paramName ?? null);

  useEffect(() => {
    if (paramName) return;
    AsyncStorage.getItem(KEY_DOG_NAME).then(setName);
  }, [paramName]);

  const handleChoice = (choice: Choice) => {
    const n = name ?? "";
    if (choice === "yes") {
      router.push({
        pathname: "/onboarding/breed-search",
        params: { dogName: n },
      });
    } else {
      router.push({
        pathname: "/onboarding/breed-photo",
        params: { dogName: n },
      });
    }
  };

  if (name === null) {
    return (
      <OnboardingStepLayout
        stepProgress={{ current: 3, total: 15 }}
        hero="paw"
        title="Un instant…"
        subtitle="On charge son prénom."
        reassurance=""
        onBack={() => router.back()}
        showFooter={false}
        continueDisabled
        onContinue={() => {}}
      >
        <Text style={styles.loadingHint}>Patientez un instant.</Text>
      </OnboardingStepLayout>
    );
  }

  const displayName = name || "votre chien";

  return (
    <OnboardingStepLayout
      stepProgress={{ current: 3, total: 15 }}
      hero="paw"
      title={`La race de ${displayName} ?`}
      subtitle="Une approximation va très bien — ça ajuste les pistes, sans vous enfermer."
      reassurance=""
      onBack={() => router.back()}
      showFooter={false}
      continueDisabled
      onContinue={() => {}}
    >
      <ChoiceRow
        label="Oui, je la connais"
        hint="Recherche rapide dans notre liste"
        onPress={() => handleChoice("yes")}
      />
      <ChoiceRow
        label="Je ne suis pas sûr"
        hint="On peut vous aider à préciser"
        onPress={() => handleChoice("unsure")}
      />
      <ChoiceRow
        label="Non, je ne la connais pas"
        hint="Photo optionnelle pour une estimation"
        onPress={() => handleChoice("no")}
      />
    </OnboardingStepLayout>
  );
}

function ChoiceRow(props: {
  label: string;
  hint: string;
  onPress: () => void;
}) {
  const { label, hint, onPress } = props;
  return (
    <Pressable
      style={({ pressed }) => [
        styles.choice,
        pressed && styles.choicePressed,
      ]}
      onPress={onPress}
      accessibilityRole="button"
    >
      <View style={styles.choiceTextBlock}>
        <Text style={styles.choiceLabel}>{label}</Text>
        <Text style={styles.choiceHint}>{hint}</Text>
      </View>
      <Ionicons
        name="chevron-forward"
        size={22}
        color={T.textMuted}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  loadingHint: {
    textAlign: "center",
    fontSize: 15,
    color: T.textSoft,
    fontWeight: "500",
    marginTop: 8,
  },
  choice: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: T.backgroundElevated,
    borderWidth: 1.5,
    borderColor: T.border,
    borderRadius: T.radiusLg,
    paddingVertical: 18,
    paddingHorizontal: 18,
    marginBottom: 12,
    ...Platform.select({
      ios: {
        shadowColor: T.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 1,
        shadowRadius: 10,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  choicePressed: {
    opacity: 0.94,
    transform: [{ scale: 0.995 }],
  },
  choiceTextBlock: {
    flex: 1,
    paddingRight: 8,
  },
  choiceLabel: {
    fontSize: 17,
    fontWeight: "700",
    color: T.text,
    marginBottom: 4,
  },
  choiceHint: {
    fontSize: 14,
    fontWeight: "500",
    color: T.textSoft,
    lineHeight: 20,
  },
});

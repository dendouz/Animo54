import { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { searchBreeds } from "@/lib/breeds";
import { OnboardingStepLayout } from "@/components/onboarding/OnboardingStepLayout";
import { ONBOARDING_THEME as T } from "@/components/onboarding/onboardingTheme";

const KEY_DOG_BREED = "@animo54/dog_breed";

export default function OnboardingBreedSearchScreen() {
  const router = useRouter();
  const { dogName } = useLocalSearchParams<{ dogName?: string }>();
  const [query, setQuery] = useState("");

  const suggestions = useMemo(() => searchBreeds(query, 15), [query]);

  const handleSelectBreed = async (breed: string) => {
    await AsyncStorage.setItem(KEY_DOG_BREED, breed);
    router.push({
      pathname: "/onboarding/challenge",
      params: { dogName: dogName ?? "" },
    });
  };

  return (
    <OnboardingStepLayout
      stepProgress={{ current: 4, total: 15 }}
      hero="paw"
      title={`Race de ${dogName || "votre chien"}`}
      subtitle="Tapez quelques lettres — choisissez la race la plus proche."
      reassurance=""
      onBack={() => router.back()}
      scrollable={false}
      showFooter={false}
      continueDisabled
      onContinue={() => {}}
    >
      <KeyboardAvoidingView
        style={styles.kb}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 12 : 0}
      >
        <Text style={styles.fieldLabel}>Recherche</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex. Labrador, Berger allemand…"
          placeholderTextColor={T.textMuted}
          value={query}
          onChangeText={setQuery}
          autoCapitalize="words"
          autoCorrect={false}
        />

        {suggestions.length > 0 ? (
          <View style={styles.suggestionsBox}>
            <FlatList
              data={suggestions}
              keyExtractor={(item) => item}
              keyboardShouldPersistTaps="handled"
              style={styles.suggestionsList}
              renderItem={({ item }) => (
                <Pressable
                  style={({ pressed }) => [
                    styles.suggestionItem,
                    pressed && styles.suggestionPressed,
                  ]}
                  onPress={() => handleSelectBreed(item)}
                >
                  <Text style={styles.suggestionText}>{item}</Text>
                </Pressable>
              )}
            />
          </View>
        ) : null}

        {query.length > 0 && suggestions.length === 0 ? (
          <Text style={styles.noResult}>
            Aucune race trouvée pour « {query} »
          </Text>
        ) : null}
      </KeyboardAvoidingView>
    </OnboardingStepLayout>
  );
}

const styles = StyleSheet.create({
  kb: {
    flex: 1,
    minHeight: 0,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: T.textSoft,
    marginBottom: 8,
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  input: {
    width: "100%",
    backgroundColor: T.backgroundElevated,
    borderWidth: 1.5,
    borderColor: T.border,
    borderRadius: T.radiusLg,
    paddingVertical: 16,
    paddingHorizontal: 18,
    fontSize: 17,
    fontWeight: "600",
    color: T.text,
    marginBottom: 14,
  },
  suggestionsBox: {
    flex: 1,
    minHeight: 120,
    backgroundColor: T.backgroundElevated,
    borderRadius: T.radiusLg,
    borderWidth: 1.5,
    borderColor: T.border,
    overflow: "hidden",
  },
  suggestionsList: {
    flex: 1,
  },
  suggestionItem: {
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: T.border,
  },
  suggestionPressed: {
    backgroundColor: T.mintSoft,
  },
  suggestionText: {
    fontSize: 16,
    fontWeight: "600",
    color: T.text,
  },
  noResult: {
    fontSize: 14,
    color: T.textSoft,
    textAlign: "center",
    marginTop: 16,
    fontWeight: "500",
  },
});

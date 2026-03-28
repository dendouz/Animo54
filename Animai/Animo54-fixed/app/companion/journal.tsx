import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Platform,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ONBOARDING_THEME as T } from "@/components/onboarding/onboardingTheme";
import { addJournalEntry, loadJournalEntries } from "@/lib/companion/journal-store";
import type { JournalEntry } from "@/lib/companion/types";

export default function JournalScreen() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [saving, setSaving] = useState(false);

  const refresh = useCallback(() => {
    loadJournalEntries().then(setEntries);
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const save = async () => {
    if (!text.trim()) return;
    setSaving(true);
    try {
      const next = await addJournalEntry(text);
      setEntries(next);
      setText("");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.back()} hitSlop={12} style={styles.backWrap}>
          <Text style={styles.back}>← Retour</Text>
        </Pressable>

        <Text style={styles.title}>Journal express</Text>
        <Text style={styles.subtitle}>
          Une phrase sur la journée ou un moment marquant — sans obligation.
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Ex. Promenade calme ce matin, plus tendu devant la porte…"
          placeholderTextColor={T.textMuted}
          value={text}
          onChangeText={setText}
          multiline
        />

        <Pressable
          style={({ pressed }) => [
            styles.saveBtn,
            (!text.trim() || saving) && styles.saveBtnDisabled,
            pressed && text.trim() && !saving && styles.saveBtnPressed,
          ]}
          onPress={save}
          disabled={!text.trim() || saving}
        >
          {saving ? (
            <ActivityIndicator color={T.white} />
          ) : (
            <Text style={styles.saveBtnText}>Enregistrer</Text>
          )}
        </Pressable>

        <Text style={styles.historyTitle}>Récent</Text>
        {entries.length === 0 ? (
          <Text style={styles.empty}>Vos notes apparaîtront ici.</Text>
        ) : (
          entries.slice(0, 30).map((e) => (
            <View key={e.id} style={styles.card}>
              <Text style={styles.cardDate}>
                {new Date(e.at).toLocaleDateString("fr-FR", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                })}
              </Text>
              <Text style={styles.cardText}>{e.text}</Text>
            </View>
          ))
        )}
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
  backWrap: {
    alignSelf: "flex-start",
    marginBottom: 16,
    paddingVertical: 4,
  },
  back: {
    fontSize: 16,
    fontWeight: "600",
    color: T.textSoft,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: T.text,
    letterSpacing: -0.4,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: "500",
    color: T.textSoft,
    lineHeight: 22,
    marginBottom: 16,
  },
  input: {
    backgroundColor: T.backgroundElevated,
    borderWidth: 1,
    borderColor: T.border,
    borderRadius: T.radiusMd,
    padding: 14,
    fontSize: 15,
    color: T.text,
    minHeight: 100,
    textAlignVertical: "top",
    marginBottom: 12,
  },
  saveBtn: {
    backgroundColor: T.mint,
    paddingVertical: 16,
    borderRadius: T.radiusMd,
    alignItems: "center",
    marginBottom: 24,
    ...Platform.select({
      ios: {
        shadowColor: T.mintDark,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  saveBtnPressed: {
    opacity: 0.92,
  },
  saveBtnDisabled: {
    opacity: 0.45,
  },
  saveBtnText: {
    color: T.white,
    fontSize: 16,
    fontWeight: "800",
  },
  historyTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: T.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: 12,
  },
  empty: {
    fontSize: 14,
    color: T.textSoft,
    lineHeight: 20,
  },
  card: {
    backgroundColor: T.backgroundElevated,
    borderRadius: T.radiusMd,
    borderWidth: 1,
    borderColor: T.border,
    padding: 14,
    marginBottom: 10,
  },
  cardDate: {
    fontSize: 12,
    fontWeight: "700",
    color: T.textMuted,
    marginBottom: 6,
  },
  cardText: {
    fontSize: 15,
    fontWeight: "500",
    color: T.text,
    lineHeight: 22,
  },
});

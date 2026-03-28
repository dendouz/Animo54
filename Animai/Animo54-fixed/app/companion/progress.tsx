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
import { addProgressCheckin, loadProgressEntries } from "@/lib/companion/progress-store";
import type { ProgressEntry, ProgressMood } from "@/lib/companion/types";

const MOODS: { id: ProgressMood; label: string }[] = [
  { id: "better", label: "Mieux" },
  { id: "same", label: "Pareil" },
  { id: "harder", label: "Plus dur" },
];

export default function ProgressScreen() {
  const router = useRouter();
  const [entries, setEntries] = useState<ProgressEntry[]>([]);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const refresh = useCallback(() => {
    loadProgressEntries().then(setEntries);
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const save = async (mood: ProgressMood) => {
    setSaving(true);
    try {
      const next = await addProgressCheckin(mood, note);
      setEntries(next);
      setNote("");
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

        <Text style={styles.title}>Comment ça va en ce moment ?</Text>
        <Text style={styles.subtitle}>Un clic suffit. Optionnel : une ligne pour vous souvenir.</Text>

        <TextInput
          style={styles.input}
          placeholder="Une note (optionnelle)…"
          placeholderTextColor={T.textMuted}
          value={note}
          onChangeText={setNote}
          multiline
        />

        <View style={styles.rowBtns}>
          {MOODS.map((m) => (
            <Pressable
              key={m.id}
              style={({ pressed }) => [
                styles.moodBtn,
                pressed && styles.moodBtnPressed,
                saving && styles.moodBtnDisabled,
              ]}
              onPress={() => save(m.id)}
              disabled={saving}
            >
              <Text style={styles.moodBtnText}>{m.label}</Text>
            </Pressable>
          ))}
        </View>

        {saving ? <ActivityIndicator color={T.mint} style={{ marginVertical: 12 }} /> : null}

        <Text style={styles.historyTitle}>Derniers ressentis</Text>
        {entries.length === 0 ? (
          <Text style={styles.empty}>
            Rien pour l'instant — votre première pastille apparaîtra ici.
          </Text>
        ) : (
          entries.slice(0, 12).map((e) => (
            <View key={e.id} style={styles.line}>
              <Text style={styles.lineDate}>
                {new Date(e.at).toLocaleString("fr-FR", {
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </Text>
              <Text style={styles.lineMood}>
                {MOODS.find((x) => x.id === e.mood)?.label ?? e.mood}
              </Text>
              {e.note ? <Text style={styles.lineNote}>{e.note}</Text> : null}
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
    minHeight: 72,
    textAlignVertical: "top",
    marginBottom: 14,
  },
  rowBtns: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 8,
  },
  moodBtn: {
    flex: 1,
    backgroundColor: T.mint,
    paddingVertical: 14,
    borderRadius: T.radiusMd,
    alignItems: "center",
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
  moodBtnPressed: {
    opacity: 0.92,
  },
  moodBtnDisabled: {
    opacity: 0.5,
  },
  moodBtnText: {
    color: T.white,
    fontSize: 15,
    fontWeight: "800",
  },
  historyTitle: {
    marginTop: 24,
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
  line: {
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: T.border,
  },
  lineDate: {
    fontSize: 12,
    fontWeight: "700",
    color: T.textMuted,
    marginBottom: 4,
  },
  lineMood: {
    fontSize: 16,
    fontWeight: "800",
    color: T.mintDark,
  },
  lineNote: {
    fontSize: 14,
    color: T.textSoft,
    marginTop: 4,
    lineHeight: 20,
  },
});

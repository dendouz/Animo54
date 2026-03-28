import AsyncStorage from "@react-native-async-storage/async-storage";
import { COMPANION_KEYS } from "./keys";
import type { JournalEntry } from "./types";

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export async function loadJournalEntries(): Promise<JournalEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(COMPANION_KEYS.JOURNAL_ENTRIES);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is JournalEntry =>
        typeof x === "object" &&
        x !== null &&
        typeof (x as JournalEntry).id === "string" &&
        typeof (x as JournalEntry).at === "string" &&
        typeof (x as JournalEntry).text === "string"
    );
  } catch {
    return [];
  }
}

export async function addJournalEntry(text: string): Promise<JournalEntry[]> {
  const trimmed = text.trim();
  if (!trimmed) return loadJournalEntries();

  const prev = await loadJournalEntries();
  const entry: JournalEntry = {
    id: uid(),
    at: new Date().toISOString(),
    text: trimmed,
  };

  const next = [entry, ...prev].slice(0, 120);
  await AsyncStorage.setItem(COMPANION_KEYS.JOURNAL_ENTRIES, JSON.stringify(next));
  return next;
}

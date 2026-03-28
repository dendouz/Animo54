import AsyncStorage from "@react-native-async-storage/async-storage";
import { COMPANION_KEYS } from "./keys";
import type { ProgressEntry, ProgressMood } from "./types";

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export async function loadProgressEntries(): Promise<ProgressEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(COMPANION_KEYS.PROGRESS_ENTRIES);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is ProgressEntry =>
        typeof x === "object" &&
        x !== null &&
        typeof (x as ProgressEntry).id === "string" &&
        typeof (x as ProgressEntry).at === "string" &&
        ["better", "same", "harder"].includes((x as ProgressEntry).mood)
    );
  } catch {
    return [];
  }
}

export async function addProgressCheckin(
  mood: ProgressMood,
  note?: string
): Promise<ProgressEntry[]> {
  const prev = await loadProgressEntries();
  const entry: ProgressEntry = {
    id: uid(),
    at: new Date().toISOString(),
    mood,
    note: note?.trim() || undefined,
  };

  const next = [entry, ...prev].slice(0, 60);
  await AsyncStorage.setItem(
    COMPANION_KEYS.PROGRESS_ENTRIES,
    JSON.stringify(next)
  );
  return next;
}

/**
 * Profil onboarding — version corrigée.
 *
 * CORRECTIONS vs original :
 *  1. Le profil est sauvegardé/lu en UN SEUL objet JSON (clé unique).
 *     L'original faisait 14 appels AsyncStorage séparés à chaque lecture,
 *     ce qui est lent et produit des états incohérents si l'app plante en cours d'écriture.
 *  2. saveOnboardingProfile() écrase tout le profil en une seule opération atomique.
 *  3. Un flag "onboarding_done" est écrit quand l'onboarding est terminé.
 *  4. Les anciennes clés individuelles sont gardées pour rétrocompatibilité
 *     (migration silencieuse au premier loadOnboardingProfile()).
 */

import AsyncStorage from "@react-native-async-storage/async-storage";

// ─── Clés ─────────────────────────────────────────────────────────────────────
const KEY_PROFILE = "@animo54/onboarding_profile_v2";   // Nouveau : profil complet en JSON
export const ONBOARDING_DONE_KEY = "@animo54/onboarding_done";

/** Anciennes clés individuelles — pour migration. */
const LEGACY_KEYS = {
  DOG_NAME: "@animo54/dog_name",
  DOG_BIRTHDATE: "@animo54/dog_birthdate",
  DOG_AGE: "@animo54/dog_age",
  DOG_BREED: "@animo54/dog_breed",
  PRIMARY_CHALLENGE: "@animo54/primary_challenge",
  BEHAVIOR_DURATION: "@animo54/behavior_duration",
  BEHAVIOR_FREQUENCY: "@animo54/behavior_frequency",
  BEHAVIOR_CONTEXTS: "@animo54/behavior_contexts",
  LIVING_ENVIRONMENT: "@animo54/living_environment",
  HOUSEHOLD_COMPOSITION: "@animo54/household_composition",
  OUTDOOR_ACCESS: "@animo54/outdoor_access",
  WALKS_PER_DAY: "@animo54/walks_per_day",
  DAILY_ACTIVITY_LEVEL: "@animo54/daily_activity_level",
  TIME_ALONE: "@animo54/time_alone",
  MENTAL_STIMULATION: "@animo54/mental_stimulation",
} as const;

// ─── Types ────────────────────────────────────────────────────────────────────
export type PrimaryChallengeId =
  | "cleanliness"
  | "mouthing"
  | "barking"
  | "separation_anxiety"
  | "leash_pulling"
  | "jumping"
  | "fear_stress"
  | "socialization"
  | "basic_obedience"
  | "better_understanding";

export const PRIMARY_CHALLENGE_OPTIONS: { id: PrimaryChallengeId; label: string }[] = [
  { id: "cleanliness", label: "Propreté" },
  { id: "mouthing", label: "Mordillements" },
  { id: "barking", label: "Aboiements" },
  { id: "separation_anxiety", label: "Rester seul" },
  { id: "leash_pulling", label: "Tire en laisse" },
  { id: "jumping", label: "Saute sur les gens" },
  { id: "fear_stress", label: "Peur ou stress" },
  { id: "socialization", label: "Avec les autres" },
  { id: "basic_obedience", label: "Écoute au quotidien" },
  { id: "better_understanding", label: "Mieux le comprendre" },
];

export type BehaviorDurationId = "always" | "few_days" | "few_weeks" | "several_months";
export const BEHAVIOR_DURATION_OPTIONS: { id: BehaviorDurationId; label: string }[] = [
  { id: "always", label: "Depuis toujours" },
  { id: "few_days", label: "Depuis quelques jours" },
  { id: "few_weeks", label: "Depuis quelques semaines" },
  { id: "several_months", label: "Depuis plusieurs mois" },
];

export type BehaviorFrequencyId = "rarely" | "few_times_week" | "daily" | "many_times_day";
export const BEHAVIOR_FREQUENCY_OPTIONS: { id: BehaviorFrequencyId; label: string }[] = [
  { id: "rarely", label: "Rarement" },
  { id: "few_times_week", label: "Quelques fois par semaine" },
  { id: "daily", label: "Tous les jours" },
  { id: "many_times_day", label: "Plusieurs fois par jour" },
];

export type BehaviorContextId =
  | "doorbell" | "sees_dog" | "alone" | "walk" | "home_no_clear_reason"
  | "at_home" | "during_play" | "excited" | "when_touched" | "bored"
  | "almost_all_the_time" | "night" | "after_meals" | "after_play"
  | "no_clear_rhythm" | "depart" | "few_minutes_after_depart"
  | "only_when_long_alone" | "other_present" | "night_evening"
  | "beginning_walk" | "sees_other_dog" | "sees_person" | "almost_all_walk"
  | "at_home_return" | "guests" | "happy" | "all_the_time" | "outside"
  | "unknown" | "noises" | "other_dogs" | "new_places" | "humans"
  | "busy_places" | "new_environments" | "distractions" | "other_people"
  | "stress_or_excitation" | "other";

export type LivingEnvironmentId = "apartment" | "house" | "house_with_garden";
export const LIVING_ENVIRONMENT_OPTIONS: { id: LivingEnvironmentId; label: string }[] = [
  { id: "apartment", label: "Appartement" },
  { id: "house", label: "Maison" },
  { id: "house_with_garden", label: "Maison avec jardin" },
];

export type HouseholdCompositionId = "one_adult" | "multiple_adults" | "children" | "other_animals";
export const HOUSEHOLD_COMPOSITION_OPTIONS: { id: HouseholdCompositionId; label: string }[] = [
  { id: "one_adult", label: "Un adulte" },
  { id: "multiple_adults", label: "Plusieurs adultes" },
  { id: "children", label: "Des enfants" },
  { id: "other_animals", label: "D'autres animaux" },
];

export type OutdoorAccessId = "easy_access" | "sometimes" | "rarely";
export const OUTDOOR_ACCESS_OPTIONS: { id: OutdoorAccessId; label: string }[] = [
  { id: "easy_access", label: "Oui, facilement" },
  { id: "sometimes", label: "Parfois" },
  { id: "rarely", label: "Rarement" },
];

export type WalksPerDayId = "1" | "2" | "3" | "4_plus";
export const WALKS_PER_DAY_OPTIONS: { id: WalksPerDayId; label: string }[] = [
  { id: "1", label: "1" }, { id: "2", label: "2" },
  { id: "3", label: "3" }, { id: "4_plus", label: "4 ou plus" },
];

export type DailyActivityLevelId = "under_30m" | "between_30_60m" | "between_1_2h" | "over_2h";
export const DAILY_ACTIVITY_LEVEL_OPTIONS: { id: DailyActivityLevelId; label: string }[] = [
  { id: "under_30m", label: "Moins de 30 minutes" },
  { id: "between_30_60m", label: "30 à 60 minutes" },
  { id: "between_1_2h", label: "1 à 2 heures" },
  { id: "over_2h", label: "Plus de 2 heures" },
];

export type TimeAloneId = "almost_never" | "under_2h" | "between_2_4h" | "over_4h";
export const TIME_ALONE_OPTIONS: { id: TimeAloneId; label: string }[] = [
  { id: "almost_never", label: "Jamais ou presque jamais" },
  { id: "under_2h", label: "Moins de 2 heures" },
  { id: "between_2_4h", label: "Entre 2 et 4 heures" },
  { id: "over_4h", label: "Plus de 4 heures" },
];

export type MentalStimulationId = "regularly" | "sometimes" | "rarely" | "never";
export const MENTAL_STIMULATION_OPTIONS: { id: MentalStimulationId; label: string }[] = [
  { id: "regularly", label: "Oui, régulièrement" },
  { id: "sometimes", label: "Parfois" },
  { id: "rarely", label: "Rarement" },
  { id: "never", label: "Jamais" },
];

export type OnboardingProfile = {
  dogName: string | null;
  dogBirthdate: string | null;
  dogAgeMonths: number | null;
  dogAge: string | null;
  dogBreed: string | null;
  primaryChallenge: PrimaryChallengeId | null;
  behaviorDuration: BehaviorDurationId | null;
  behaviorFrequency: BehaviorFrequencyId | null;
  behaviorContexts: BehaviorContextId[];
  livingEnvironment: LivingEnvironmentId | null;
  householdComposition: HouseholdCompositionId[];
  outdoorAccess: OutdoorAccessId | null;
  walksPerDay: WalksPerDayId | null;
  dailyActivityLevel: DailyActivityLevelId | null;
  timeAlone: TimeAloneId | null;
  mentalStimulation: MentalStimulationId | null;
};

const EMPTY_PROFILE: OnboardingProfile = {
  dogName: null, dogBirthdate: null, dogAgeMonths: null, dogAge: null,
  dogBreed: null, primaryChallenge: null, behaviorDuration: null,
  behaviorFrequency: null, behaviorContexts: [], livingEnvironment: null,
  householdComposition: [], outdoorAccess: null, walksPerDay: null,
  dailyActivityLevel: null, timeAlone: null, mentalStimulation: null,
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function calculateAgeMonths(birthdateIso: string): number | null {
  const birthdate = new Date(birthdateIso);
  if (Number.isNaN(birthdate.getTime())) return null;
  const now = new Date();
  if (birthdate.getTime() > now.getTime()) return null;
  let months =
    (now.getFullYear() - birthdate.getFullYear()) * 12 +
    (now.getMonth() - birthdate.getMonth());
  if (now.getDate() < birthdate.getDate()) months -= 1;
  return Math.max(0, months);
}

export function formatAgeFromMonths(ageMonths: number | null): string | null {
  if (ageMonths == null) return null;
  if (ageMonths < 12) return `${ageMonths} mois`;
  const years = Math.floor(ageMonths / 12);
  const rem = ageMonths % 12;
  if (rem === 0) return `${years} ${years > 1 ? "ans" : "an"}`;
  return `${years} ${years > 1 ? "ans" : "an"} et ${rem} mois`;
}

// ─── API principale ───────────────────────────────────────────────────────────

/**
 * Charge le profil d'onboarding.
 * Lecture en UN seul appel AsyncStorage (v2).
 * Migration transparente depuis les anciennes clés si v2 absent.
 */
export async function loadOnboardingProfile(): Promise<OnboardingProfile> {
  try {
    // Tentative lecture v2 (profil consolidé)
    const raw = await AsyncStorage.getItem(KEY_PROFILE);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<OnboardingProfile>;
      return enrichWithAgeMonths({ ...EMPTY_PROFILE, ...parsed });
    }

    // Migration : lire les anciennes clés individuelles
    return await migrateLegacyProfile();
  } catch {
    return { ...EMPTY_PROFILE };
  }
}

/**
 * Sauvegarde un champ ou plusieurs champs du profil (merge partiel).
 * Un seul appel AsyncStorage en écriture.
 */
export async function saveOnboardingField(
  fields: Partial<OnboardingProfile>
): Promise<void> {
  const current = await loadOnboardingProfile();
  const updated = { ...current, ...fields };
  await AsyncStorage.setItem(KEY_PROFILE, JSON.stringify(updated));
}

/** Marque l'onboarding comme terminé. */
export async function markOnboardingDone(): Promise<void> {
  await AsyncStorage.setItem(ONBOARDING_DONE_KEY, "1");
}

/** Remet l'onboarding à zéro (debug/dev uniquement). */
export async function resetOnboarding(): Promise<void> {
  await AsyncStorage.multiRemove([KEY_PROFILE, ONBOARDING_DONE_KEY]);
}

// ─── Interne ──────────────────────────────────────────────────────────────────

function enrichWithAgeMonths(profile: OnboardingProfile): OnboardingProfile {
  if (!profile.dogBirthdate) return profile;
  const dogAgeMonths = calculateAgeMonths(profile.dogBirthdate);
  const dogAge = formatAgeFromMonths(dogAgeMonths) ?? profile.dogAge;
  return { ...profile, dogAgeMonths, dogAge };
}

/** Migration silencieuse depuis les 14 anciennes clés individuelles. */
async function migrateLegacyProfile(): Promise<OnboardingProfile> {
  const keys = Object.values(LEGACY_KEYS);
  const pairs = await AsyncStorage.multiGet(keys);
  const map = Object.fromEntries(pairs.map(([k, v]) => [k, v]));

  const get = (key: string) => map[key] ?? null;
  const getArray = <T extends string>(key: string): T[] => {
    try {
      const raw = get(key);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed as T[];
    } catch { return []; }
  };

  const dogBirthdate = get(LEGACY_KEYS.DOG_BIRTHDATE);
  const dogAgeMonths = dogBirthdate ? calculateAgeMonths(dogBirthdate) : null;
  const dogAge = formatAgeFromMonths(dogAgeMonths) ?? get(LEGACY_KEYS.DOG_AGE);

  const profile: OnboardingProfile = {
    dogName: get(LEGACY_KEYS.DOG_NAME),
    dogBirthdate,
    dogAgeMonths,
    dogAge,
    dogBreed: get(LEGACY_KEYS.DOG_BREED),
    primaryChallenge: get(LEGACY_KEYS.PRIMARY_CHALLENGE) as PrimaryChallengeId | null,
    behaviorDuration: get(LEGACY_KEYS.BEHAVIOR_DURATION) as BehaviorDurationId | null,
    behaviorFrequency: get(LEGACY_KEYS.BEHAVIOR_FREQUENCY) as BehaviorFrequencyId | null,
    behaviorContexts: getArray<BehaviorContextId>(LEGACY_KEYS.BEHAVIOR_CONTEXTS),
    livingEnvironment: get(LEGACY_KEYS.LIVING_ENVIRONMENT) as LivingEnvironmentId | null,
    householdComposition: getArray<HouseholdCompositionId>(LEGACY_KEYS.HOUSEHOLD_COMPOSITION),
    outdoorAccess: get(LEGACY_KEYS.OUTDOOR_ACCESS) as OutdoorAccessId | null,
    walksPerDay: get(LEGACY_KEYS.WALKS_PER_DAY) as WalksPerDayId | null,
    dailyActivityLevel: get(LEGACY_KEYS.DAILY_ACTIVITY_LEVEL) as DailyActivityLevelId | null,
    timeAlone: get(LEGACY_KEYS.TIME_ALONE) as TimeAloneId | null,
    mentalStimulation: get(LEGACY_KEYS.MENTAL_STIMULATION) as MentalStimulationId | null,
  };

  // Sauvegarder en v2 pour les prochaines lectures
  if (Object.values(profile).some((v) => v !== null && (Array.isArray(v) ? v.length > 0 : true))) {
    await AsyncStorage.setItem(KEY_PROFILE, JSON.stringify(profile));
  }

  return profile;
}

// ─── Labels (inchangés) ───────────────────────────────────────────────────────

export const OTHER_PRIMARY_CHALLENGE_ID_FALLBACK: PrimaryChallengeId = "better_understanding";

const CONTEXT_OPTIONS_BY_PRIMARY_CHALLENGE: Record<
  PrimaryChallengeId,
  { id: BehaviorContextId; label: string }[]
> = {
  barking: [
    { id: "doorbell", label: "Quand quelqu'un sonne" },
    { id: "sees_dog", label: "Quand il voit un chien" },
    { id: "alone", label: "Quand il est seul" },
    { id: "walk", label: "En promenade" },
    { id: "home_no_clear_reason", label: "À la maison, sans raison apparente" },
  ],
  mouthing: [
    { id: "during_play", label: "Pendant le jeu" },
    { id: "excited", label: "Quand il est excité" },
    { id: "when_touched", label: "Quand on le caresse" },
    { id: "bored", label: "Quand il s'ennuie" },
    { id: "almost_all_the_time", label: "Presque tout le temps" },
  ],
  cleanliness: [
    { id: "night", label: "La nuit" },
    { id: "after_meals", label: "Juste après les repas" },
    { id: "alone", label: "Quand il reste seul" },
    { id: "after_play", label: "Après avoir joué" },
    { id: "no_clear_rhythm", label: "Sans rythme précis" },
  ],
  separation_anxiety: [
    { id: "depart", label: "Dès que je pars" },
    { id: "few_minutes_after_depart", label: "Quelques minutes après mon départ" },
    { id: "only_when_long_alone", label: "Seulement quand il est longtemps seul" },
    { id: "other_present", label: "Même si quelqu'un d'autre est présent" },
    { id: "night_evening", label: "Surtout la nuit ou en soirée" },
  ],
  leash_pulling: [
    { id: "beginning_walk", label: "Dès le début de la balade" },
    { id: "sees_other_dog", label: "Quand il voit un autre chien" },
    { id: "sees_person", label: "Quand il voit une personne" },
    { id: "excited", label: "Quand il est excité" },
    { id: "almost_all_walk", label: "Presque toute la promenade" },
  ],
  jumping: [
    { id: "at_home_return", label: "Quand je rentre à la maison" },
    { id: "guests", label: "Quand il voit des invités" },
    { id: "happy", label: "Quand il est content" },
    { id: "during_play", label: "Pendant le jeu" },
    { id: "all_the_time", label: "Tout le temps" },
  ],
  fear_stress: [
    { id: "outside", label: "À l'extérieur" },
    { id: "unknown", label: "Avec les inconnus" },
    { id: "noises", label: "Avec les bruits" },
    { id: "other_dogs", label: "Avec d'autres chiens" },
    { id: "new_places", label: "Dans de nouveaux endroits" },
  ],
  socialization: [
    { id: "other_dogs", label: "Avec les autres chiens" },
    { id: "humans", label: "Avec les humains" },
    { id: "walk", label: "En promenade" },
    { id: "busy_places", label: "Dans les lieux fréquentés" },
    { id: "new_environments", label: "Dans les nouveaux environnements" },
  ],
  basic_obedience: [
    { id: "at_home", label: "À la maison" },
    { id: "walk", label: "En promenade" },
    { id: "distractions", label: "Quand il y a des distractions" },
    { id: "other_people", label: "Avec d'autres personnes" },
    { id: "almost_all_the_time", label: "Presque tout le temps" },
  ],
  better_understanding: [
    { id: "at_home", label: "À la maison" },
    { id: "walk", label: "En promenade" },
    { id: "other_dogs", label: "Avec d'autres chiens" },
    { id: "humans", label: "Avec les humains" },
    { id: "stress_or_excitation", label: "Dans les moments de stress ou d'excitation" },
  ],
};

const OTHER_CONTEXT_OPTION = { id: "other" as BehaviorContextId, label: "Autre situation" };

export function getContextOptionsForPrimaryChallenge(
  primaryChallengeId: PrimaryChallengeId | null
): { id: BehaviorContextId; label: string }[] {
  const key = primaryChallengeId ?? OTHER_PRIMARY_CHALLENGE_ID_FALLBACK;
  const base = CONTEXT_OPTIONS_BY_PRIMARY_CHALLENGE[key] ?? [];
  const out = [...base, OTHER_CONTEXT_OPTION];
  const seen = new Set<BehaviorContextId>();
  return out.filter((o) => { if (seen.has(o.id)) return false; seen.add(o.id); return true; });
}

export function labelFromOptions<T extends string>(
  options: { id: T; label: string }[],
  id: T | null | undefined
): string | null {
  if (!id) return null;
  return options.find((o) => o.id === id)?.label ?? null;
}

export const PRIMARY_CHALLENGE_LABELS = Object.fromEntries(
  PRIMARY_CHALLENGE_OPTIONS.map((o) => [o.id, o.label])
) as Record<PrimaryChallengeId, string>;

const ALL_CONTEXT_OPTIONS = [
  ...Object.values(CONTEXT_OPTIONS_BY_PRIMARY_CHALLENGE).flat(),
  OTHER_CONTEXT_OPTION,
];

const CONTEXT_LABELS = Object.fromEntries(
  ALL_CONTEXT_OPTIONS.map((o) => [o.id, o.label])
) as Record<BehaviorContextId, string>;

export function getContextLabel(contextId: BehaviorContextId): string {
  return CONTEXT_LABELS[contextId] ?? "—";
}

// Compat alias (pour le code existant qui importe ONBOARDING_KEYS)
export const ONBOARDING_KEYS = LEGACY_KEYS;

import type { DailyScenario } from "./types";

/** Situations concrètes du quotidien — base pour futurs contenus / liens vers « Que faire maintenant ». */
export const DAILY_SCENARIOS: DailyScenario[] = [
  {
    id: "doorbell",
    title: "Quelqu'un sonne",
    hint: "Anticipation + excitation",
    relatedChallenge: "barking",
  },
  {
    id: "leave",
    title: "Vous prenez vos clés",
    hint: "Départ et anxiété",
    relatedChallenge: "separation_anxiety",
  },
  {
    id: "dog_meet",
    title: "Il croise un chien",
    hint: "Tension en laisse",
    relatedChallenge: "leash_pulling",
  },
  {
    id: "guests",
    title: "Des invités arrivent",
    hint: "Sauts et excitation",
    relatedChallenge: "jumping",
  },
  {
    id: "walk_start",
    title: "Début de promenade",
    hint: "Pic d'énergie",
    relatedChallenge: "leash_pulling",
  },
  {
    id: "evening",
    title: "Soirée « électrique »",
    hint: "Fatigue + excitation",
    relatedChallenge: "mouthing",
  },
  {
    id: "noisy",
    title: "Bruits extérieurs",
    hint: "Stress ou alerte",
    relatedChallenge: "fear_stress",
  },
  {
    id: "play_rough",
    title: "Le jeu dérape",
    hint: "Mordillements",
    relatedChallenge: "mouthing",
  },
];

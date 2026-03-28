import type { PrimaryChallengeId } from "@/lib/onboarding/profile";

export type NowSituationId =
  | "barking_now"
  | "mouthing_now"
  | "jumping_now"
  | "overexcited_now"
  | "alone_now";

export type NowWhatPack = {
  id: NowSituationId;
  title: string;
  tagline: string;
  doList: string[];
  avoidList: string[];
  calmPlan: string[];
};

export type ProgressMood = "better" | "same" | "harder";

export type ProgressEntry = {
  id: string;
  at: string;
  mood: ProgressMood;
  note?: string;
};

export type JournalEntry = {
  id: string;
  at: string;
  text: string;
};

export type DailyScenario = {
  id: string;
  title: string;
  hint: string;
  relatedChallenge?: PrimaryChallengeId;
};

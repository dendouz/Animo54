import type {
  OnboardingProfile,
  PrimaryChallengeId,
} from "./profile";
import {
  getContextLabel,
  labelFromOptions,
  PRIMARY_CHALLENGE_LABELS,
  BEHAVIOR_DURATION_OPTIONS,
  BEHAVIOR_FREQUENCY_OPTIONS,
  LIVING_ENVIRONMENT_OPTIONS,
  HOUSEHOLD_COMPOSITION_OPTIONS,
  OUTDOOR_ACCESS_OPTIONS,
} from "./profile";

export type AnalysisBlockKind =
  | "noticed"
  | "meaning"
  | "goodNews"
  | "helpsNow";

export type AnalysisBlock = {
  kind: AnalysisBlockKind;
  title: string;
  bullets: string[];
};

const HELPS_NOW_BY_PRIMARY: Record<PrimaryChallengeId, string[]> =
  {
    barking: [
      "Respirez, ralentissez : votre calme précède le sien.",
      "Récompensez le silence ou le calme — pas le pic d'excitation.",
    ],
    mouthing: [
      "Proposez tout de suite un jouet « autorisé ».",
      "Après le pic : pause calme, sans drama.",
    ],
    cleanliness: [
      "Sortie fixe après chaque repas et après le jeu.",
      "Célébrez au bon moment — pas après coup.",
    ],
    separation_anxiety: [
      "Entraînez des absences de 10–30 secondes, puis retour neutre.",
      "Même mini-rituel avant chaque départ.",
    ],
    leash_pulling: [
      "Quand la laisse tend : stop. Repartez quand elle se détend un peu.",
      "Courtes séquences « focus » plutôt qu'une longue marche frustrante.",
    ],
    jumping: [
      "Contact et caresses seulement pattes au sol.",
      "Si ça monte : vous vous figez ou vous tournez — pas de spectacle.",
    ],
    fear_stress: [
      "Éloignez-vous jusqu'à ce qu'il respire mieux.",
      "Une association positive courte vaut mieux qu'un forcing.",
    ],
    socialization: [
      "Une rencontre courte et facile vaut mieux qu'une longue épreuve.",
      "Sortez avant la saturation : finir sur une note « ok ».",
    ],
    basic_obedience: [
      "Un seul critère clair pendant 2 minutes — puis pause.",
      "Récompense immédiate quand ça colle.",
    ],
    better_understanding: [
      "Notez 2 moments où « ça part » cette semaine.",
      "Un seul petit changement à la fois.",
    ],
  };

export function generateInitialAnalysis(profile: OnboardingProfile): {
  blocks: AnalysisBlock[];
} {
  const dogName = profile.dogName ?? "votre chien";
  const primary =
    profile.primaryChallenge ??
    ("better_understanding" as PrimaryChallengeId);
  const challengeLabel =
    PRIMARY_CHALLENGE_LABELS[primary] ?? "votre sujet";
  const durationLabel =
    labelFromOptions(BEHAVIOR_DURATION_OPTIONS, profile.behaviorDuration) ??
    "un moment";
  const frequencyLabel =
    labelFromOptions(
      BEHAVIOR_FREQUENCY_OPTIONS,
      profile.behaviorFrequency
    ) ?? "à rythme variable";
  const contexts =
    profile.behaviorContexts.length
      ? profile.behaviorContexts
          .map((c) => getContextLabel(c))
          .filter(Boolean)
          .slice(0, 4)
      : [];
  const livingEnv = labelFromOptions(
    LIVING_ENVIRONMENT_OPTIONS,
    profile.livingEnvironment
  );
  const outdoor = labelFromOptions(
    OUTDOOR_ACCESS_OPTIONS,
    profile.outdoorAccess
  );
  const household =
    profile.householdComposition.length
      ? (profile.householdComposition
          .map((id) =>
            labelFromOptions(HOUSEHOLD_COMPOSITION_OPTIONS, id)
          )
          .filter(Boolean) as string[])
      : [];

  const noticed: string[] = [
    `Priorité pour vous : « ${challengeLabel} » (${dogName}).`,
    `Depuis ${durationLabel} · environ ${frequencyLabel}.`,
  ];

  if (contexts.length) {
    noticed.push(
      `Souvent dans ces moments : ${contexts
        .slice(0, 3)
        .join(" · ")}.`
    );
  }

  if (livingEnv) {
    noticed.push(
      `Cadre : ${livingEnv}${
        household.length ? ` · foyer : ${household.join(", ")}` : ""
      }${outdoor ? ` · dehors : ${outdoor}` : ""}.`
    );
  }

  const ageBullets: string[] =
    profile.dogAgeMonths == null
      ? []
      : profile.dogAgeMonths < 12
        ? [
            "À son âge, beaucoup de réactions sont normales — on avance sans brûler les étapes.",
          ]
        : profile.dogAgeMonths <= 24
          ? ["Jeune chien : la régularité prime sur l'intensité."]
          : [
              "Les habitudes bougent avec des répétitions courtes et patientes.",
            ];

  const meaningCore: Record<PrimaryChallengeId, string[]> = {
    barking: [
      "Souvent un mélange d'excitation et d'anticipation.",
      "Aider le calme avant le déclencheur change beaucoup de choses.",
    ],
    mouthing: [
      "Souvent trop d'énergie ou d'excitation à évacuer.",
      "Rediriger tôt + calmer après le jeu = progrès qui tiennent.",
    ],
    cleanliness: [
      "La clarté des sorties et des routines fait la différence.",
      "Sans culpabilité : on réapprend avec des réussites fréquentes.",
    ],
    separation_anxiety: [
      "Souvent du stress au moment des départs — pas de la « mauvaise volonté ».",
      "Des absences courtes et prévisibles rassurent vite.",
    ],
    leash_pulling: [
      "La rue est souvent un pic d'excitation.",
      "Courtes séquences + récompense au calme = laisse plus détendue.",
    ],
    jumping: [
      "Souvent de la joie mal canalisée.",
      "Une règle simple (pattes au sol) change les arrivées.",
    ],
    fear_stress: [
      "Son corps dit « trop fort » ou « trop nouveau ».",
      "Distance + micro-étapes : la confiance se construit.",
    ],
    socialization: [
      "La dose compte plus que le nombre de rencontres.",
      "Mieux vaut des réussites courtes que des situations trop intenses.",
    ],
    basic_obedience: [
      "Le contexte explique beaucoup des « non ».",
      "Exercices courts, au bon niveau de difficulté.",
    ],
    better_understanding: [
      "Relier déclencheurs et moments clés éclaire déjà la moitié du chemin.",
      "Pas besoin d'être parfait·e : la cohérence suffit.",
    ],
  };

  const meaning: string[] = [
    ...(meaningCore[primary] ??
      meaningCore.better_understanding),
    ...ageBullets,
    "On privilégie des petits pas — pas les corrections brutales.",
  ].slice(0, 4);

  const goodNews: string[] = [
    `${dogName} vous envoie des signaux — on peut y répondre avec méthode et douceur.`,
    "La suite : un plan court, réaliste, à votre rythme.",
  ];

  const helpsNow = (
    HELPS_NOW_BY_PRIMARY[primary] ??
    HELPS_NOW_BY_PRIMARY.better_understanding
  ).slice(0, 3);

  return {
    blocks: [
      {
        kind: "noticed",
        title: "Ce que nous avons remarqué",
        bullets: noticed.slice(0, 4),
      },
      {
        kind: "meaning",
        title: "Ce que cela peut vouloir dire",
        bullets: meaning,
      },
      {
        kind: "goodNews",
        title: "La bonne nouvelle",
        bullets: goodNews,
      },
      {
        kind: "helpsNow",
        title: "Ce qui peut aider tout de suite",
        bullets: helpsNow,
      },
    ],
  };
}

type ProgramGroup = {
  title: string;
  actions: string[];
};

function buildProgramActions(
  primary: PrimaryChallengeId,
  profile: OnboardingProfile
): ProgramGroup[] {
  const dogName = profile.dogName ?? "votre chien";
  const contexts =
    profile.behaviorContexts.length ? profile.behaviorContexts : [];
  const ageGuidance =
    profile.dogAgeMonths == null
      ? null
      : profile.dogAgeMonths < 12
        ? "Sessions très courtes, souvent."
        : profile.dogAgeMonths <= 24
          ? "Routine stable cette semaine."
          : "Régularité plutôt qu'intensité.";
  const ctx = contexts
    .slice(0, 2)
    .map((c) => getContextLabel(c));

  const today: string[] = [];
  const week: string[] = [];
  const watch: string[] = [];

  if (primary === "barking") {
    today.push(
      `1 min calme avant : ${ctx.join(" / ") || "le déclencheur"}.`
    );
    today.push("Repérez 2 signaux avant l'aboiement.");
    week.push("« Calme → récompense » en situation facile d'abord.");
    week.push("Sonnette / chien : ayez un plan B prêt.");
    watch.push("Trop fort ? Éloignez ou raccourcissez.");
  } else if (primary === "mouthing") {
    today.push(
      "Jeu ou mastication autorisés dès que ça démarre."
    );
    today.push("Pause calme après chaque pic.");
    week.push(
      `Récompensez quand ${dogName} se canalise.`
    );
    week.push("1–2 jeux mentaux courts / jour.");
    watch.push(
      "Évitez la surstimulation au mauvais moment."
    );
  } else if (primary === "cleanliness") {
    today.push(
      "Sorties aux mêmes créneaux + félicitations au bon moment."
    );
    today.push(
      `Repérez vos pics de risque (${ctx.join(" / ") || "repas, jeu…"}).`
    );
    week.push("Courtes sorties répétées > longues attentes.");
    week.push("Ajuster temps seul si besoin.");
    watch.push("Pas de punition : clarté et cohérence.");
  } else if (primary === "separation_anxiety") {
    today.push(
      "Micro-absences : vous sortez, vous revenez vite."
    );
    today.push("Même mini-rituel avant chaque départ.");
    week.push("Augmentez les durées très lentement.");
    week.push("Espace calme + occupation adaptée.");
    watch.push("Trop dur ? Revenez à une étape plus facile.");
  } else if (primary === "leash_pulling") {
    today.push("30 s focus, pause, récompense si laisse détendue.");
    today.push("Récompensez le moindre relâchement.");
    week.push(
      "Débutez sur des parcours peu stimulants."
    );
    week.push("Alternez marche active et respiration.");
    watch.push("Pas de tirer en retour : guider.");
  } else if (primary === "jumping") {
    today.push("Contact seulement pattes au sol.");
    today.push("Redirection + récompense au calme.");
    week.push(
      "Visites et retours en mode « calme d'abord »."
    );
    week.push("Jeux un peu plus structurés.");
    watch.push("Trop chaud ? Simplifiez la scène.");
  } else if (primary === "fear_stress") {
    today.push("Plus de distance face au déclencheur.");
    today.push(
      "Associez l'effroi à quelque chose de bon et court."
    );
    week.push("Schéma : je vois → je tiens → je gagne.");
    week.push("Une nouveauté à la fois, en tout petit.");
    watch.push("Ne forcez jamais l'approche.");
  } else if (primary === "socialization") {
    today.push("Rencontres courtes, intensité basse.");
    today.push(
      "Récompensez calme + regard vers vous."
    );
    week.push("Finissez avant la saturation.");
    week.push("Un nouveau paramètre à la fois.");
    watch.push("Pression montée ? Distance + pause.");
  } else if (primary === "basic_obedience") {
    today.push("1 exercice utile, 3 min, chez vous.");
    today.push("Récompense immédiate si ça colle.");
    week.push("Montez les distractions doucement.");
    week.push("Même règle partout (maison / rue).");
    watch.push("Trop dur ? Revenez plus simple.");
  } else {
    today.push("Notez 2 moments clés cette semaine.");
    today.push("Une routine qui évite les pics de stress.");
    week.push("Un seul changement à la fois.");
    week.push("Ajuster jeu physique / mental selon les journées.");
    watch.push("Gardez ce qui marche, ajustez le reste.");
  }

  const watchPrimary =
    watch[0] ?? "Observez ce qui aide — répétez-le.";

  return [
    { title: "Aujourd'hui", actions: today.slice(0, 2) },
    { title: "Cette semaine", actions: week.slice(0, 2) },
    {
      title: "À surveiller",
      actions: ageGuidance
        ? [watchPrimary, ageGuidance]
        : [watchPrimary],
    },
  ];
}

export function generatePersonalProgram(
  profile: OnboardingProfile
): {
  title: string;
  subtitle: string;
  groups: ProgramGroup[];
} {
  const dogName = profile.dogName ?? "votre chien";
  const primary =
    profile.primaryChallenge ??
    ("better_understanding" as PrimaryChallengeId);
  const groups = buildProgramActions(primary, profile);

  return {
    title: `Votre départ avec ${dogName}`,
    subtitle:
      "Trois blocs pour agir sans vous noyer. Le reste vit dans votre espace accompagnement.",
    groups,
  };
}

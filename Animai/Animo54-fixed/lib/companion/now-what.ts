import type { NowSituationId, NowWhatPack } from "./types";

export const NOW_SITUATION_LIST: {
  id: NowSituationId;
  title: string;
  oneLiner: string;
}[] = [
  {
    id: "barking_now",
    title: "Il aboie maintenant",
    oneLiner: "Ramener le calme sans crier.",
  },
  {
    id: "mouthing_now",
    title: "Il mordille / mord",
    oneLiner: "Rediriger sans dramatiser.",
  },
  {
    id: "jumping_now",
    title: "Il saute sur quelqu'un",
    oneLiner: "Pattes au sol = accès au contact.",
  },
  {
    id: "overexcited_now",
    title: "Il est trop excité",
    oneLiner: "Baisser le volume de la scène.",
  },
  {
    id: "alone_now",
    title: "Je dois partir / il est seul",
    oneLiner: "Préparer un départ plus neutre.",
  },
];

const PACKS: Record<NowSituationId, NowWhatPack> = {
  barking_now: {
    id: "barking_now",
    title: "Il aboie maintenant",
    tagline:
      "Trois gestes utiles, trois à éviter, un mini-plan calme.",
    doList: [
      "Coupez les stimulations visuelles/sonores si possible (store, distance).",
      "Respirez : voix basse, corps plus lent.",
      "Attendez 2 secondes de calme avant toute interaction.",
    ],
    avoidList: [
      "Crier par-dessus — ça monte souvent l'excitation.",
      "Récompenser l'aboiement par l'attention immédiate.",
      "Forcer le contact ou la caresse « pour le calmer » dans le pic.",
    ],
    calmPlan: [
      "1 min : vous créez de l'espace ou du silence.",
      "2 min : vous ignorez le bruit, vous restez neutre.",
      "3 min : récompense du tout premier instant plus calme.",
    ],
  },
  mouthing_now: {
    id: "mouthing_now",
    title: "Il mordille / mord",
    tagline: "Donner une voie autorisée, puis sortir du jeu si besoin.",
    doList: [
      "Proposez tout de suite un jouet ou une mastication adaptée.",
      "Si ça continue : sortez-vous calmement 10–20 s (sans punition théâtrale).",
      "Revenez quand il est plus posé — récompensez ce calme.",
    ],
    avoidList: [
      "Secouer ou taper — stress + confusion.",
      "Continuer à jouer avec les mains comme proie.",
      "Gronder longtemps : il ne sait souvent plus quoi faire de son corps.",
    ],
    calmPlan: [
      "Stop jeu → jouet autorisé.",
      "Si escalade → pause courte dans une autre pièce (chien seul, vous calme).",
      "Reprise seulement quand la mâchoire est relâchée.",
    ],
  },
  jumping_now: {
    id: "jumping_now",
    title: "Il saute sur quelqu'un",
    tagline: "Le contact devient intéressant seulement au sol.",
    doList: [
      "Torse tourné, mains sur le buste — pas de gratte-ciel.",
      "Récompensez dès que les pattes touchent le sol (ou dès qu'il s'assoit).",
      "Demandez une micro-consigne qu'il sait déjà si besoin (assis, contact œil).",
    ],
    avoidList: [
      "Repousser les pattes en jouant avec — ça devient un jeu.",
      "Crier « non » en boucle sans alternative claire.",
      "Caresser « pour le calmer » pendant qu'il saute.",
    ],
    calmPlan: [
      "Invité : ignore 5 s.",
      "Dès pattes au sol : 2–3 félicitations courtes.",
      "Rebondit ? On recommence — même règle, même calme.",
    ],
  },
  overexcited_now: {
    id: "overexcited_now",
    title: "Il est trop excité",
    tagline: "Moins de stimulation, plus de structure.",
    doList: [
      "Baissez bruit, rythme, mouvements.",
      "Enfermez un espace plus sobre (moins de déclencheurs).",
      "Mastication ou reniflage calme 5 min si possible.",
    ],
    avoidList: [
      "Ajouter du jeu physique intense pour « le fatiguer » dans le pic.",
      "Multiples ordres différents en même temps.",
      "Poursuivre ou crier — ça nourrit souvent l'excitation.",
    ],
    calmPlan: [
      "Couper les jeux et les encouragements 3 min.",
      "Une occupation lente (snack, tapis, mâchon).",
      "Sortie ou jeu seulement après un premier signe de descente.",
    ],
  },
  alone_now: {
    id: "alone_now",
    title: "Je dois partir / il est seul",
    tagline:
      "Des départs basiques rassurent plus qu'un grand spectacle d'adieu.",
    doList: [
      "Rituel court et identique : manteau, clés, sortie sans cérémonie.",
      "Laissez une occupation safe (mastication, kong…).",
      "Reprise neutre au retour : pas de fête instantanée.",
    ],
    avoidList: [
      "Répéter « t'inquiète pas » 20 fois avant de partir.",
      "Revenir dès le premier glapissement — ça peut ancrer l'appel.",
      "Punir après coup : il ne relie pas à votre absence.",
    ],
    calmPlan: [
      "Aujourd'hui : un départ factice de 30 s puis retour neutre.",
      "Demain : répétez en augmentant très lentement.",
      "Notez ce qui précède les pics — on ajustera dans l'app.",
    ],
  },
};

export function getNowWhatPack(id: string): NowWhatPack | null {
  if (id in PACKS) return PACKS[id as NowSituationId];
  return null;
}

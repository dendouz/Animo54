/** Mode « Je suis inquiet » — pédagogique, non médical, non alarmiste. */
export const WORRIED_SECTIONS: {
  id: string;
  title: string;
  bullets: string[];
}[] = [
  {
    id: "common",
    title: "Souvent, c'est fréquent",
    bullets: [
      "Beaucoup de comportements gênants sont des réglages d'excitation, d'habitude ou de stress — pas une « fatalité ».",
      "Les chiens apprennent par répétitions courtes et environnement clair, comme nous.",
    ],
  },
  {
    id: "watch",
    title: "Ce qui mérite d'être observé",
    bullets: [
      "Changement brutal d'appétit, d'énergie ou de sommeil sur plusieurs jours.",
      "Douleur apparente, boiterie, gémissements à la manipulation.",
      "Agressivité qui empêche la vie quotidienne ou blessure d'humain/chien.",
    ],
  },
  {
    id: "support",
    title: "Quand faire appel à un pro",
    bullets: [
      "Si vous ne vous sentez pas en sécurité.",
      "Si la situation empire malgré des efforts cohérents sur plusieurs semaines.",
      "Un vétérinaire peut écarter une douleur ; un éducateur certifié peut adapter le plan.",
    ],
  },
  {
    id: "disclaimer",
    title: "Rappel",
    bullets: [
      "Animo54 n'est pas un substitut à un avis vétérinaire. En cas de doute santé, appelez votre clinique.",
    ],
  },
];

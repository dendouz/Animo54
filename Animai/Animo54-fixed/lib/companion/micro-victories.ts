const MESSAGES = [
  "Un petit pas compte autant qu'un grand discours.",
  "La cohérence bat la perfection — encore aujourd'hui.",
  "Si vous avez essayé quelque chose de calme, c'est déjà du travail.",
  "Les chiens apprennent sur des répétitions — vous en êtes une.",
  "Respirer et ralentir, c'est aussi un entraînement.",
  "Ce n'est pas une ligne droite : une courbe douce suffit.",
];

export function pickEncouragement(seed?: string): string {
  if (!seed) return MESSAGES[Math.floor(Math.random() * MESSAGES.length)];
  let h = 0;
  for (let i = 0; i < seed.length; i++)
    h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return MESSAGES[h % MESSAGES.length];
}

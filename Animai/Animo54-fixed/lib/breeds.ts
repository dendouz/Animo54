/**
 * Liste de races de chiens pour la recherche onboarding.
 * Utilisée avec filtre par saisie, pas affichée en bloc.
 */
export const DOG_BREEDS: string[] = [
  "Berger allemand",
  "Berger australien",
  "Berger belge",
  "Berger des Pyrénées",
  "Berger de Brie",
  "Beagle",
  "Bichon maltais",
  "Bouledogue français",
  "Bouledogue anglais",
  "Boxer",
  "Caniche",
  "Carlin",
  "Cavalier King Charles",
  "Chihuahua",
  "Cocker spaniel",
  "Dalmatien",
  "Dobermann",
  "Épagneul breton",
  "Golden retriever",
  "Husky sibérien",
  "Jack Russell",
  "Labrador",
  "Lévrier",
  "Malinois",
  "Malamute de l'Alaska",
  "Mastiff",
  "Pinscher",
  "Pitbull",
  "Rottweiler",
  "Shiba Inu",
  "Teckel",
  "Terrier écossais",
  "West Highland white terrier",
  "Yorkshire terrier",
  "Akita",
  "American staffordshire",
  "Border collie",
  "Bull-terrier",
  "Cane corso",
  "Chow-chow",
  "Colley",
  "Dogue allemand",
  "Épagneul",
  "Fox-terrier",
  "Setter anglais",
  "Shar-pei",
  "Staffordshire bull terrier",
  "Whippet",
  "Samoyède",
  "Basset hound",
  "Beauceron",
  "Berger blanc suisse",
  "Berger hollandais",
  "Braque",
  "Briard",
  "Cocker américain",
  "Dogue argentin",
  "Épagneul papillon",
  "Lévrier afghan",
  "Mâtin napolitain",
  "Pékinois",
  "Saint-bernard",
  "Spitz",
  "Terre-neuve",
];

const BREEDS_LOWER = DOG_BREEDS.map((b) => b.toLowerCase());

/**
 * Retourne les races dont le nom contient la requête (insensible à la casse).
 * Limite à 15 résultats pour l'autocomplétion.
 */
export function searchBreeds(query: string, limit = 15): string[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const out: string[] = [];
  for (let i = 0; i < DOG_BREEDS.length && out.length < limit; i++) {
    if (BREEDS_LOWER[i].includes(q)) out.push(DOG_BREEDS[i]);
  }
  return out;
}

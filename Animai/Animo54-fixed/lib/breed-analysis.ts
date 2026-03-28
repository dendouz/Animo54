/**
 * Analyse d'image : détection de chien puis estimation de race.
 * Règle métier : aucune race retournée sans détection préalable d'un chien.
 *
 * ÉTAPE 1 — checkDogInImage : détecter si un chien est présent.
 * ÉTAPE 2 — estimateBreedFromImage : estimer la race (appelée uniquement si étape 1 = true).
 *
 * Aucune IA branchée actuellement : pas de résultat inventé ni simulé.
 * Brancher ici vos APIs / modèles (détection puis estimation).
 */

export type BreedEstimate = {
  breed: string;
  confidence?: number;
};

/** Résultat de l'analyse : chien détecté ou non ; si oui, race + confiance. */
export type AnalyzeDogImageResult =
  | { dogDetected: false }
  | { dogDetected: true; breed: string; confidence?: number };

/**
 * ÉTAPE 1 — Détection de chien sur l'image.
 * Seule source de vérité pour « chien présent ». Si false → l'analyse de race n'est jamais lancée.
 *
 * À BRANCHER : appel à votre API ou modèle de détection (object detection, classifieur chien, etc.).
 * Tant qu'aucune IA n'est branchée, retourne false pour ne jamais inventer de résultat.
 */
export async function checkDogInImage(
  _imageUri: string
): Promise<boolean> {
  // Aucune IA de détection branchée : on ne prétend jamais qu'un chien est présent.
  // Remplacer par : envoi de l'image à votre API, puis return true seulement si un chien est détecté.
  return false;
}

/**
 * ÉTAPE 2 — Estimation de la race. Appelée uniquement lorsque checkDogInImage a retourné true.
 *
 * À BRANCHER : appel à votre API ou modèle d'estimation de race.
 * Tant qu'aucune IA n'est branchée, on lance une erreur pour ne jamais afficher de race inventée.
 */
export async function estimateBreedFromImage(
  _imageUri: string
): Promise<BreedEstimate> {
  throw new Error(
    "API d'estimation de race non branchée. Implémenter estimateBreedFromImage avec votre modèle/API."
  );
}

/**
 * Flux fiable :
 * 1. Détection : un chien est-il présent ?
 * 2. Si non → annuler, ne pas estimer, ne jamais retourner de race.
 * 3. Si oui → estimer la race et retourner le résultat (réel, pas simulé).
 */
export async function analyzeDogImage(
  imageUri: string
): Promise<AnalyzeDogImageResult> {
  const dogDetected = await checkDogInImage(imageUri);
  if (!dogDetected) {
    return { dogDetected: false };
  }

  const { breed, confidence } = await estimateBreedFromImage(imageUri);
  return { dogDetected: true, breed, confidence };
}

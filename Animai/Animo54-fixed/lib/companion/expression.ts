import type { PrimaryChallengeId } from "@/lib/onboarding/profile";

/** Reformulation « besoin / émotion » — à brancher sur le défi principal du profil. */
export function getExpressionLens(primary: PrimaryChallengeId | null): {
  title: string;
  lead: string;
  reformulations: string[];
  needs: string[];
} {
  const core: Record<
    PrimaryChallengeId,
    { reformulations: string[]; needs: string[] }
  > = {
    barking: {
      reformulations: [
        "« Je suis trop stimulé ou j'anticipe quelque chose. »",
        "« J'ai besoin d'aide pour me calmer avant l'événement. »",
      ],
      needs: [
        "Prévisibilité et calme côté humain",
        "Des sorties émotionnelles saines (reniflage, mastication)",
      ],
    },
    mouthing: {
      reformulations: [
        "« J'ai du mal à réguler mon excitation avec ma bouche. »",
        "« Je teste le monde avec les dents quand je suis fatigué ou surexcité. »",
      ],
      needs: [
        "Des débouchés autorisés pour mordiller",
        "Des pauses avant la saturation",
      ],
    },
    cleanliness: {
      reformulations: [
        "« Je n'ai pas encore le même rythme que vous. »",
        "« J'ai besoin de repères clairs pour me soulager au bon moment. »",
      ],
      needs: [
        "Horaires de sortie clairs",
        "Réussites fréquentes plutôt que gros écarts",
      ],
    },
    separation_anxiety: {
      reformulations: [
        "« Les départs me mettent en alerte. »",
        "« J'ai besoin de prévoir plutôt que d'être surpris. »",
      ],
      needs: [
        "Des absences courtes et répétables au début",
        "Un environnement calme et prévisible",
      ],
    },
    leash_pulling: {
      reformulations: [
        "« La rue = énormément d'infos — j'accélère. »",
        "« Je ne sais pas encore que la laisse détendue « paie ». »",
      ],
      needs: [
        "Des pauses qui récompensent le relâchement",
        "Des parcours faciles pour apprendre",
      ],
    },
    jumping: {
      reformulations: [
        "« Je suis content — mais je ne sais pas comment l'exprimer autrement. »",
        "« Le contact arrive quand je suis haut — ça a marché avant. »",
      ],
      needs: [
        "Une règle simple : contact au sol",
        "Des alternatives pour la joie (jeu au sol, reniflage)",
      ],
    },
    fear_stress: {
      reformulations: [
        "« C'est trop fort pour moi là, maintenant. »",
        "« J'ai besoin de distance pour me sentir en sécurité. »",
      ],
      needs: [
        "Du choix et de la distance",
        "Des associations positives très courtes",
      ],
    },
    socialization: {
      reformulations: [
        "« Je ne sais pas encore lire les autres à votre vitesse. »",
        "« J'ai besoin de doses petites pour apprendre sans déborder. »",
      ],
      needs: [
        "Des rencontres courtes qui finissent bien",
        "Un humain qui protège l'intensité",
      ],
    },
    basic_obedience: {
      reformulations: [
        "« Parfois je ne comprends pas ce que vous attendez dans ce contexte. »",
        "« J'ai besoin de clarté et de récompenses au bon timing. »",
      ],
      needs: [
        "Un critère unique par exercice",
        "Des répétitions courtes et positives",
      ],
    },
    better_understanding: {
      reformulations: [
        "« Je réagis à un monde que vous ne voyez pas toujours comme moi. »",
        "« Mes signaux sont parfois subtils avant le grand comportement. »",
      ],
      needs: [
        "Observer sans juger quelques moments clés",
        "Ajuster l'environnement avant de « corriger »",
      ],
    },
  };

  const p = primary ?? "better_understanding";
  const block = core[p] ?? core.better_understanding;

  return {
    title: "Ce que votre chien essaie peut-être de dire",
    lead: "Ce n'est pas une vérité absolue — une grille pour transformer la frustration en piste d'action.",
    reformulations: block.reformulations,
    needs: block.needs,
  };
}

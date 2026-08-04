/**
 * Conserve la saisie en cours sur le téléphone.
 *
 * Un formulaire perdu à la quatrième photo est un formulaire qu'on ne remplit
 * pas une seconde fois. Or il se perd pour trois raisons ordinaires sur un
 * chantier : un appel entrant, un passage dans une autre application le temps
 * de vérifier une adresse, ou le navigateur d'un téléphone d'entrée de gamme
 * qui décharge l'onglet pour récupérer de la mémoire.
 *
 * Les identifiants des photos déjà envoyées font partie du brouillon. Après un
 * rechargement, elles sont toujours en ligne : rien n'est renvoyé.
 */

const CLE = "bois-du-doubs.brouillon";

export type Brouillon = {
  readonly titre: string;
  readonly commune: string;
  readonly description: string;
  readonly photos: readonly { readonly id: string; readonly url: string }[];
};

const brouillonVide: Brouillon = {
  titre: "",
  commune: "",
  description: "",
  photos: [],
};

function estBrouillon(valeur: unknown): valeur is Brouillon {
  if (typeof valeur !== "object" || valeur === null) return false;
  const objet = valeur as Record<string, unknown>;
  return (
    typeof objet.titre === "string" &&
    typeof objet.commune === "string" &&
    typeof objet.description === "string" &&
    Array.isArray(objet.photos)
  );
}

export function lireBrouillon(): Brouillon | null {
  try {
    const brut = window.localStorage.getItem(CLE);
    if (!brut) return null;
    const valeur: unknown = JSON.parse(brut);
    // Un brouillon écrit par une version précédente du formulaire ne doit pas
    // faire planter l'écran au chargement : il est simplement ignoré.
    if (!estBrouillon(valeur)) return null;
    if (
      !valeur.titre &&
      !valeur.commune &&
      !valeur.description &&
      valeur.photos.length === 0
    ) {
      return null;
    }
    return valeur;
  } catch {
    // Navigation privée sur iOS, quota dépassé, stockage désactivé. Rien de
    // tout ça ne doit empêcher de publier.
    return null;
  }
}

export function ecrireBrouillon(brouillon: Brouillon): void {
  try {
    window.localStorage.setItem(CLE, JSON.stringify(brouillon));
  } catch {
    /* Voir ci-dessus : le brouillon est un confort, pas une dépendance. */
  }
}

export function effacerBrouillon(): void {
  try {
    window.localStorage.removeItem(CLE);
  } catch {
    /* idem */
  }
}

export { brouillonVide };

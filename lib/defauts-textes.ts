/**
 * Le texte d'origine, posé dans le champ plutôt qu'écrit en gris derrière.
 *
 * L'écran montrait les valeurs livrées en **indice** : le champ était vide, et
 * le texte d'origine apparaissait en gris tant qu'on n'écrivait rien. La règle
 * « vider rétablit l'origine » était sauve, et l'usage réel ne l'était pas :
 * corriger un mot dans une phrase de trente demandait de retaper les trente.
 *
 * Les deux tiennent ensemble avec un aller-retour symétrique :
 *
 * - **à la lecture**, un champ vide est rempli avec son texte d'origine, donc
 *   le formulaire s'ouvre sur une phrase modifiable ;
 * - **à l'écriture**, une valeur identique à son origine est reposée à vide,
 *   donc la base ne stocke que ce que le client a vraiment changé.
 *
 * Ce que ça préserve, et qui est le cœur du montage : `content/fr/site.ts`
 * reste le document de référence, un dépôt neuf affiche un site complet sans
 * une ligne en base, et effacer un champ fait revenir l'original. Ce que ça
 * change : rien pour le site, tout pour la main qui corrige.
 *
 * **Le module n'importe rien**, comme `fusion-textes.ts` et pour la même
 * raison : les origines arrivent en paramètre. C'est ce qui permet d'éprouver
 * l'aller-retour avec le coureur de tests de Node, sans base, sans Next et
 * sans Payload. Un import sans extension ne s'y résout pas, et un import avec
 * extension ferait dépendre le module de la façon dont chaque outil résout ses
 * chemins.
 */

export type ListeDorigine = {
  /** Les lignes que le dépôt écrit. */
  readonly lignes: readonly Readonly<Record<string, unknown>>[];
  /** Les colonnes qui décident si une ligne a changé. */
  readonly cles: readonly string[];
};

export type Origines = {
  /** Les champs de texte simple, et ce que le dépôt écrit pour chacun. */
  readonly textes: Readonly<Record<string, string>>;
  /**
   * Les listes, par nom de champ.
   *
   * Déclaratives plutôt que codées une par une : les métiers, les paragraphes
   * et les questions suivent la même règle, et la quatrième liste ne devra pas
   * ajouter un troisième `if` ici.
   */
  readonly listes: Readonly<Record<string, ListeDorigine>>;
};

const vide = (valeur: unknown): boolean =>
  valeur === undefined ||
  valeur === null ||
  (typeof valeur === "string" && valeur.trim().length === 0);

const memeTexte = (valeur: unknown, origine: string): boolean =>
  typeof valeur === "string" && valeur.trim() === origine.trim();

/**
 * Deux listes sont identiques si elles ont les mêmes lignes, dans le même
 * ordre. Les champs annexes que Payload ajoute à chaque ligne, dont son `id`,
 * sont ignorés : ils changent à chaque enregistrement sans que le client ait
 * touché à quoi que ce soit.
 */
function memesLignes(
  valeur: unknown,
  origine: readonly Readonly<Record<string, unknown>>[],
  cles: readonly string[],
): boolean {
  if (!Array.isArray(valeur) || valeur.length !== origine.length) return false;

  return valeur.every((ligne, rang) => {
    if (typeof ligne !== "object" || ligne === null) return false;
    const attendue = origine[rang];
    if (!attendue) return false;
    return cles.every((cle) =>
      memeTexte((ligne as Record<string, unknown>)[cle], String(attendue[cle] ?? "")),
    );
  });
}

/** Ce que le formulaire reçoit : les champs vides portent leur origine. */
export function remplir<T extends Record<string, unknown>>(
  document: T | null | undefined,
  origines: Origines,
): T {
  const rempli: Record<string, unknown> = { ...(document ?? {}) };

  for (const [champ, origine] of Object.entries(origines.textes)) {
    if (vide(rempli[champ])) rempli[champ] = origine;
  }

  for (const [champ, liste] of Object.entries(origines.listes)) {
    const valeur = rempli[champ];
    if (!Array.isArray(valeur) || valeur.length === 0) {
      rempli[champ] = liste.lignes.map((ligne) => ({ ...ligne }));
    }
  }

  return rempli as T;
}

/**
 * Ce que la base reçoit : ce qui vaut son origine repart à vide.
 *
 * Un client qui saisirait mot pour mot le texte d'origine obtient donc un
 * champ vide en base. C'est le même affichage, et c'est le bon état : le
 * jour où le texte de référence change dans le dépôt, ce champ suivra au lieu
 * de rester figé sur une copie.
 */
export function depouiller<T extends Record<string, unknown>>(
  donnees: T | null | undefined,
  origines: Origines,
): T {
  const nettoye: Record<string, unknown> = { ...(donnees ?? {}) };

  for (const [champ, origine] of Object.entries(origines.textes)) {
    if (champ in nettoye && memeTexte(nettoye[champ], origine)) nettoye[champ] = null;
  }

  for (const [champ, liste] of Object.entries(origines.listes)) {
    if (champ in nettoye && memesLignes(nettoye[champ], liste.lignes, liste.cles)) {
      nettoye[champ] = [];
    }
  }

  return nettoye as T;
}

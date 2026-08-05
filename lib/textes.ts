import { unstable_cache } from "next/cache";
import { getPayload } from "payload";

import { entreprise, site } from "../content/fr/site";
import config from "../payload.config";
import { ETIQUETTE_TEXTES } from "./etiquettes";

/**
 * Les textes affichés, une fois la base posée sur les valeurs par défaut.
 *
 * C'est le seul endroit du site qui sait que des textes peuvent venir de deux
 * sources. Toutes les pages appellent `lireTextes()` et n'ont plus à savoir
 * lequel des deux a gagné.
 */

export type TextesAffiches = {
  readonly entreprise: {
    readonly telephone: string;
    readonly courriel: string;
    readonly adresse: string;
    readonly horaires: string;
  };
  readonly accueil: { readonly titre: string; readonly intro: string };
  readonly savoirFaire: {
    readonly intro: string;
    readonly metiers: readonly {
      readonly numero: string;
      readonly titre: string;
      readonly texte: string;
    }[];
  };
  readonly atelier: {
    readonly intro: string;
    readonly paragraphes: readonly string[];
  };
  readonly contact: { readonly intro: string };
};

/**
 * Une chaîne venue de la base ne remplace la valeur par défaut que si elle
 * porte quelque chose.
 *
 * `??` ne suffirait pas : Payload renvoie une chaîne vide, jamais `null`, pour
 * un champ qu'on a rempli puis effacé. C'est exactement le geste par lequel le
 * client rétablit le texte d'origine, donc c'est le cas qui compte le plus.
 */
function ou(valeur: unknown, defaut: string): string {
  return typeof valeur === "string" && valeur.trim().length > 0
    ? valeur.trim()
    : defaut;
}

type TextesBruts = Record<string, unknown>;

function fusionner(brut: TextesBruts | null): TextesAffiches {
  const t = brut ?? {};

  const metiersBase = site.savoirFaire.metiers;
  const metiersSaisis = Array.isArray(t.metiers) ? t.metiers : [];

  /**
   * Les métiers gardent leur numéro d'origine, jamais celui de la base.
   *
   * Le numéro est une donnée d'affichage, pas de contenu : c'est le rang dans
   * la grille. Le laisser saisir ouvrirait la porte à deux « 02 » et à un
   * trou entre 01 et 04, pour une valeur que personne n'a envie de gérer.
   */
  const metiers =
    metiersSaisis.length > 0
      ? metiersSaisis.map((entree, rang) => {
          const saisi = (entree ?? {}) as TextesBruts;
          const defaut = metiersBase[rang] ?? metiersBase[0];
          return {
            numero: String(rang + 1).padStart(2, "0"),
            titre: ou(saisi.titre, defaut?.titre ?? ""),
            texte: ou(saisi.texte, defaut?.texte ?? ""),
          };
        })
      : metiersBase;

  const paragraphesSaisis = Array.isArray(t.atelierParagraphes)
    ? t.atelierParagraphes
        .map((entree) => ou((entree as TextesBruts)?.texte, ""))
        .filter((texte) => texte.length > 0)
    : [];

  return {
    entreprise: {
      telephone: ou(t.telephone, entreprise.telephone),
      courriel: ou(t.courriel, entreprise.courriel),
      adresse: ou(t.adresse, entreprise.adresse),
      horaires: ou(t.horaires, entreprise.horaires),
    },
    accueil: {
      titre: ou(t.accueilTitre, site.accueil.titre),
      intro: ou(t.accueilIntro, site.accueil.intro),
    },
    savoirFaire: {
      intro: ou(t.savoirFaireIntro, site.savoirFaire.intro),
      metiers,
    },
    atelier: {
      intro: ou(t.atelierIntro, site.atelier.intro),
      paragraphes:
        paragraphesSaisis.length > 0
          ? paragraphesSaisis
          : site.atelier.paragraphes,
    },
    contact: { intro: ou(t.contactIntro, site.contact.intro) },
  };
}

export const lireTextes = unstable_cache(
  async (): Promise<TextesAffiches> => {
    try {
      const payload = await getPayload({ config });
      const brut = await payload.findGlobal({ slug: "textes", depth: 0 });
      // Le type généré par Payload est précis, `fusionner` travaille sur des
      // valeurs inconnues qu'elle vérifie une par une. Passer par `unknown`
      // dit ce transfert plutôt que de le forcer.
      return fusionner(brut as unknown as TextesBruts);
    } catch {
      /**
       * Aucune base au bout du fil.
       *
       * C'est le cas pendant `next build`, qui tourne dans une image sans
       * PostgreSQL. Le site se construit alors sur les valeurs de
       * `content/fr/site.ts`, c'est-à-dire sur un contenu complet et juste.
       * C'est le principal bénéfice du montage : une panne de base dégrade
       * vers le texte d'origine au lieu de vider les pages.
       */
      return fusionner(null);
    }
  },
  ["textes-du-site"],
  { tags: [ETIQUETTE_TEXTES] },
);

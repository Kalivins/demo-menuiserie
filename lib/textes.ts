import { unstable_cache } from "next/cache";
import { getPayload } from "payload";

import { entreprise, site } from "../content/fr/site";
import config from "../payload.config";
import { ETIQUETTE_TEXTES } from "./etiquettes";
import { resoudreImages, type CleImage, type SourceRendue } from "./image-site";
import {
  fusionner,
  type Defauts,
  type TextesAffiches,
  type TextesBruts,
} from "./fusion-textes";

/**
 * Les textes affichés, une fois la base posée sur les valeurs par défaut.
 *
 * C'est le seul endroit du site qui sait que des textes peuvent venir de deux
 * sources. Toutes les pages appellent `lireTextes()` et n'ont plus à savoir
 * lequel des deux a gagné.
 *
 * La règle de fusion, elle, vit dans `fusion-textes.ts`, sans aucun import :
 * c'est ce qui permet de la tester sans base, sans Next et sans Payload.
 */

export type Affichage = TextesAffiches & {
  readonly images: Record<CleImage, SourceRendue>;
};

export type { TextesAffiches };

/** Ce que le dépôt écrit, et qui gagne dès qu'un champ est laissé vide. */
const DEFAUTS: Defauts = {
  entreprise: {
    telephone: entreprise.telephone,
    courriel: entreprise.courriel,
    adresse: entreprise.adresse,
    horaires: entreprise.horaires,
  },
  accueil: { titre: site.accueil.titre, intro: site.accueil.intro },
  savoirFaire: {
    intro: site.savoirFaire.intro,
    metiers: site.savoirFaire.metiers,
  },
  atelier: {
    intro: site.atelier.intro,
    paragraphes: site.atelier.paragraphes,
  },
  contact: { intro: site.contact.intro },
  questions: site.questions.liste,
};

export const lireTextes = unstable_cache(
  async (): Promise<Affichage> => {
    try {
      const payload = await getPayload({ config });
      /**
       * `depth: 1`, et c'est le mode avancé qui l'impose.
       *
       * À profondeur zéro, une image choisie par le client revient comme un
       * simple identifiant : ni adresse, ni dimensions, ni tailles dérivées,
       * donc rien à afficher. La requête coûte une jointure de plus, une fois,
       * et son résultat vit dans le même cache que les textes.
       */
      const brut = await payload.findGlobal({ slug: "textes", depth: 1 });
      // Le type généré par Payload est précis ; `fusionner` travaille sur des
      // valeurs inconnues qu'elle vérifie une par une. Passer par `unknown`
      // dit ce transfert plutôt que de le forcer.
      return {
        ...fusionner(brut as unknown as TextesBruts, DEFAUTS),
        images: resoudreImages(brut as unknown as Record<string, unknown>, site.images),
      };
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
      return { ...fusionner(null, DEFAUTS), images: resoudreImages(null, site.images) };
    }
  },
  ["textes-du-site"],
  { tags: [ETIQUETTE_TEXTES] },
);

import { headers } from "next/headers";
import { getPayload } from "payload";

import { FormulaireTextes } from "../../../../components/espace/FormulaireTextes";
import { entreprise, site } from "../../../../content/fr/site";
import config from "../../../../payload.config";

export const dynamic = "force-dynamic";

/**
 * L'écran des textes.
 *
 * Il envoie deux choses au formulaire : ce que le client a saisi, et ce que
 * `content/fr/site.ts` dit par défaut. Le second sert à afficher le texte
 * d'origine sous chaque champ laissé vide, ce qui est la seule façon de rendre
 * la mécanique compréhensible. Sans cet affichage, un champ vide est
 * indistinguable d'un texte manquant.
 */
export default async function EcranTextes() {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: await headers() });

  const saisis = await payload.findGlobal({
    slug: "textes",
    depth: 0,
    overrideAccess: false,
    user,
  });

  return (
    <FormulaireTextes
      saisis={{
        telephone: saisis?.telephone ?? "",
        courriel: saisis?.courriel ?? "",
        adresse: saisis?.adresse ?? "",
        horaires: saisis?.horaires ?? "",
        accueilTitre: saisis?.accueilTitre ?? "",
        accueilIntro: saisis?.accueilIntro ?? "",
        savoirFaireIntro: saisis?.savoirFaireIntro ?? "",
        atelierIntro: saisis?.atelierIntro ?? "",
        contactIntro: saisis?.contactIntro ?? "",
        metiers: (saisis?.metiers ?? []).map((metier) => ({
          titre: metier?.titre ?? "",
          texte: metier?.texte ?? "",
        })),
        atelierParagraphes: (saisis?.atelierParagraphes ?? []).map(
          (paragraphe) => paragraphe?.texte ?? "",
        ),
      }}
      origines={{
        telephone: entreprise.telephone,
        courriel: entreprise.courriel,
        adresse: entreprise.adresse,
        horaires: entreprise.horaires,
        accueilTitre: site.accueil.titre,
        accueilIntro: site.accueil.intro,
        savoirFaireIntro: site.savoirFaire.intro,
        atelierIntro: site.atelier.intro,
        contactIntro: site.contact.intro,
        metiers: site.savoirFaire.metiers.map((metier) => ({
          titre: metier.titre,
          texte: metier.texte,
        })),
        atelierParagraphes: [...site.atelier.paragraphes],
      }}
    />
  );
}

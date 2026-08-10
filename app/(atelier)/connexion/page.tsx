import type { Metadata } from "next";

import { FormulaireConnexion } from "../../../components/FormulaireConnexion";
import { chemins } from "../../../content/fr/chemins";
import { compteExemple, demonstration } from "../../../content/fr/exemple";
import { connexion } from "../../../content/fr/publier";

export const dynamic = "force-dynamic";

// Sans ça, les deux écrans de l'atelier héritent du titre de la mise en page
// et l'onglet annonce « Ajouter un chantier » sur la page de connexion.
export const metadata: Metadata = { title: connexion.titre };

export default function Connexion() {
  // Même règle que le pied de page, et pour la même raison : par défaut oui.
  // Un oubli de réglage laisse le bloc, ce qui se voit immédiatement chez un
  // client. L'oubli inverse est silencieux, et il coûte un visiteur qui avait
  // déjà décidé d'essayer.
  const estDemonstration = process.env.SITE_DEMONSTRATION !== "non";

  return (
    <>
      <FormulaireConnexion />

      {estDemonstration && (
        <section className="mt-10 border-t border-filet pt-8 text-sm leading-relaxed">
          <p className="surtitre">{demonstration.titre}</p>
          <p className="mt-3 text-cendre">{demonstration.intro}</p>

          {/* Sélectionnables d'un double-clic, donc en <code> et non dans une
              phrase. Un identifiant qu'il faut recopier à la main depuis un
              paragraphe se recopie de travers une fois sur trois. */}
          <dl className="mt-5 grid gap-2">
            <div className="flex flex-wrap gap-x-3">
              <dt className="text-cendre">{demonstration.courrielLibelle}</dt>
              <dd>
                <code>{compteExemple.courriel}</code>
              </dd>
            </div>
            <div className="flex flex-wrap gap-x-3">
              <dt className="text-cendre">{demonstration.motDePasseLibelle}</dt>
              <dd>
                <code>{compteExemple.motDePasse}</code>
              </dd>
            </div>
          </dl>

          <p className="mt-6 text-cendre">{demonstration.backOfficeAide}</p>
          <p className="mt-3">
            <a className="cible-tactile" href={chemins.backOffice}>
              {demonstration.backOffice}
            </a>
          </p>
        </section>
      )}
    </>
  );
}

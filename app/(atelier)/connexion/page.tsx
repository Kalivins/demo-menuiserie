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
        // `espace` porte le centrage et la largeur maximale, et il est posé sur
        // le formulaire lui-même. Un bloc voisin sans lui se retrouvait collé
        // au bord gauche de l'écran, hors de la colonne, et rogné.
        //
        // Cette mise en page n'a pas de conteneur commun parce qu'elle a sa
        // propre racine : l'écran de l'atelier ne charge ni la feuille de style
        // du site public, ni son en-tête, ni son pied de page, pour rester
        // léger sur une 4G de chantier.
        <div className="espace">
          <section className="note">
            <p className="etiquette">{demonstration.titre}</p>
            <p className="aide">{demonstration.intro}</p>

            {/* `user-select: all` pour que le double-clic prenne la valeur
                entière. Un identifiant recopié à la main se recopie de travers
                une fois sur trois, et l'erreur ressemble ensuite à un mot de
                passe refusé. */}
            <dl className="identifiants">
              <dt>{demonstration.courrielLibelle}</dt>
              <dd>{compteExemple.courriel}</dd>
              <dt>{demonstration.motDePasseLibelle}</dt>
              <dd>{compteExemple.motDePasse}</dd>
            </dl>

            <p className="aide">{demonstration.backOfficeAide}</p>
            <p>
              <a className="lien-action" href={chemins.backOffice}>
                {demonstration.backOffice}
              </a>
            </p>
          </section>
        </div>
      )}
    </>
  );
}

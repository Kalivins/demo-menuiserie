import Link from "next/link";
import type { AdminViewServerProps } from "payload";

import { champs } from "../../content/fr/admin";
import { chemins } from "../../content/fr/chemins";
import { FormulaireCompte } from "./FormulaireCompte";

const mots = champs.utilisateurs.compte;

/**
 * L'écran de compte, à la place de celui de Payload.
 *
 * Il existe pour une seule raison : le sien change le mot de passe sans
 * demander l'ancien. C'est cohérent avec une session de deux heures, et ça ne
 * l'est plus avec les trente jours que ce projet a choisis pour survivre à un
 * mois sans publication. Un téléphone déverrouillé qui traîne permettait donc
 * de choisir un autre mot de passe et d'enfermer dehors son propriétaire.
 *
 * La règle elle-même vit dans le crochet `beforeChange` de la collection, pas
 * ici. Cet écran ne fait que la rendre praticable : un formulaire qui refuse
 * sans dire pourquoi est une porte fermée sans poignée.
 *
 * Il porte aussi les deux sorties dont un client a besoin depuis un écran de
 * réglages : retourner à ses chantiers, et fermer sa session.
 */
export default function Compte(props: AdminViewServerProps) {
  /**
   * L'utilisateur vient de la requête, pas de `props.user`.
   *
   * `ServerProps` porte bien un champ `user`, et il arrive vide sur cette
   * vue-ci : l'écran s'affichait alors parfaitement blanc, en-tête compris,
   * sans la moindre erreur dans les journaux. C'est `initPageResult.req` qui
   * porte la session, et c'est de là que la vue d'origine la lit aussi.
   */
  const utilisateur = props.initPageResult?.req?.user ?? props.user;

  if (!utilisateur) return null;

  const prenom =
    typeof utilisateur === "object" && "prenom" in utilisateur &&
    typeof utilisateur.prenom === "string"
      ? utilisateur.prenom
      : "";

  return (
    <div className="compte">
      <header className="compte__entete">
        <h1 className="compte__grand-titre">{mots.titre}</h1>
        <p className="compte__intro">{mots.intro}</p>
        <p className="compte__identite">
          {mots.identite} <strong>{String(utilisateur.email ?? "")}</strong>
        </p>
      </header>

      <FormulaireCompte id={String(utilisateur.id)} prenom={prenom} />

      <nav className="action-ligne compte__sorties">
        <Link
          href={chemins.backOfficeChantiers}
          prefetch={false}
          className="action-ligne__bouton"
        >
          {mots.versChantiers}
        </Link>
        <a href={chemins.backOfficeSortie} className="action-ligne__bouton">
          {mots.sortie}
        </a>
      </nav>
    </div>
  );
}

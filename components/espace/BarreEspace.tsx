"use client";

import { usePathname } from "next/navigation";

import { chemins } from "../../content/fr/chemins";
import { espace } from "../../content/fr/espace";
import { cheminsApi } from "../../lib/televerser";

/**
 * La navigation de l'espace client.
 *
 * Composant client pour deux raisons, et une seule est visuelle. La première
 * est `aria-current` : marquer la page en cours demande de connaître l'adresse
 * courante, et aucune feuille de style ne peut poser cet attribut. La seconde
 * est la déconnexion, qui appelle l'API puis force une navigation complète.
 *
 * Quatre entrées, pas plus. La tentation d'un menu qui grandit avec les
 * fonctionnalités est exactement ce qui transforme un espace client en
 * back-office qu'on n'ouvre plus.
 */
export function BarreEspace() {
  const ici = usePathname();

  const liens = [
    { href: chemins.espace, texte: espace.navigation.chantiers },
    { href: chemins.espaceTextes, texte: espace.navigation.textes },
    { href: chemins.espaceCompte, texte: espace.navigation.compte },
  ];

  async function deconnecter() {
    try {
      await fetch(cheminsApi.deconnexion, {
        method: "POST",
        credentials: "same-origin",
      });
    } finally {
      // Navigation complète plutôt que `router.push` : le rendu serveur des
      // pages de l'espace a été fait avec une session, et il faut le jeter.
      window.location.assign(chemins.accueil);
    }
  }

  return (
    <header className="espace-barre">
      <nav className="espace-barre__liens" aria-label={espace.titre}>
        {liens.map((lien) => {
          const courant =
            lien.href === chemins.espace
              ? ici === chemins.espace
              : ici.startsWith(lien.href);
          return (
            <a
              key={lien.href}
              href={lien.href}
              aria-current={courant ? "page" : undefined}
              className="espace-barre__lien"
            >
              {lien.texte}
            </a>
          );
        })}
      </nav>

      <div className="espace-barre__actions">
        <a href={chemins.publier} className="bouton bouton-principal bouton-court">
          {espace.navigation.publier}
        </a>
        <a href={chemins.accueil} className="espace-barre__discret">
          {espace.navigation.voirSite}
        </a>
        <button
          type="button"
          onClick={deconnecter}
          className="espace-barre__discret"
        >
          {espace.navigation.deconnexion}
        </button>
      </div>
    </header>
  );
}

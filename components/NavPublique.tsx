"use client";

import { usePathname } from "next/navigation";

/**
 * La navigation du site public, et le seul composant client qu'il embarque.
 *
 * Le reste des pages publiques est entièrement rendu sur le serveur, et cette
 * exception mérite sa justification, parce qu'elle a un coût réel : un paquet
 * de plus à charger, à analyser et à hydrater sur chaque page.
 *
 * La raison est `aria-current="page"`. Marquer honnêtement la page en cours
 * demande de connaître l'adresse courante, et **aucune feuille de style ne
 * peut poser cet attribut**. On pourrait obtenir le trait laiton avec un
 * sélecteur CSS et un peu de ruse : un visiteur voyant aurait alors le repère
 * visuel, et quelqu'un qui navigue au lecteur d'écran n'aurait rien du tout.
 * Le repère visuel est la conséquence de l'attribut, jamais l'inverse.
 *
 * Le panneau mobile reçoit le même attribut, et reste un `<details>` sans une
 * ligne de JavaScript.
 */
export function NavPublique({
  liens,
  classeLien,
}: {
  liens: readonly { readonly href: string; readonly texte: string }[];
  classeLien: string;
}) {
  const ici = usePathname();

  return (
    <>
      {liens.map((lien) => {
        /**
         * Une fiche de chantier marque « Chantiers » comme page en cours.
         *
         * Comparer strictement laisserait la navigation sans repère dès qu'on
         * ouvre un chantier, alors qu'on est toujours dans cette section. La
         * racine, elle, se compare strictement : sinon elle serait courante
         * partout, puisque toute adresse commence par une barre oblique.
         */
        const courant =
          lien.href === "/" ? ici === "/" : ici.startsWith(lien.href);

        return (
          <a
            key={lien.href}
            href={lien.href}
            aria-current={courant ? "page" : undefined}
            className={classeLien}
          >
            {lien.texte}
          </a>
        );
      })}
    </>
  );
}

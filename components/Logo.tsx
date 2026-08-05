/**
 * La marque : un assemblage à queue d'aronde, vu de face.
 *
 * La queue d'aronde est le signe qu'un meuble a été fait par quelqu'un qui
 * savait le faire. Elle ne se visse pas, elle ne se colle pas, elle tient par
 * sa géométrie, et une machine bon marché ne sait pas la tailler. C'est le
 * seul symbole de menuiserie qui dit « massif » sans écrire le mot.
 *
 * Trois dessins ont précédé celui-ci, et chacun a échoué pour une raison
 * différente. Le premier posait deux trapèzes détachés, qui donnaient un seau.
 * Le deuxième enfermait l'assemblage dans un cadre, qui donnait une caisse.
 * Le troisième débordait du cadre et n'avait plus de silhouette, donc plus
 * rien d'un logo.
 *
 * Ce qui marche : **deux pièces pleines**, sans contour, qui se rejoignent le
 * long d'une couture. Trois détails la rendent juste plutôt que décorative.
 *
 * 1. Les queues **s'évasent vers le haut**. C'est cet évasement qui empêche
 *    l'assemblage de se défaire à la traction, et c'est ce qui distingue une
 *    queue d'aronde d'un simple tenon droit.
 * 2. La couture porte des **demi-queues aux deux bords**, comme sur un vrai
 *    assemblage, où les éléments extrêmes appartiennent toujours à la pièce
 *    percée.
 * 3. Un **trait sombre suit la couture**. Sans lui, les deux pièces se lisent
 *    comme un carré bicolore ; avec lui, l'œil voit deux morceaux de bois qui
 *    se touchent. À 26 px, c'est le seul détail qui reste lisible, et c'est
 *    celui qui porte tout le sens.
 */

/** La couture, partagée exactement par les deux pièces. */
const COUTURE = "L9,17 L7.5,9 L14.5,9 L13,17 L19,17 L17.5,9 L24.5,9 L23,17 L28,17";

export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {/* La pièce percée, en haut. `currentColor` : elle suit la couleur du
          texte qui l'entoure, donc la marque tient sur le fond sombre du site
          comme sur le fond clair d'un devis imprimé, sans second fichier. */}
      <path
        d={`M4,4 H28 V17 L23,17 L24.5,9 L17.5,9 L19,17 L13,17 L14.5,9 L7.5,9 L9,17 L4,17 Z`}
        fill="currentColor"
      />
      {/* La pièce à queues, en bas, toujours en laiton. */}
      <path d={`M4,17 ${COUTURE} L28,28 L4,28 Z`} fill="var(--color-laiton, #d6a75a)" />
      {/* Le joint. Il prend la couleur du fond, ce qui est sa seule limite :
          la marque suppose le fond sombre du site. Posée sur un fond clair,
          il faudrait passer cette valeur à la couleur de ce fond. */}
      <path
        d={`M4,17 ${COUTURE}`}
        fill="none"
        stroke="var(--color-nuit, #14100d)"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * La marque : une queue d'aronde.
 *
 * L'assemblage à queue d'aronde est le signe que le meuble a été fait par
 * quelqu'un qui savait le faire. Il ne se visse pas, il ne se colle pas, il
 * tient par sa géométrie, et une machine bon marché ne sait pas le tailler.
 * C'est le seul symbole de menuiserie qui dit « massif » sans écrire le mot,
 * et il a la géométrie qu'il faut pour tenir dans un favicon de 32 pixels.
 *
 * Deux pièces qui s'emboîtent, l'une pleine en laiton, l'autre en trait :
 * la marque montre l'assemblage plutôt que la pièce finie.
 *
 * `currentColor` sur la seconde pièce : le trait suit la couleur du texte qui
 * l'entoure, donc la marque fonctionne posée sur le fond sombre du site comme
 * sur le fond clair d'une facture, sans deuxième fichier.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {/* La pièce du bas, pleine. Ses deux queues montent dans l'autre, et
          elles s'évasent vers le haut : c'est cet évasement qui empêche
          l'assemblage de se défaire à la traction, et c'est ce qui distingue
          une queue d'aronde d'un simple tenon. */}
      <path
        d="M3,21 L9,21 L7,11 L15,11 L13,21 L21,21 L19,11 L27,11 L25,21 L29,21 L29,29 L3,29 Z"
        fill="var(--color-laiton, #d6a75a)"
      />
      {/* La pièce du haut, en trait, creusée des entures qui reçoivent les
          queues. Les deux tracés partagent exactement la même couture : c'est
          ce qui fait lire un assemblage plutôt que deux formes voisines. */}
      <path
        d="M3,3 H29 V21 L25,21 L27,11 L19,11 L21,21 L13,21 L15,11 L7,11 L9,21 L3,21 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

import Link from "next/link";

import { champs } from "../../content/fr/admin";
import { chemins } from "../../content/fr/chemins";

/**
 * Le retour au tableau de bord, en haut du menu.
 *
 * Payload n'en met aucun : depuis n'importe quel écran, le seul chemin de
 * retour est le petit logo posé à côté du fil d'Ariane, qui ne ressemble pas à
 * un bouton et que personne ne pense à cliquer. Le menu, lui, liste les
 * collections et s'arrête là.
 *
 * Il est posé en tête plutôt qu'en pied : c'est le point de départ de tous les
 * autres, et le premier élément d'une liste est celui qu'on trouve sans
 * chercher.
 */
export function LienTableauDeBord() {
  return (
    <Link href={chemins.backOffice} prefetch={false} className="lien-tableau">
      {champs.tableauDeBord}
    </Link>
  );
}

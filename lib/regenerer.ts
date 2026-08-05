import { revalidatePath, revalidateTag } from "next/cache";

import { chemins } from "../content/fr/chemins";
import { ETIQUETTE_CHANTIERS, ETIQUETTE_TEXTES } from "./etiquettes";

/**
 * Remet le site à jour après une publication.
 *
 * La fiche commerciale disait « le site se reconstruit tout seul ». Une vraie
 * reconstruction statique prend trente à soixante secondes et redémarre un
 * conteneur : le temps qu'elle finisse, le gérant a rangé son matériel et
 * repris la route sans rien voir. Ce qui se passe ici vide la requête mise en
 * cache et les trois pages concernées, en quelques millisecondes.
 *
 * Deux appels, et les deux servent. `revalidateTag` jette le résultat de la
 * requête PostgreSQL ; `revalidatePath` jette le rendu des pages qui s'en
 * servaient. Sans le premier, les pages se refabriqueraient à l'identique à
 * partir de données périmées.
 */
/**
 * Régénère tout le site.
 *
 * Un texte de page touche l'accueil, le savoir-faire, l'atelier, le contact et
 * le pied de page de chaque écran. Invalider trois chemins ne suffit pas, et
 * lister tous les chemins un par un serait une liste qui se périme au premier
 * ajout de page. `layout` invalide la mise en page et tout ce qu'elle contient.
 */
export function regenererLeSite(): void {
  try {
    revalidateTag(ETIQUETTE_TEXTES, "max");
    revalidatePath(chemins.accueil, "layout");
  } catch {
    /* Voir le commentaire de `regenererLesPages`. */
  }
}

export function regenererLesPages(slug?: string | null): void {
  try {
    // Le second argument est obligatoire depuis Next 16. `max` expire tout ce
    // qui porte l'étiquette au lieu de laisser vivre une entrée jusqu'à la fin
    // de son profil de durée : ici la publication est justement l'événement
    // qui rend l'ancienne réponse fausse.
    revalidateTag(ETIQUETTE_CHANTIERS, "max");
    revalidatePath(chemins.accueil);
    revalidatePath(chemins.realisations);
    if (slug) revalidatePath(`${chemins.realisations}/${slug}`);
  } catch {
    /**
     * `revalidateTag` n'existe que dans le contexte d'une requête Next.
     *
     * Les mêmes hooks tournent depuis le script d'amorçage, qui est un
     * processus Node ordinaire : l'appel y lève « static generation store
     * missing ». Laisser passer l'erreur ferait échouer l'amorçage sur une
     * opération sans objet, puisque aucun serveur ne tourne encore pour avoir
     * un cache à vider.
     */
  }
}

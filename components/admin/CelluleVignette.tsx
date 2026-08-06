/* eslint-disable @next/next/no-img-element -- La vignette fait 64 px et sort
   d'une taille déjà fabriquée par sharp à l'envoi. next/image la ferait
   recalculer à la volée, sur le processeur du serveur, pour un écran
   d'administration consulté quelques fois par mois. */
import Link from "next/link";
import type { DefaultServerCellComponentProps } from "payload";

import { chemins } from "../../content/fr/chemins";

/**
 * La vignette du chantier dans la liste du back-office.
 *
 * Une liste de chantiers sans photo, dans un back-office dont le contenu est
 * précisément des photos, oblige à ouvrir chaque ligne pour savoir de quel
 * chantier il s'agit. C'était le défaut le plus visible de l'interface par
 * défaut, et le plus facile à corriger.
 *
 * Composant **serveur**, ce qui est le point technique intéressant : la liste
 * charge les documents à faible profondeur, donc `rowData.photos` ne contient
 * que des identifiants. Un composant client devrait aller les chercher par le
 * réseau, ligne par ligne, après le rendu. Un composant serveur reçoit
 * `payload` dans ses propriétés et interroge la base pendant le rendu.
 *
 * Le coût est une requête par ligne, soit dix sur une page de liste. C'est
 * acceptable pour un écran consulté quelques fois par mois, et ça ne le serait
 * pas sur une page publique.
 */
export async function CelluleVignette({
  rowData,
  payload,
}: DefaultServerCellComponentProps) {
  const photos = rowData?.photos;
  const premiere = Array.isArray(photos) ? photos[0] : photos;
  if (premiere === undefined || premiere === null) return null;

  const id = typeof premiere === "object" ? premiere.id : premiere;
  if (id === undefined || id === null) return null;

  /**
   * `find` plutôt que `findByID`, et ce n'est pas un détail de style.
   *
   * `findByID` lève quand le document a disparu, et une photo supprimée à la
   * main en base casserait alors la liste entière plutôt qu'une ligne. Un
   * `try/catch` posé autour aurait fait le travail, au prix d'avaler aussi
   * toutes les autres erreurs, y compris celles qu'on veut voir. Une requête
   * qui rend zéro résultat dit la même chose sans rien masquer.
   */
  const resultat = await payload.find({
    collection: "photos",
    where: { id: { equals: id } },
    limit: 1,
    depth: 0,
    pagination: false,
  });

  const photo = resultat.docs[0];
  const apercu = photo?.sizes?.apercu?.url ?? photo?.url;
  if (!apercu) return null;

  const vignette = (
    <img
      src={apercu}
      alt=""
      width={64}
      height={48}
      style={{
        width: 64,
        height: 48,
        objectFit: "cover",
        display: "block",
        borderRadius: 2,
      }}
    />
  );

  const identifiant: unknown = rowData?.id;
  if (identifiant === undefined || identifiant === null) return vignette;

  // La photo mène à la fiche, comme le titre. Une image de 64 px est une cible
  // bien plus facile à viser au doigt qu'un mot souligné.
  return (
    <Link
      href={chemins.backOfficeChantier(identifiant as string | number)}
      prefetch={false}
      className="cellule-vignette"
    >
      {vignette}
    </Link>
  );
}

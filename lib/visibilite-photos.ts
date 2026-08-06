import type { PayloadRequest } from "payload";

/**
 * Reporte la visibilité d'un chantier sur ses photos.
 *
 * Masquer un chantier retirait sa fiche, sa liste et son entrée d'API, et
 * laissait ses **fichiers** servis à qui connaissait leur adresse. Or on
 * masque précisément parce qu'un client a demandé à ne pas apparaître, et une
 * adresse de photo circule : elle est dans le code source de la page tant
 * qu'elle est en ligne, et dans l'historique de n'importe quel navigateur.
 *
 * Payload applique le contrôle d'accès de la collection sur sa route de
 * fichiers, dérivées comprises, et accepte une clause `where`. Il suffit donc
 * que la photo porte elle-même l'information. C'est une dénormalisation, avec
 * ce que ça coûte : la valeur est juste tant que ce module la tient à jour, et
 * elle ment le jour où une écriture contourne les hooks.
 *
 * Le cas d'une photo partagée par deux chantiers, l'un visible et l'autre
 * masqué, se résout au dernier écrit. Le formulaire ne produit jamais ce cas ;
 * l'API le permet.
 */

type Identifiant = number | string;

function identifiants(valeur: unknown): Identifiant[] {
  if (!Array.isArray(valeur)) return [];
  return valeur
    .map((entree) =>
      typeof entree === "object" && entree !== null
        ? (entree as { id?: Identifiant }).id
        : (entree as Identifiant),
    )
    .filter(
      (id): id is Identifiant =>
        (typeof id === "number" || typeof id === "string") && id !== "",
    );
}

async function marquer(
  req: PayloadRequest,
  ids: Identifiant[],
  masquee: boolean,
): Promise<void> {
  if (ids.length === 0) return;
  await req.payload.update({
    collection: "photos",
    where: { id: { in: ids } },
    data: { masquee },
    // L'appel vient d'un hook déclenché par une écriture déjà autorisée. Sans
    // ce drapeau, le contrôle d'accès des photos s'appliquerait au serveur
    // lui-même et la synchronisation échouerait en silence.
    overrideAccess: true,
    depth: 0,
    req,
  });
}

export async function synchroniserVisibilitePhotos({
  doc,
  previousDoc,
  req,
}: {
  doc: Record<string, unknown>;
  previousDoc?: Record<string, unknown>;
  req: PayloadRequest;
}): Promise<void> {
  const actuelles = identifiants(doc?.photos);
  await marquer(req, actuelles, doc?.masque === true);

  /**
   * Les photos retirées du chantier reviennent visibles.
   *
   * Sans ça, une photo retirée d'un chantier masqué resterait interdite pour
   * toujours, y compris si on la rattache ensuite à un chantier en ligne. Ce
   * serait un 403 sur une image parfaitement publique, et personne ne
   * saurait pourquoi.
   */
  const precedentes = identifiants(previousDoc?.photos);
  const detachees = precedentes.filter((id) => !actuelles.includes(id));
  await marquer(req, detachees, false);
}

/** À la suppression d'un chantier, ses photos ne sont plus masquées par lui. */
export async function libererVisibilitePhotos({
  doc,
  req,
}: {
  doc: Record<string, unknown>;
  req: PayloadRequest;
}): Promise<void> {
  await marquer(req, identifiants(doc?.photos), false);
}

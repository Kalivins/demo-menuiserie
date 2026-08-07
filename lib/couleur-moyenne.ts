import sharp from "sharp";

/**
 * La couleur moyenne d'une photo, en hexadécimal.
 *
 * Elle sert de fond au cadre pendant que l'image se charge. Une photo en
 * `loading="lazy"` s'affiche comme un bloc vide jusqu'à son arrivée, et sur la
 * page des chantiers, en 4G de chantier, la galerie se découvrait comme une
 * colonne de rectangles. Un dégradé fixe disait déjà « un contenu est attendu
 * là » ; celle-ci dit en plus **lequel**, et l'image se pose alors sur un fond
 * de sa propre teinte plutôt que sur un trou.
 *
 * Le calcul est une réduction à un pixel, ce qui est exactement la moyenne
 * pondérée par la surface. `stats().dominant` a été essayé d'abord : il rend
 * la couleur la plus *fréquente*, ce qui sur une photo d'atelier est presque
 * toujours le noir des ombres, et le fond devenait uniformément sombre pour
 * toutes les photos.
 *
 * `removeAlpha` avant le brut : sans lui, un PNG à canal alpha rend quatre
 * octets par pixel et les composantes sont lues décalées, ce qui donne des
 * verts et des mauves qui ne sont dans aucune photo.
 *
 * Rendre `undefined` plutôt que lever : une couleur manquante coûte un fond
 * neutre, pas un envoi refusé. Une photo qui arrive sur un chantier ne doit
 * jamais être perdue pour un fond.
 */
export async function couleurMoyenne(donnees: Buffer): Promise<string | undefined> {
  try {
    const { data } = await sharp(donnees)
      .resize(1, 1, { fit: "cover" })
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    // Déstructuré plutôt qu'indexé : `noUncheckedIndexedAccess` est actif, et
    // `data[0]` vaut `number | undefined`. Le test rend la garde explicite au
    // lieu de l'affirmer avec un `!`.
    const [rouge, vert, bleu] = data;
    if (rouge === undefined || vert === undefined || bleu === undefined) {
      return undefined;
    }

    const enHexa = (composante: number) =>
      composante.toString(16).padStart(2, "0");

    return `#${enHexa(rouge)}${enHexa(vert)}${enHexa(bleu)}`;
  } catch {
    return undefined;
  }
}

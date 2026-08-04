import { limites } from "../content/fr/limites";

/**
 * Réduit une photo dans le navigateur, avant qu'elle parte sur le réseau.
 *
 * C'est la pièce qui rend l'ensemble utilisable. Une photo sortie d'un
 * téléphone récent pèse 4 à 8 Mo. Cinq d'entre elles font 30 Mo, et 30 Mo sur
 * une 4G de chantier à 400 ko/s, c'est douze minutes pendant lesquelles il ne
 * faut ni verrouiller l'écran ni changer d'application. Personne ne fait ça
 * deux fois. Après passage ici, la même photo pèse environ 300 ko, et les cinq
 * partent en une vingtaine de secondes.
 *
 * Compresser côté serveur ne servirait à rien : le trajet coûteux est
 * justement celui du téléphone au serveur.
 */

export type PhotoCompressee = {
  readonly fichier: File;
  readonly octetsAvant: number;
  readonly octetsApres: number;
  readonly largeur: number;
  readonly hauteur: number;
};

/**
 * `createImageBitmap` plutôt qu'un `Image` et son `onload`.
 *
 * Deux raisons, et la seconde n'est pas un détail. Il décode hors du fil
 * principal, donc l'aperçu n'est pas saccadé pendant la conversion. Et il
 * applique l'orientation EXIF : sans `imageOrientation: 'from-image'`, une
 * photo prise en tenant le téléphone verticalement arrive couchée sur le site,
 * ce qui est le premier bug qu'un client remonte.
 */
async function decoder(fichier: File): Promise<ImageBitmap> {
  return createImageBitmap(fichier, { imageOrientation: "from-image" });
}

function dimensionsCibles(
  largeur: number,
  hauteur: number,
): { largeur: number; hauteur: number } {
  const bordLong = Math.max(largeur, hauteur);
  if (bordLong <= limites.bordLongPx) return { largeur, hauteur };
  const facteur = limites.bordLongPx / bordLong;
  return {
    largeur: Math.round(largeur * facteur),
    hauteur: Math.round(hauteur * facteur),
  };
}

async function versBlob(
  toile: OffscreenCanvas | HTMLCanvasElement,
  type: string,
  qualite: number,
): Promise<Blob> {
  if ("convertToBlob" in toile) {
    return toile.convertToBlob({ type, quality: qualite });
  }
  return new Promise<Blob>((resoudre, rejeter) => {
    toile.toBlob(
      (blob) => (blob ? resoudre(blob) : rejeter(new Error("toBlob"))),
      type,
      qualite,
    );
  });
}

function creerToile(
  largeur: number,
  hauteur: number,
): OffscreenCanvas | HTMLCanvasElement {
  if (typeof OffscreenCanvas !== "undefined") {
    return new OffscreenCanvas(largeur, hauteur);
  }
  const toile = document.createElement("canvas");
  toile.width = largeur;
  toile.height = hauteur;
  return toile;
}

export async function compresser(fichier: File): Promise<PhotoCompressee> {
  const image = await decoder(fichier);
  try {
    const cible = dimensionsCibles(image.width, image.height);
    const toile = creerToile(cible.largeur, cible.hauteur);

    const contexte = toile.getContext("2d") as
      | OffscreenCanvasRenderingContext2D
      | CanvasRenderingContext2D
      | null;
    if (!contexte) throw new Error("canvas 2d indisponible");

    // Le redimensionnement par défaut d'un canvas crénelle les arêtes, et une
    // menuiserie photographie surtout des arêtes.
    contexte.imageSmoothingEnabled = true;
    contexte.imageSmoothingQuality = "high";
    contexte.drawImage(image, 0, 0, cible.largeur, cible.hauteur);

    /**
     * JPEG, pas WebP.
     *
     * WebP donnerait 20 % de moins à qualité égale, et le serveur reconvertit
     * de toute façon en WebP derrière. Mais l'encodeur WebP de Safari a
     * plusieurs années de comportements inégaux selon les versions d'iOS, et
     * la moitié du parc visé ici est un iPhone. Le JPEG est le format que tout
     * appareil encode correctement depuis quinze ans. Les 20 % se paient une
     * fois sur le réseau ; un envoi qui échoue se paie en abandon.
     */
    const blob = await versBlob(toile, "image/jpeg", limites.qualiteJpeg);

    const nom = fichier.name.replace(/\.[^.]+$/, "") || "photo";
    return {
      fichier: new File([blob], `${nom}.jpg`, { type: "image/jpeg" }),
      octetsAvant: fichier.size,
      octetsApres: blob.size,
      largeur: cible.largeur,
      hauteur: cible.hauteur,
    };
  } finally {
    // Sans ça, cinq photos de 12 Mpx laissent une centaine de mégaoctets de
    // bitmaps décodés en mémoire, et le navigateur d'un téléphone d'entrée de
    // gamme recharge l'onglet au milieu du formulaire.
    image.close();
  }
}

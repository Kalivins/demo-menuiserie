import path from "node:path";
import { fileURLToPath } from "node:url";

import type { CollectionConfig } from "payload";

import { champs } from "../content/fr/admin";

const dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Les photos de chantier.
 *
 * Le navigateur a déjà réduit le fichier avant de l'envoyer. sharp reprend
 * derrière pour deux raisons : le téléphone ne décide pas seul de la qualité
 * servie au visiteur, et une image qui arriverait sans être passée par la
 * compression du navigateur ne doit pas pouvoir peser 12 Mo sur le disque.
 */
export const Photos: CollectionConfig = {
  slug: "photos",
  labels: champs.photos.labels,
  admin: {
    group: champs.groupes.atelier,
    useAsTitle: "filename",
  },
  access: {
    // Le site public lit les photos sans être connecté. Tout le reste demande
    // une session.
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  upload: {
    staticDir: path.resolve(dirname, "../media"),
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],

    /**
     * Le fichier conservé est déjà une version d'affichage, pas un original.
     *
     * Garder l'original d'un appareil récent voudrait dire 4 à 8 Mo par photo,
     * pour un site qui n'en affiche jamais plus de 1600 px de large. Sur un
     * volume Docker sauvegardé toutes les nuits, la différence se compte en
     * gigaoctets au bout d'un an.
     */
    resizeOptions: {
      width: 2000,
      height: 2000,
      fit: "inside",
      withoutEnlargement: true,
    },
    formatOptions: {
      format: "webp",
      options: { quality: 80 },
    },

    /**
     * Trois tailles, servies en `srcset`.
     *
     * Un téléphone qui affiche une vignette de 160 px ne télécharge pas
     * l'image de 1600. C'est la moitié du poids d'une page de réalisations.
     */
    imageSizes: [
      {
        name: "apercu",
        width: 480,
        height: 360,
        fit: "cover",
        position: "centre",
        formatOptions: { format: "webp", options: { quality: 74 } },
      },
      {
        name: "moyenne",
        width: 960,
        withoutEnlargement: true,
        formatOptions: { format: "webp", options: { quality: 78 } },
      },
      {
        name: "grande",
        width: 1600,
        withoutEnlargement: true,
        formatOptions: { format: "webp", options: { quality: 80 } },
      },
    ],
    adminThumbnail: "apercu",
    crop: false,
    focalPoint: false,
  },

  /**
   * Aucun champ de texte alternatif, et c'est un choix, pas un oubli.
   *
   * Le réflexe serait d'en imposer un. Il ferait passer le formulaire de trois
   * champs à huit sur un téléphone, et il demanderait à quelqu'un qui pose une
   * fenêtre d'écrire cinq descriptions d'images. Le texte alternatif est donc
   * composé à l'affichage à partir du titre du chantier et de sa commune :
   * « Escalier en chêne, Pontarlier, photo 2 sur 4 ».
   *
   * Ce que ça coûte : un lecteur d'écran apprend de quel chantier il s'agit,
   * pas ce que la photo montre. C'est moins bien qu'une description écrite par
   * un humain, et c'est mieux qu'un champ laissé vide ou rempli au hasard,
   * qui est le résultat réel de l'autre solution.
   */
  fields: [],
};

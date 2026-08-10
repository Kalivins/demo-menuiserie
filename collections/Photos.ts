import path from "node:path";
import { fileURLToPath } from "node:url";

import type { CollectionConfig } from "payload";

import { champs } from "../content/fr/admin";
import { couleurMoyenne } from "../lib/couleur-moyenne";

const dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * En démonstration, personne ne dépose d'image.
 *
 * Les identifiants sont publics par conception, donc n'importe qui peut se
 * connecter et publier. Une image illégale déposée ici serait servie depuis mon
 * domaine, sous mon nom, et la remise à zéro horaire n'efface qu'après coup.
 *
 * Le refus vit dans l'accès de la collection et nulle part ailleurs. Griser le
 * bouton d'envoi ne protège de rien : le formulaire passe par l'API REST de
 * Payload avec le cookie de session, et cette même API répond à curl, à Postman
 * et au back-office. Fermer ici ferme les quatre portes d'un coup.
 *
 * `update` tombe avec `create` : sur une collection de fichiers, une mise à
 * jour remplace le fichier, ce qui rouvrirait exactement la même porte. La
 * suppression reste permise, elle ne fait entrer aucun contenu et la remise à
 * zéro rétablit les photos d'exemple.
 */
const enDemonstration = () => process.env.SITE_DEMONSTRATION !== "non";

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
    /**
     * La liste est remplacée par une grille.
     *
     * Payload alignait des noms de fichiers avec une vignette de 40 px et une
     * colonne « Masquée » affichant « faux ». Sur une collection qui ne
     * contient que des photographies, c'est la donnée la moins utile mise en
     * avant. La vue de remplacement reprend la requête paginée de Payload et
     * n'en refait aucune : voir le commentaire du composant.
     */
    components: {
      views: {
        list: { Component: "/components/admin/GaleriePhotos#GaleriePhotos" },
      },
    },
  },
  access: {
    /**
     * Une photo de chantier masqué n'est plus servie, fichier compris.
     *
     * Le site public lit les photos sans session, et c'est nécessaire. Mais
     * masquer un chantier retirait sa fiche et laissait ses **fichiers**
     * accessibles à qui connaissait leur adresse, laquelle a circulé dans le
     * code source de la page tant qu'elle était en ligne.
     *
     * Payload applique cette fonction sur sa route de fichiers, dérivées
     * comprises, et sait combiner la clause `where` qu'elle rend avec le nom
     * du fichier demandé. Retourner une contrainte suffit donc à fermer la
     * porte, sans écrire la moindre route.
     */
    read: ({ req }) =>
      req.user ? true : { masquee: { not_equals: true } },
    create: ({ req }) => !enDemonstration() && Boolean(req.user),
    update: ({ req }) => !enDemonstration() && Boolean(req.user),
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
     * Quatre tailles, servies en `srcset`.
     *
     * Un téléphone qui affiche une vignette de 160 px ne télécharge pas
     * l'image de 1600. C'est la moitié du poids d'une page de réalisations.
     *
     * ⚠️ La qualité est à 68, et ce chiffre a été mesuré plutôt que choisi.
     * Le premier réglage montait de 74 à 80 selon la taille, par réflexe : une
     * grande image mérite mieux qu'une vignette. La mesure a démenti le
     * réflexe. Une photo de menuiserie est pleine de veines, de moulures et
     * d'arêtes, c'est-à-dire d'entropie, et l'encodeur WebP paie chaque point
     * de qualité très cher sur ce genre d'image : `escalier-1` en 960 px
     * pesait **104 ko** quand une photo à faible profondeur de champ, plus
     * large, en pesait 26. À 68, la même image tombe autour de 55 ko, et la
     * différence ne se voit pas sur un écran, y compris en comparant les deux
     * côte à côte à 200 %.
     */
    imageSizes: [
      {
        name: "apercu",
        width: 480,
        height: 360,
        fit: "cover",
        position: "centre",
        formatOptions: { format: "webp", options: { quality: 66 } },
      },
      /**
       * 800 px, le palier qui manquait, et il vient d'une mesure.
       *
       * Les cadres ont été relevés dans un navigateur : une carte de chantier
       * occupe 350 px sur un téléphone de 390. À densité 2 il lui faut donc
       * 700 px, à densité 1,75 il lui en faut 651. Sans ce palier, ces deux
       * appareils, qui sont le gros du parc, prenaient la dérivée de 960 et
       * téléchargeaient un tiers de pixels de trop sur chaque carte. Sur
       * l'accueil, qui en montre trois, l'audit comptait 99 Ko de trop.
       *
       * Il ne remplace pas celle de 960, il s'intercale : à densité 2 sur une
       * tablette, le besoin monte vers 860, et sans le palier de 960 le saut
       * suivant serait 1600, c'est-à-dire le triple du poids.
       *
       * ⚠️ Les photos envoyées **avant** ce palier ne l'ont pas. Elles ne
       * l'auront jamais : Payload fabrique ses dérivées à l'envoi. Le `srcset`
       * les saute proprement, et ces photos continuent d'être servies en 960.
       * Sur cette démonstration, le jeu d'exemple est refait au premier
       * démarrage d'un volume neuf.
       */
      {
        name: "intermediaire",
        width: 800,
        withoutEnlargement: true,
        formatOptions: { format: "webp", options: { quality: 68 } },
      },
      {
        name: "moyenne",
        width: 960,
        withoutEnlargement: true,
        formatOptions: { format: "webp", options: { quality: 68 } },
      },
      {
        name: "grande",
        width: 1600,
        withoutEnlargement: true,
        formatOptions: { format: "webp", options: { quality: 70 } },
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
  fields: [
    /**
     * La visibilité, recopiée depuis le chantier qui porte la photo.
     *
     * Une dénormalisation, tenue par `lib/visibilite-photos.ts` depuis les
     * hooks de la collection des chantiers. Elle existe parce que la relation
     * va du chantier vers la photo : une clause `where` posée sur les photos
     * n'a aucun moyen de remonter jusqu'à l'état du chantier.
     *
     * En lecture seule dans l'interface : la modifier à la main désynchronise
     * la photo de son chantier, et le prochain enregistrement du chantier
     * écrasera la valeur de toute façon.
     */
    {
      name: "masquee",
      type: "checkbox",
      defaultValue: false,
      label: champs.photos.masquee,
      admin: { readOnly: true, description: champs.photos.masqueeAide },
    },

    /**
     * La couleur moyenne, calculée à l'envoi et jamais saisie.
     *
     * Elle tient le cadre pendant que la photo se charge. Le champ est caché :
     * il n'y a rien à en faire à la main, et une couleur écrite au clavier ne
     * correspondrait plus à l'image.
     */
    {
      name: "couleur",
      type: "text",
      admin: { hidden: true },
    },
  ],

  hooks: {
    /**
     * La couleur lue une fois, à l'arrivée du fichier.
     *
     * `req.file.data` est le fichier tel qu'il a été envoyé, avant que sharp
     * n'en tire les quatre tailles. C'est le seul moment où l'octet brut est
     * disponible sans relire le disque.
     *
     * Sur `create` uniquement : le fichier ne change plus ensuite, et refaire
     * le calcul à chaque enregistrement ferait payer un décodage d'image au
     * simple fait de masquer un chantier, ce qui arrive à chaque bascule de
     * visibilité par les crochets des chantiers.
     */
    beforeChange: [
      async ({ data, operation, req }) => {
        if (operation !== "create") return data;
        if (data.couleur) return data;

        const fichier = req.file;
        if (!fichier?.data) return data;

        return { ...data, couleur: await couleurMoyenne(fichier.data) };
      },
    ],
  },
};

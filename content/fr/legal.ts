/**
 * Les mentions légales du site.
 *
 * Elles manquaient, et leur absence est un délit au titre de l'article 6 III de
 * la LCEN, qui les impose à tout site édité par un professionnel, qu'il porte
 * un formulaire ou non. Une démonstration qui montre ce qu'on livre ne peut pas
 * omettre la page dont on explique au client qu'elle est obligatoire.
 *
 * L'entreprise est fictive, et la page le dit avant tout le reste. Un numéro
 * SIRET inventé aurait l'apparence d'un vrai : mieux vaut nommer l'absence que
 * la combler avec du faux.
 */
import { entreprise } from "./site";

export const legal = {
  titre: "Mentions légales",
  surtitre: "Informations obligatoires",

  avertissement:
    "Ce site est une démonstration. « Bois du Doubs » n'existe pas, et les coordonnées ci-dessous sont inventées. Sur le site d'un vrai client, cette page porte ses informations réelles, dont son numéro SIRET.",

  sections: [
    {
      titre: "Éditeur du site",
      lignes: [
        `${entreprise.nom}, menuiserie fictive située à ${entreprise.ville}.`,
        entreprise.adresse,
        `Téléphone : ${entreprise.telephone}`,
        `Courriel : ${entreprise.courriel}`,
        "Numéro SIRET : celui de l'entreprise cliente, sur un site réel.",
        "Directeur de la publication : le gérant de l'entreprise.",
      ],
    },
    {
      titre: "Hébergement",
      lignes: [
        "OVH SAS, 2 rue Kellermann, 59100 Roubaix, France.",
        "Le site et ses données restent en France.",
      ],
    },
    {
      titre: "Données personnelles",
      lignes: [
        "Ce site ne comporte aucun formulaire et ne collecte rien auprès de ses visiteurs.",
        "Aucun traceur, aucune mesure d'audience, aucun service extérieur n'est appelé depuis les pages publiques.",
        "L'espace professionnel dépose un cookie de session, nécessaire à la connexion de l'atelier et à rien d'autre. Il disparaît à la déconnexion.",
      ],
    },
    {
      titre: "Photographies",
      lignes: [
        "Les photographies illustrent une menuiserie fictive et ne montrent aucune réalisation de l'atelier décrit.",
        "Elles proviennent de Wikimedia Commons sous licences CC BY-SA 3.0 et 4.0. Elles ont été recadrées et étalonnées, ce qui en fait des œuvres dérivées, et les versions publiées ici restent sous la même licence.",
        "Auteurs : James Steakley, Sara Yaqoob Siddiqui, Acabashi, Øyvind Holmstad, David Adam Kess, MiguelDeMulder, Hannes Grobe, Zeynel Cebeci.",
        "Le détail par fichier, avec le lien vers chaque source, figure dans le dépôt du projet.",
      ],
    },
    {
      titre: "Propriété intellectuelle",
      lignes: [
        "Les textes et la mise en forme du site appartiennent à son éditeur.",
        "Les photographies restent la propriété de leurs auteurs, aux conditions de leur licence.",
      ],
    },
  ],
} as const;

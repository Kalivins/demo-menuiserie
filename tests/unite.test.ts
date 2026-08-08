import assert from "node:assert/strict";
import { pbkdf2 } from "node:crypto";
import { before, describe, it } from "node:test";

import { fusionner, ou, type Defauts } from "../lib/fusion-textes.ts";
import { versSlug } from "../lib/slug.ts";
import { dateFr, poids } from "../lib/format.ts";
import { REGLES, adresseDe, creerCompteur, regleDe } from "../lib/debit.ts";
import { depuisLeDepot, depuisUnePhoto, resoudreImages } from "../lib/image-site.ts";
import { verifierMotDePasse } from "../lib/mot-de-passe.ts";
import { depouiller, remplir, type Origines } from "../lib/defauts-textes.ts";

/**
 * Les tests des fonctions pures.
 *
 * Coureur de tests de Node, pas Vitest ni Jest. La règle de dépendance de ce
 * dépôt demande d'abord si Node 22 fournit la chose : il fournit `node:test`
 * et `node:assert`, et il exécute le TypeScript avec `--experimental-strip-types`.
 * Deux paquets et leurs arbres en moins, pour un coureur qui fait tout ce dont
 * ces tests ont besoin.
 *
 * Les imports portent leur extension `.ts`, ce qui est inhabituel et
 * obligatoire ici : Node résout les modules ES littéralement, sans jamais
 * deviner une extension. Le reste du dépôt s'en passe parce que c'est Next qui
 * résout, et Next, lui, devine.
 */

const DEFAUTS: Defauts = {
  entreprise: {
    telephone: "03 81 00 00 00",
    courriel: "contact@exemple.invalid",
    adresse: "12 route de Sainte-Colombe",
    horaires: "Du lundi au vendredi",
  },
  accueil: { titre: "Titre d'origine", intro: "Intro d'origine" },
  savoirFaire: {
    intro: "Savoir-faire d'origine",
    metiers: [
      { numero: "01", titre: "Escaliers", texte: "Texte escaliers" },
      { numero: "02", titre: "Portes", texte: "Texte portes" },
    ],
  },
  atelier: {
    intro: "Atelier d'origine",
    paragraphes: ["Premier", "Deuxième"],
  },
  contact: { intro: "Contact d'origine" },
  questions: [
    { question: "Le devis est-il payant ?", reponse: "Non, déplacement compris." },
    { question: "Quelles essences ?", reponse: "Chêne, frêne, hêtre." },
  ],
};

describe("fusion des textes", () => {
  it("rend les valeurs d'origine quand rien n'est saisi", () => {
    const r = fusionner(null, DEFAUTS);
    assert.equal(r.accueil.titre, "Titre d'origine");
    assert.equal(r.entreprise.telephone, "03 81 00 00 00");
    assert.deepEqual(r.atelier.paragraphes, ["Premier", "Deuxième"]);
  });

  it("laisse gagner une valeur saisie", () => {
    const r = fusionner({ accueilTitre: "Le chêne du Haut-Doubs" }, DEFAUTS);
    assert.equal(r.accueil.titre, "Le chêne du Haut-Doubs");
  });

  /**
   * Le test qui compte le plus de ce fichier.
   *
   * Vider un champ est le geste par lequel le client annule une modification.
   * Payload renvoie une chaîne vide, jamais `null`, donc un `??` laisserait
   * passer le vide et le site afficherait un titre blanc. C'est une régression
   * silencieuse : rien ne plante, la page sort simplement amputée.
   */
  it("rétablit la valeur d'origine quand le champ est vidé", () => {
    assert.equal(fusionner({ accueilTitre: "" }, DEFAUTS).accueil.titre, "Titre d'origine");
    assert.equal(fusionner({ accueilTitre: "   " }, DEFAUTS).accueil.titre, "Titre d'origine");
    assert.equal(fusionner({ telephone: "" }, DEFAUTS).entreprise.telephone, "03 81 00 00 00");
  });

  it("coupe les espaces autour d'une valeur saisie", () => {
    assert.equal(fusionner({ accueilTitre: "  Titre  " }, DEFAUTS).accueil.titre, "Titre");
  });

  it("renumérote les métiers selon leur rang, jamais selon la base", () => {
    const r = fusionner(
      { metiers: [{ titre: "Charpente", texte: "T" }, { titre: "Parquet", texte: "T" }] },
      DEFAUTS,
    );
    assert.deepEqual(r.savoirFaire.metiers.map((m) => m.numero), ["01", "02"]);
  });

  it("rétablit le champ d'origine d'un métier laissé vide", () => {
    const r = fusionner({ metiers: [{ titre: "", texte: "Nouveau texte" }] }, DEFAUTS);
    assert.equal(r.savoirFaire.metiers[0]?.titre, "Escaliers");
    assert.equal(r.savoirFaire.metiers[0]?.texte, "Nouveau texte");
  });

  /**
   * Le test de la règle rendue uniforme.
   *
   * Les paragraphes retiraient les entrées vides, ce qui décalait les
   * suivantes : vider le premier faisait remonter le second à sa place au lieu
   * de rétablir le texte d'origine du premier. Un champ vide veut désormais
   * dire la même chose partout dans l'écran des textes.
   */
  it("rétablit le paragraphe d'origine à sa place quand il est vidé", () => {
    const r = fusionner(
      { atelierParagraphes: [{ texte: "   " }, { texte: "Écrit par le client" }] },
      DEFAUTS,
    );
    assert.deepEqual(r.atelier.paragraphes, ["Premier", "Écrit par le client"]);
  });

  it("reprend tous les paragraphes d'origine quand aucun n'est saisi", () => {
    assert.deepEqual(
      fusionner({ atelierParagraphes: [] }, DEFAUTS).atelier.paragraphes,
      ["Premier", "Deuxième"],
    );
  });

  it("rétablit le métier d'origine à sa place, sans décaler les autres", () => {
    const r = fusionner(
      { metiers: [{ titre: "", texte: "" }, { titre: "Parquet", texte: "T" }] },
      DEFAUTS,
    );
    assert.equal(r.savoirFaire.metiers[0]?.titre, "Escaliers");
    assert.equal(r.savoirFaire.metiers[1]?.titre, "Parquet");
  });

  it("ne casse pas sur une forme inattendue venue de la base", () => {
    const r = fusionner({ metiers: "pas un tableau", telephone: 42 } as never, DEFAUTS);
    assert.equal(r.entreprise.telephone, "03 81 00 00 00");
    assert.equal(r.savoirFaire.metiers.length, 2);
  });
});

describe("ou", () => {
  it("refuse le vide, l'espace, et ce qui n'est pas une chaîne", () => {
    assert.equal(ou("", "defaut"), "defaut");
    assert.equal(ou("  ", "defaut"), "defaut");
    assert.equal(ou(null, "defaut"), "defaut");
    assert.equal(ou(undefined, "defaut"), "defaut");
    assert.equal(ou(0, "defaut"), "defaut");
    assert.equal(ou("valeur", "defaut"), "valeur");
  });
});

describe("adresse de page", () => {
  it("retire les accents sans manger la lettre", () => {
    assert.equal(versSlug("Escalier en chêne", "Pontarlier"), "escalier-en-chene-pontarlier");
    assert.equal(versSlug("Véranda & terrasse", "Besançon"), "veranda-terrasse-besancon");
  });

  it("ne laisse ni tiret en tête ni tiret en fin", () => {
    assert.equal(versSlug("  Porte  ", "  Levier ! "), "porte-levier");
    assert.equal(versSlug("Chantier ---", ""), "chantier");
  });

  it("borne la longueur sans finir sur un tiret", () => {
    const s = versSlug("a".repeat(60), "b".repeat(60));
    assert.ok(s.length <= 70);
    assert.ok(!s.endsWith("-"));
  });

  it("rend une chaîne vide quand il n'y a rien à transformer", () => {
    assert.equal(versSlug("!!!", "???"), "");
  });
});

describe("mise en forme", () => {
  it("écrit les poids en français", () => {
    assert.equal(poids(512), "512 o");
    assert.equal(poids(2048), "2 ko");
    assert.equal(poids(1_500_000), "1,4 Mo");
  });

  it("écrit les dates dans le fuseau de Paris", () => {
    // Sans fuseau explicite, un chantier publié à 23 h 30 sortait daté du
    // lendemain sur le serveur et du jour même dans le navigateur.
    assert.equal(dateFr("2026-08-01T21:30:00.000Z"), "1 août 2026");
    assert.equal(dateFr("2026-08-01T23:30:00.000Z"), "2 août 2026");
  });

  it("rend une chaîne vide plutôt que « Invalid Date »", () => {
    assert.equal(dateFr(null), "");
    assert.equal(dateFr("n'importe quoi"), "");
  });
});

describe("limitation de débit", () => {
  /**
   * L'horloge est passée en paramètre, jamais lue par le compteur. C'est ce
   * qui permet d'éprouver une fenêtre de dix minutes en une milliseconde, au
   * lieu de tester la limite avec un `setTimeout` que personne ne relancerait.
   */
  const REGLE = { max: 3, fenetreMs: 60_000 };
  const T = 1_000_000;

  it("laisse passer jusqu'à la limite, puis refuse", () => {
    const compteur = creerCompteur();
    for (let essai = 0; essai < REGLE.max; essai += 1) {
      assert.equal(compteur.verifier("a", REGLE, T).autorise, true, `essai ${essai}`);
    }
    assert.equal(compteur.verifier("a", REGLE, T).autorise, false);
  });

  it("annonce un délai qui décroît, et jamais zéro", () => {
    const compteur = creerCompteur();
    for (let essai = 0; essai <= REGLE.max; essai += 1) compteur.verifier("a", REGLE, T);

    assert.equal(compteur.verifier("a", REGLE, T).attendreSecondes, 60);
    assert.equal(compteur.verifier("a", REGLE, T + 30_000).attendreSecondes, 30);
    // Une seconde restante s'arrondirait à zéro, et `Retry-After: 0` invite à
    // recommencer tout de suite, ce qui est exactement le contraire du but.
    assert.equal(compteur.verifier("a", REGLE, T + 59_999).attendreSecondes, 1);
  });

  it("repart à zéro à la fenêtre suivante", () => {
    const compteur = creerCompteur();
    for (let essai = 0; essai <= REGLE.max; essai += 1) compteur.verifier("a", REGLE, T);
    assert.equal(compteur.verifier("a", REGLE, T + 59_999).autorise, false);
    assert.equal(compteur.verifier("a", REGLE, T + 60_000).autorise, true);
  });

  it("compte chaque adresse séparément", () => {
    const compteur = creerCompteur();
    for (let essai = 0; essai <= REGLE.max; essai += 1) compteur.verifier("a", REGLE, T);
    assert.equal(compteur.verifier("a", REGLE, T).autorise, false);
    // Sans ça, la première adresse à saturer ferait tomber le site pour tout
    // le monde, y compris pour le client.
    assert.equal(compteur.verifier("b", REGLE, T).autorise, true);
  });

  it("ne limite que les écritures de l'API", () => {
    assert.equal(regleDe("/api/photos", "GET"), null);
    assert.equal(regleDe("/realisations", "POST"), null);
    assert.equal(regleDe("/api/photos", "POST"), REGLES.photos);
  });

  it("applique la règle du chemin, et une règle par défaut au reste", () => {
    assert.equal(regleDe("/api/utilisateurs/forgot-password", "POST"), REGLES.oubli);
    assert.equal(regleDe("/api/utilisateurs/login", "POST"), REGLES.connexion);
    assert.equal(regleDe("/api/utilisateurs/reset-password", "POST"), REGLES.connexion);
    assert.equal(regleDe("/api/chantiers/12", "PATCH"), REGLES.ecriture);
    assert.equal(regleDe("/api/globals/textes", "POST"), REGLES.ecriture);
  });

  it("lit l'adresse dans le premier élément de l'en-tête", () => {
    const entetes = (valeur: string | null) => ({ get: () => valeur });
    assert.equal(adresseDe(entetes("203.0.113.7")), "203.0.113.7");
    assert.equal(adresseDe(entetes("203.0.113.7, 10.0.0.1")), "203.0.113.7");
    // Sans proxy devant, l'en-tête est absent et tout le monde partage un
    // compteur. C'est le cas de la démonstration, et il vaut mieux qu'il ait
    // un nom qu'une chaîne vide qui se confondrait avec une adresse.
    assert.equal(adresseDe(entetes(null)), "sans-adresse");
    assert.equal(adresseDe(entetes("  ")), "sans-adresse");
  });
});

describe("les images des pages", () => {
  const LIVREE = {
    base: "/images/ouverture",
    largeurs: [640, 1280, 2400],
    largeur: 2400,
    hauteur: 1350,
    alt: "Un rabot posé sur un établi",
  };
  const LIVREES = { ouverture: LIVREE, atelierMains: LIVREE, atelierEtabli: LIVREE };

  const PHOTO = {
    url: "/api/photos/file/etabli.webp",
    width: 2000,
    height: 1500,
    sizes: {
      apercu: { url: "/api/photos/file/etabli-480x360.webp", width: 480 },
      moyenne: { url: "/api/photos/file/etabli-960.webp", width: 960 },
      grande: { url: "/api/photos/file/etabli-1600.webp", width: 1600 },
    },
  };

  it("compose le srcset d'une image livrée depuis ses largeurs", () => {
    const source = depuisLeDepot(LIVREE);
    assert.equal(source.src, "/images/ouverture-2400.webp");
    assert.equal(
      source.srcSet,
      "/images/ouverture-640.webp 640w, /images/ouverture-1280.webp 1280w, /images/ouverture-2400.webp 2400w",
    );
  });

  it("compose le srcset d'une photo envoyée depuis ses tailles", () => {
    const source = depuisUnePhoto(PHOTO);
    assert.ok(source);
    // La plus grande sert de `src`, et c'est l'originale quand elle dépasse la
    // plus grande dérivée.
    assert.equal(source.src, "/api/photos/file/etabli.webp");
    assert.match(source.srcSet, /etabli-480x360\.webp 480w/);
    assert.match(source.srcSet, /etabli\.webp 2000w$/);
  });

  it("ne propose jamais deux fois la même largeur", () => {
    // `withoutEnlargement` rend deux fichiers de même largeur quand la photo
    // d'origine est plus petite que la dérivée demandée. Un srcset qui
    // proposerait deux fois 960w laisserait le navigateur choisir au hasard.
    const petite = {
      url: "/f/p.webp",
      width: 960,
      height: 720,
      sizes: {
        moyenne: { url: "/f/p-960.webp", width: 960 },
        grande: { url: "/f/p-960b.webp", width: 960 },
      },
    };
    const source = depuisUnePhoto(petite);
    assert.ok(source);
    assert.equal(source.srcSet.split(",").length, 1);
  });

  it("vide le texte alternatif d'une photo envoyée", () => {
    // Celui du dépôt décrit l'image livrée. Le garder ferait décrire à un
    // lecteur d'écran une image qui n'est plus là.
    assert.equal(depuisUnePhoto(PHOTO)?.alt, "");
  });

  it("refuse ce qui n'est pas une photo utilisable", () => {
    assert.equal(depuisUnePhoto(null), null);
    assert.equal(depuisUnePhoto(12), null);
    assert.equal(depuisUnePhoto({ url: "/f/p.webp" }), null);
    assert.equal(depuisUnePhoto({ width: 100, height: 100 }), null);
  });

  it("rétablit l'image livrée dès que le champ est vidé", () => {
    const avec = resoudreImages({ imageOuverture: PHOTO }, LIVREES);
    assert.equal(avec.ouverture.src, "/api/photos/file/etabli.webp");
    // La règle des textes, à la lettre : vide, l'origine revient.
    const sans = resoudreImages({ imageOuverture: null }, LIVREES);
    assert.equal(sans.ouverture.src, "/images/ouverture-2400.webp");
    assert.equal(resoudreImages(null, LIVREES).ouverture.src, "/images/ouverture-2400.webp");
  });

  it("laisse les autres images en place quand une seule est remplacée", () => {
    const images = resoudreImages({ imageOuverture: PHOTO }, LIVREES);
    assert.equal(images.atelierMains.src, "/images/ouverture-2400.webp");
    assert.equal(images.atelierEtabli.alt, LIVREE.alt);
  });
});

describe("la vérification d'un mot de passe", () => {
  // Un couple sel/condensat fabriqué avec les paramètres de Payload, pour
  // éprouver la comparaison sans base ni serveur.
  const SEL = "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4";
  const MOT_DE_PASSE = "chantier2026";
  let condensat = "";

  before(async () => {
    condensat = await new Promise((resoudre, rejeter) => {
      pbkdf2(MOT_DE_PASSE, SEL, 25_000, 512, "sha256", (erreur, sortie) => {
        if (erreur) return rejeter(erreur);
        resoudre(sortie.toString("hex"));
      });
    });
  });

  it("reconnaît le bon mot de passe", async () => {
    assert.equal(await verifierMotDePasse({ hash: condensat, salt: SEL }, MOT_DE_PASSE), true);
  });

  it("refuse le mauvais, y compris à une lettre près", async () => {
    assert.equal(await verifierMotDePasse({ hash: condensat, salt: SEL }, "chantier2027"), false);
    assert.equal(await verifierMotDePasse({ hash: condensat, salt: SEL }, ""), false);
  });

  it("refuse un compte sans condensat plutôt que de lever", async () => {
    // Un compte abîmé en base ferait tomber la requête au lieu de refuser, et
    // `timingSafeEqual` lève quand les longueurs diffèrent.
    assert.equal(await verifierMotDePasse({}, MOT_DE_PASSE), false);
    assert.equal(await verifierMotDePasse({ hash: "abcd", salt: SEL }, MOT_DE_PASSE), false);
    assert.equal(await verifierMotDePasse({ hash: condensat, salt: 12 }, MOT_DE_PASSE), false);
  });
});

describe("le texte d'origine dans le champ", () => {
  /**
   * Les origines sont écrites ici, et non importées du contenu du site : le
   * module qu'elles éprouvent les reçoit en paramètre, et un test qui suivrait
   * le contenu réel passerait au vert le jour où quelqu'un vide `site.ts`.
   */
  const TEXTES_DORIGINE = {
    accueilTitre: "Le bois massif, travaillé sur place",
    telephone: "03 81 00 00 00",
    contactIntro: "Le plus simple reste le téléphone.",
  };
  const METIERS_DORIGINE = [
    { titre: "Escaliers", texte: "Limon central." },
    { titre: "Portes et fenêtres", texte: "Bois massif." },
  ];
  const ORIGINES: Origines = {
    textes: TEXTES_DORIGINE,
    listes: {
      metiers: { lignes: METIERS_DORIGINE, cles: ["titre", "texte"] },
      atelierParagraphes: {
        lignes: [{ texte: "Premier" }, { texte: "Deuxième" }],
        cles: ["texte"],
      },
    },
  };
  it("remplit un champ vide avec son origine", () => {
    const rempli = remplir({ accueilTitre: "", telephone: null }, ORIGINES);
    assert.equal(rempli.accueilTitre, TEXTES_DORIGINE.accueilTitre);
    assert.equal(rempli.telephone, TEXTES_DORIGINE.telephone);
  });

  it("ne touche pas à ce que le client a écrit", () => {
    const rempli = remplir({ accueilTitre: "Le bois brut" }, ORIGINES);
    assert.equal(rempli.accueilTitre, "Le bois brut");
  });

  it("remplit une liste vide, et respecte une liste écrite", () => {
    assert.equal(remplir({ metiers: [] }, ORIGINES).metiers.length, METIERS_DORIGINE.length);
    assert.equal(remplir({ metiers: [{ titre: "Un seul" }] }, ORIGINES).metiers.length, 1);
  });

  it("repose à vide ce qui vaut son origine", () => {
    // Sans ça, ouvrir l'écran puis enregistrer recopierait tout le contenu du
    // dépôt en base, et le site cesserait de suivre ses propres textes.
    const nettoye = depouiller({ accueilTitre: TEXTES_DORIGINE.accueilTitre }, ORIGINES);
    assert.equal(nettoye.accueilTitre, null);
  });

  it("garde ce qui diffère, même d'un mot", () => {
    const modifie = TEXTES_DORIGINE.accueilTitre.replace("massif", "brut");
    assert.equal(depouiller({ accueilTitre: modifie }, ORIGINES).accueilTitre, modifie);
  });

  it("ignore les espaces de bord dans la comparaison", () => {
    const avecEspaces = `  ${TEXTES_DORIGINE.contactIntro}  `;
    assert.equal(depouiller({ contactIntro: avecEspaces }, ORIGINES).contactIntro, null);
  });

  it("repose une liste identique à vide, ligne par ligne", () => {
    const identique = METIERS_DORIGINE.map((ligne) => ({ ...ligne, id: "peu importe" }));
    // L'`id` que Payload ajoute à chaque ligne change à chaque enregistrement :
    // le comparer ferait passer pour modifiée une liste qui ne l'est pas.
    assert.deepEqual(depouiller({ metiers: identique }, ORIGINES).metiers, []);
  });

  it("garde une liste dont une seule ligne a changé", () => {
    const modifiee = METIERS_DORIGINE.map((ligne, rang) =>
      rang === 1 ? { ...ligne, titre: "Fenêtres" } : { ...ligne },
    );
    assert.equal(depouiller({ metiers: modifiee }, ORIGINES).metiers.length, METIERS_DORIGINE.length);
  });

  it("ne touche pas aux champs qui ne sont pas du texte d'origine", () => {
    // Les images et le mode avancé passent par le même crochet.
    const donnees = { modeAvance: true, imageOuverture: 12 };
    assert.deepEqual(depouiller(donnees, ORIGINES), donnees);
  });

  it("fait un aller-retour stable", () => {
    // Lire, puis enregistrer sans rien changer, doit rendre exactement l'état
    // de départ : c'est ce qui garantit qu'un client qui ouvre l'écran et
    // sauvegarde ne pollue pas la base.
    const depart = { accueilTitre: null, metiers: [] };
    const nettoye = depouiller(remplir(depart, ORIGINES), ORIGINES);
    assert.equal(nettoye.accueilTitre, null);
    assert.deepEqual(nettoye.metiers, []);
  });
});

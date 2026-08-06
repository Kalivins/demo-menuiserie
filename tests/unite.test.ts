import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { fusionner, ou, type Defauts } from "../lib/fusion-textes.ts";
import { versSlug } from "../lib/slug.ts";
import { dateFr, poids } from "../lib/format.ts";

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

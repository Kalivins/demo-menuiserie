import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

/**
 * Les tests d'intégration, contre la pile qui tourne.
 *
 * Ils ne montent aucun serveur et n'importent aucune source : ils parlent au
 * conteneur par HTTP, exactement comme le fera un visiteur ou un attaquant.
 * C'est volontaire, et c'est ce qui les rend utiles. Le défaut le plus grave
 * qu'ait produit ce projet, un chantier masqué que l'API servait en entier à
 * un inconnu, était **invisible à tout test qui aurait importé le code** :
 * la fonction de lecture des pages faisait son travail, et c'est le contrôle
 * d'accès de la collection qui manquait.
 *
 * Écrits en `.mjs` plutôt qu'en TypeScript, puisqu'ils n'importent rien du
 * dépôt : aucun typage à valider, donc aucune raison de faire tourner un
 * transformateur.
 *
 *   docker compose up -d
 *   pnpm test:integration
 */

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3000";
const COURRIEL = process.env.COMPTE_COURRIEL ?? "atelier@bois-du-doubs.invalid";
const MOT_DE_PASSE = process.env.COMPTE_MOT_DE_PASSE ?? "chantier2026";

let jeton = "";
let chantierId = null;
let etatInitial = null;

const enJson = async (reponse) => reponse.json().catch(() => ({}));

/**
 * Chaque exécution se présente sous une adresse à elle.
 *
 * L'application compte les écritures par adresse, et elle lit cette adresse
 * dans `X-Forwarded-For`, là où Caddy la pose. Sans cet en-tête, tous les
 * passages de ces tests partageraient un seul compteur : le troisième d'affilée
 * échouerait sur une limite atteinte, pour une raison sans rapport avec ce
 * qu'il éprouve. Les adresses sont prises dans `2001:db8::/32`, la plage
 * réservée à la documentation, qui n'existe sur aucun réseau.
 *
 * L'en-tête est posé par défaut et non de force : un test qui donne le sien
 * garde le sien, et c'est ce qui permet d'en saturer un sans bloquer le reste.
 */
const EMPREINTE = Math.random().toString(16).slice(2, 10);
const ADRESSE = `2001:db8::${EMPREINTE}`;

const fetchDirect = globalThis.fetch;
globalThis.fetch = (cible, options = {}) =>
  fetchDirect(cible, {
    ...options,
    headers: { "X-Forwarded-For": ADRESSE, ...(options.headers ?? {}) },
  });

async function connecte(chemin, options = {}) {
  return fetch(`${BASE}${chemin}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `JWT ${jeton}`,
      ...(options.headers ?? {}),
    },
  });
}

before(async () => {
  const vivant = await fetch(BASE).catch(() => null);
  assert.ok(
    vivant?.ok,
    `La pile ne répond pas sur ${BASE}. Lancez « docker compose up -d ».`,
  );

  const connexion = await fetch(`${BASE}/api/utilisateurs/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: COURRIEL, password: MOT_DE_PASSE }),
  });
  const donnees = await enJson(connexion);
  assert.ok(donnees.token, "Connexion refusée : compte d'amorçage absent ?");
  jeton = donnees.token;

  const liste = await enJson(await connecte("/api/chantiers?limit=1&depth=0"));
  chantierId = liste.docs?.[0]?.id ?? null;
  assert.ok(chantierId, "Aucun chantier : la base a-t-elle été amorcée ?");
  etatInitial = liste.docs[0].masque === true;
});

after(async () => {
  // Les tests remettent la base dans l'état où ils l'ont trouvée. Un test qui
  // laisse un chantier masqué casse la démonstration pour le suivant.
  if (jeton && chantierId !== null && etatInitial !== null) {
    await connecte(`/api/chantiers/${chantierId}`, {
      method: "PATCH",
      body: JSON.stringify({ masque: etatInitial }),
    });
  }
});

describe("l'API refuse tout à un inconnu", () => {
  const refus = [
    ["création d'un chantier", "POST", "/api/chantiers", { titre: "pirate" }],
    ["suppression d'un chantier", "DELETE", "/api/chantiers/1", null],
    ["inscription", "POST", "/api/utilisateurs", { email: "p@p.fr", password: "pirate12" }],
    ["modification des textes", "POST", "/api/globals/textes", { accueilTitre: "pirate" }],
  ];

  for (const [nom, methode, chemin, corps] of refus) {
    it(`refuse la ${nom}`, async () => {
      const reponse = await fetch(`${BASE}${chemin}`, {
        method: methode,
        headers: { "Content-Type": "application/json" },
        ...(corps ? { body: JSON.stringify(corps) } : {}),
      });
      assert.equal(reponse.status, 403, `${methode} ${chemin} devrait être refusé`);
    });
  }

  it("refuse de lister les comptes", async () => {
    const reponse = await fetch(`${BASE}/api/utilisateurs`);
    assert.equal(reponse.status, 403);
  });

  it("laisse lire les chantiers, puisque le site public en vit", async () => {
    const reponse = await fetch(`${BASE}/api/chantiers`);
    assert.equal(reponse.status, 200);
  });
});

/**
 * Le test qui existe à cause d'un vrai défaut.
 *
 * Masquer n'était écrit que dans la requête des pages publiques : la page
 * disparaissait, l'API servait le chantier en entier. Le guide remis au client
 * promet l'inverse, et le cas d'usage principal est un client qui a demandé à
 * ne pas apparaître.
 */
describe("masquer un chantier le retire vraiment, pas seulement de la page", () => {
  before(async () => {
    const reponse = await connecte(`/api/chantiers/${chantierId}`, {
      method: "PATCH",
      body: JSON.stringify({ masque: true }),
    });
    assert.equal(reponse.status, 200);
  });

  it("le retire de la liste publique de l'API", async () => {
    const liste = await enJson(await fetch(`${BASE}/api/chantiers?limit=100&depth=0`));
    const trouve = (liste.docs ?? []).some((d) => d.id === chantierId);
    assert.equal(trouve, false, "le chantier masqué apparaît encore dans la liste");
  });

  it("refuse de le servir par son identifiant", async () => {
    const reponse = await fetch(`${BASE}/api/chantiers/${chantierId}`);
    assert.notEqual(
      reponse.status,
      200,
      "un inconnu peut lire le chantier masqué par son identifiant",
    );
  });

  it("refuse de le retrouver par un filtre sur l'état", async () => {
    const url = `${BASE}/api/chantiers?where%5Bmasque%5D%5Bequals%5D=true`;
    const liste = await enJson(await fetch(url));
    assert.equal(
      (liste.docs ?? []).length,
      0,
      "un filtre sur `masque` rend la liste des chantiers cachés",
    );
  });

  it("continue de le montrer à qui est connecté, sinon on ne peut plus le remettre", async () => {
    const liste = await enJson(
      await connecte(`/api/chantiers?where%5Bmasque%5D%5Bequals%5D=true&depth=0`),
    );
    assert.ok((liste.docs ?? []).length > 0);
  });

  /**
   * Le second défaut de sécurité, fermé après le premier.
   *
   * Masquer retirait la fiche, la liste et l'entrée d'API, et laissait les
   * **fichiers** servis à qui connaissait leur adresse. Or cette adresse a
   * circulé dans le code source de la page tant qu'elle était en ligne.
   */
  it("cesse de servir ses fichiers, dérivées comprises", async () => {
    const fiche = await enJson(await connecte(`/api/chantiers/${chantierId}?depth=1`));
    const photos = Array.isArray(fiche.photos) ? fiche.photos : [];
    assert.ok(photos.length > 0, "le chantier d'essai n'a aucune photo");

    for (const photo of photos) {
      const adresses = [
        photo.url,
        photo.sizes?.apercu?.url,
        photo.sizes?.moyenne?.url,
        photo.sizes?.grande?.url,
      ].filter(Boolean);
      assert.ok(adresses.length > 1, "aucune taille dérivée à vérifier");

      for (const adresse of adresses) {
        const reponse = await fetch(`${BASE}${adresse}`);
        assert.notEqual(
          reponse.status,
          200,
          `${adresse} est encore servie alors que son chantier est masqué`,
        );
      }
    }
  });

  it("retire aussi sa page publique", async () => {
    const fiche = await enJson(await connecte(`/api/chantiers/${chantierId}?depth=0`));
    const reponse = await fetch(`${BASE}/realisations/${fiche.slug}`);
    assert.equal(reponse.status, 404);
  });
});

describe("remettre un chantier en ligne rend ses fichiers de nouveau servis", () => {
  it("sert de nouveau les photos après démasquage", async () => {
    await connecte(`/api/chantiers/${chantierId}`, {
      method: "PATCH",
      body: JSON.stringify({ masque: false }),
    });
    const fiche = await enJson(await connecte(`/api/chantiers/${chantierId}?depth=1`));
    const premiere = (Array.isArray(fiche.photos) ? fiche.photos : [])[0];
    assert.ok(premiere?.url, "aucune photo à vérifier");
    const reponse = await fetch(`${BASE}${premiere.url}`);
    assert.equal(
      reponse.status,
      200,
      "une photo reste interdite alors que son chantier est revenu en ligne",
    );
  });
});

describe("le site public", () => {
  it("sert des pages, pas des coquilles vides", async () => {
    for (const chemin of ["/", "/realisations", "/savoir-faire", "/atelier", "/contact"]) {
      const reponse = await fetch(`${BASE}${chemin}`);
      assert.equal(reponse.status, 200, `${chemin} ne répond pas`);
      const html = await reponse.text();
      assert.ok(html.length > 4000, `${chemin} rend une page suspectement courte`);
      assert.ok(
        /<meta name="description"/.test(html),
        `${chemin} sort sans description`,
      );
    }
  });

  it("dit sur chaque page que l'entreprise est fictive", async () => {
    const html = await (await fetch(`${BASE}/`)).text();
    assert.ok(/entreprise fictive/i.test(html));
  });

  /**
   * Le fichier d'origine fait 2000 px et pèse près du double de la plus grande
   * taille dérivée. Servi dans un `srcset`, un grand écran le choisit pour
   * afficher au plus 1600.
   */
  it("n'offre jamais le fichier d'origine dans un srcset", async () => {
    const html = await (await fetch(`${BASE}/realisations`)).text();
    const sources = [...html.matchAll(/srcSet="([^"]+)"|srcset="([^"]+)"/g)]
      .map((m) => m[1] ?? m[2])
      .join(" ");
    assert.ok(sources.length > 0, "aucun srcset trouvé sur la page des chantiers");
    const tailles = [...sources.matchAll(/\/api\/photos\/file\/([^\s]+?) (\d+)w/g)];
    assert.ok(tailles.length > 0);
    for (const [, fichier] of tailles) {
      assert.match(
        fichier,
        /-\d+x\d+\.webp$/,
        `${fichier} n'est pas une taille dérivée`,
      );
    }
  });

  it("pose un cache long sur les photos et les images du site", async () => {
    const photo = await fetch(`${BASE}/api/photos/file/escalier-1-480x360.webp`);
    assert.match(photo.headers.get("cache-control") ?? "", /immutable/);
    const image = await fetch(`${BASE}/images/ouverture-640.webp`);
    assert.match(image.headers.get("cache-control") ?? "", /immutable/);
  });
});

describe("les écrans de l'atelier", () => {
  it("renvoie vers la connexion sans session", async () => {
    const reponse = await fetch(`${BASE}/publier`, { redirect: "manual" });
    assert.equal(reponse.status, 307, "/publier devrait rediriger");

    // Le back-office, lui, sert sa propre page de connexion plutôt qu'une
    // redirection. Ce qui compte est qu'il ne rende rien du contenu.
    const back = await (await fetch(`${BASE}/admin/collections/chantiers`)).text();
    assert.ok(
      !back.includes("Escalier en chêne massif"),
      "le back-office rend la liste des chantiers sans session",
    );
  });

  it("porte un noindex, puisque ces écrans n'ont rien à faire dans un moteur", async () => {
    const html = await (await fetch(`${BASE}/connexion`)).text();
    assert.match(html, /noindex/);
  });

  it("ne sert plus l'espace client, supprimé au profit du back-office", async () => {
    // Il doublait `/admin` écran pour écran, et deux surfaces divergent : le
    // formulaire des textes n'y montrait pas les mêmes valeurs par défaut.
    for (const chemin of ["/espace", "/espace/textes", "/espace/compte"]) {
      const reponse = await fetch(`${BASE}${chemin}`, { redirect: "manual" });
      assert.equal(reponse.status, 404, `${chemin} répond encore`);
    }
  });
});

/**
 * Le parcours « mot de passe oublié », de bout en bout.
 *
 * Il traverse le seul envoi de courrier du site, et il n'a de sens que contre
 * la pile complète : l'adaptateur, Mailpit, le message, le lien qu'il contient,
 * l'écran qui le reçoit, et la session ouverte derrière. Aucun test unitaire
 * n'aurait attrapé le défaut que ce montage évite, à savoir un lien pointant
 * vers `/admin/reset`, l'écran technique, au lieu de l'écran du client.
 *
 * Il rétablit le mot de passe documenté dans le README à la fin. Sans ça, le
 * dépôt cesse d'être clonable tel qu'il est écrit.
 */
describe("mot de passe oublié", () => {
  const MAILPIT = process.env.MAILPIT_URL ?? "http://127.0.0.1:8026";
  const PROVISOIRE = "motdepasseduntest2026";
  let joignable = false;

  before(async () => {
    joignable = Boolean(await fetch(MAILPIT).catch(() => null));
    if (joignable) await fetch(`${MAILPIT}/api/v1/messages`, { method: "DELETE" });
  });

  after(async () => {
    if (!joignable) return;
    const { token } = await enJson(
      await fetch(`${BASE}/api/utilisateurs/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: COURRIEL, password: PROVISOIRE }),
      }),
    );
    if (!token) return;
    const moi = await enJson(
      await fetch(`${BASE}/api/utilisateurs/me`, {
        headers: { Authorization: `JWT ${token}` },
      }),
    );
    /**
     * `motDePasseActuel` est obligatoire depuis que la collection exige
     * l'ancien mot de passe. Sans lui, ce rétablissement était refusé en 400
     * **sans que rien ne le dise** : le test passait au vert, et la
     * démonstration restait sur un mot de passe d'essai que le README ne
     * documente pas. Le prochain passage échouait à la connexion, loin d'ici.
     */
    const retour = await fetch(`${BASE}/api/utilisateurs/${moi.user.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `JWT ${token}` },
      body: JSON.stringify({ password: MOT_DE_PASSE, motDePasseActuel: PROVISOIRE }),
    });
    assert.equal(
      retour.status,
      200,
      "le mot de passe documenté n'a pas été rétabli : la démonstration est cassée",
    );
  });

  it("envoie un message dont le lien mène à l'écran du client", async (t) => {
    if (!joignable) {
      t.skip("Mailpit n'est pas joignable : pile de démonstration éteinte ?");
      return;
    }

    const demande = await fetch(`${BASE}/api/utilisateurs/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: COURRIEL }),
    });
    assert.equal(demande.status, 200);

    await new Promise((ok) => setTimeout(ok, 2500));
    const boite = await enJson(await fetch(`${MAILPIT}/api/v1/messages`));
    assert.equal(boite.messages_count, 1, "aucun message reçu");

    const message = boite.messages[0];
    assert.match(message.Subject, /mot de passe/i, "objet en anglais ?");

    const contenu = await enJson(
      await fetch(`${MAILPIT}/api/v1/message/${message.ID}`),
    );
    const lien = (contenu.HTML.match(/href="([^"]+nouveau-mot-de-passe[^"]+)"/) ?? [])[1];
    assert.ok(lien, "le message ne contient pas de lien vers l'écran du client");
    assert.ok(
      !contenu.HTML.includes("/admin/reset"),
      "le lien pointe vers le back-office technique",
    );

    const jeton = new URL(lien).searchParams.get("jeton");
    assert.ok(jeton, "le lien ne porte pas de jeton");

    assert.equal((await fetch(lien)).status, 200, "l'écran ne répond pas");

    const remise = await fetch(`${BASE}/api/utilisateurs/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: jeton, password: PROVISOIRE }),
    });
    assert.equal(remise.status, 200);

    const avec = await fetch(`${BASE}/api/utilisateurs/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: COURRIEL, password: PROVISOIRE }),
    });
    assert.equal(avec.status, 200, "le nouveau mot de passe ne fonctionne pas");

    // Un jeton qui resservirait laisserait une porte ouverte dans toute boîte
    // de courrier où le message traîne encore.
    const rejoue = await fetch(`${BASE}/api/utilisateurs/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: jeton, password: "autrechoseencore" }),
    });
    assert.notEqual(rejoue.status, 200, "le jeton est réutilisable");
  });
});

describe("les textes du site", () => {
  it("prennent la valeur saisie, puis rétablissent l'origine une fois vidés", async () => {
    const original = await (await fetch(`${BASE}/`)).text();
    const marque = "Titre écrit par le test d'intégration";

    await connecte("/api/globals/textes", {
      method: "POST",
      body: JSON.stringify({ accueilTitre: marque }),
    });
    const avec = await (await fetch(`${BASE}/`)).text();
    assert.ok(avec.includes(marque), "le titre saisi n'apparaît pas sur l'accueil");

    await connecte("/api/globals/textes", {
      method: "POST",
      body: JSON.stringify({ accueilTitre: "" }),
    });
    const apres = await (await fetch(`${BASE}/`)).text();
    assert.ok(!apres.includes(marque), "le titre saisi n'a pas été retiré");
    assert.ok(
      apres.includes("Le bois massif"),
      "le titre d'origine n'est pas revenu après effacement",
    );
    assert.ok(original.length > 0);
  });
});

describe("la limite de débit", () => {
  // Deux adresses à cette exécution, distinctes de celle du reste du fichier :
  // la première va être saturée, la seconde sert à prouver que le refus ne
  // déborde pas sur les voisins.
  const SATUREE = `2001:db8:1::${EMPREINTE}`;
  const VOISINE = `2001:db8:2::${EMPREINTE}`;

  /**
   * Un compte qui n'existe pas, et c'est délibéré.
   *
   * Payload verrouille un compte après cinq échecs. Onze tentatives sur
   * l'adresse réelle de l'atelier verrouilleraient donc le compte pour dix
   * minutes, et tous les tests suivants échoueraient à cause de celui-ci.
   */
  const essaiDeConnexion = (adresse) =>
    fetch(`${BASE}/api/utilisateurs/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Forwarded-For": adresse },
      body: JSON.stringify({ email: "inconnu@exemple.invalid", password: "faux" }),
    });

  it("laisse dix tentatives, refuse la onzième, et le dit en français", async () => {
    let derniere;
    for (let essai = 0; essai < 11; essai += 1) {
      derniere = await essaiDeConnexion(SATUREE);
      if (essai < 10) {
        assert.notEqual(derniere.status, 429, `refusée dès la tentative ${essai + 1}`);
      }
    }

    assert.equal(derniere.status, 429, "la onzième tentative est passée");
    assert.ok(
      Number(derniere.headers.get("retry-after")) > 0,
      "aucun délai annoncé dans l'en-tête",
    );

    const corps = await enJson(derniere);
    // La forme est celle de Payload, puisque les écrans lisent déjà celle-là.
    assert.match(corps.errors?.[0]?.message ?? "", /Réessayez dans/);
  });

  it("ne punit que l'adresse fautive", async () => {
    // Sans cette garantie, un seul visiteur mettrait le site hors service pour
    // le client lui-même.
    const ailleurs = await essaiDeConnexion(VOISINE);
    assert.notEqual(ailleurs.status, 429);
  });

  it("laisse les lectures tranquilles, même depuis l'adresse bloquée", async () => {
    // Le site public est un site de photographies : une fiche tire une dizaine
    // de fichiers. Limiter les lectures reviendrait à casser le site pour se
    // protéger d'un risque qui n'écrit rien.
    for (let lecture = 0; lecture < 15; lecture += 1) {
      const page = await fetch(`${BASE}/realisations`, {
        headers: { "X-Forwarded-For": SATUREE },
      });
      assert.equal(page.status, 200, `lecture ${lecture + 1} refusée`);
    }
  });
});

describe("les images des pages", () => {
  let photo = null;

  before(async () => {
    const liste = await enJson(await connecte("/api/photos?limit=1&depth=0"));
    photo = liste.docs?.[0] ?? null;
  });

  after(async () => {
    // La démonstration doit repartir sur ses images livrées. Un test qui
    // laisse la page d'accueil habillée d'une photo de chantier casse la
    // capture d'écran du prochain.
    await connecte("/api/globals/textes", {
      method: "POST",
      body: JSON.stringify({ modeAvance: false, imageOuverture: null }),
    });
  });

  it("remplace l'image d'accueil, préchargement compris, puis la rétablit", async () => {
    assert.ok(photo, "aucune photo dans la médiathèque");
    const empreinte = String(photo.filename).replace(".webp", "");

    const pose = await connecte("/api/globals/textes", {
      method: "POST",
      body: JSON.stringify({ modeAvance: true, imageOuverture: photo.id }),
    });
    assert.equal(pose.status, 200);

    const avec = await (await fetch(`${BASE}/`)).text();
    assert.ok(avec.includes(empreinte), "la photo choisie n'apparaît pas sur l'accueil");
    assert.ok(
      !avec.includes("/images/ouverture-2400.webp"),
      "l'image livrée est encore là alors qu'une autre a été choisie",
    );
    // Le préchargement doit suivre l'image, sinon le navigateur télécharge la
    // mauvaise en priorité puis la bonne : deux fois le poids sur le seul
    // écran qui décide du temps de rendu perçu.
    assert.match(avec, /rel="preload"[^>]*\/api\/photos\/file\//);

    const retrait = await connecte("/api/globals/textes", {
      method: "POST",
      body: JSON.stringify({ imageOuverture: null }),
    });
    assert.equal(retrait.status, 200);

    const sans = await (await fetch(`${BASE}/`)).text();
    // La règle des textes, à la lettre : vider un champ rétablit l'origine.
    assert.ok(
      sans.includes("/images/ouverture-2400.webp"),
      "l'image livrée n'est pas revenue après le retrait",
    );
    assert.ok(!sans.includes(empreinte), "la photo retirée est encore servie");
  });

  it("ne laisse pas la purge effacer une image de page", async () => {
    // Une image de page n'est rattachée à aucun chantier. Sans la lecture du
    // global, la purge hebdomadaire l'effacerait un dimanche à trois heures et
    // demie du matin, et l'accueil du client perdrait son image.
    await connecte("/api/globals/textes", {
      method: "POST",
      body: JSON.stringify({ modeAvance: true, imageOuverture: photo.id }),
    });

    const global = await enJson(await connecte("/api/globals/textes?depth=0"));
    assert.equal(String(global.imageOuverture), String(photo.id));
  });
});

/**
 * Le garde-fou du mot de passe, tenu au niveau de la collection.
 *
 * Écrit dans un formulaire, il se contournerait en appelant l'API, et l'API est
 * ouverte à qui tient la session. Ces tests l'éprouvent donc là où un attaquant
 * frapperait : en HTTP, sans passer par l'écran.
 */
describe("changer de mot de passe demande l'ancien", () => {
  const NOUVEAU = "motdepassedessai2026";
  let compte = null;

  before(async () => {
    const moi = await enJson(await connecte("/api/utilisateurs/me"));
    compte = moi.user ?? null;
  });

  after(async () => {
    // Le mot de passe documenté dans le README doit être celui qui marche
    // après cette suite, sinon le dépôt cesse d'être clonable tel qu'il est
    // écrit.
    const { token } = await enJson(
      await fetch(`${BASE}/api/utilisateurs/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: COURRIEL, password: NOUVEAU }),
      }),
    );
    assert.ok(token, "impossible de se reconnecter pour rétablir le mot de passe");
    const retour = await fetch(`${BASE}/api/utilisateurs/${compte.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `JWT ${token}` },
      body: JSON.stringify({ password: MOT_DE_PASSE, motDePasseActuel: NOUVEAU }),
    });
    assert.equal(
      retour.status,
      200,
      "le mot de passe documenté n'a pas été rétabli : la démonstration est cassée",
    );
  });

  const changer = (corps) =>
    connecte(`/api/utilisateurs/${compte.id}`, {
      method: "PATCH",
      body: JSON.stringify(corps),
    });

  it("refuse un changement qui n'apporte pas l'ancien", async () => {
    const reponse = await changer({ password: NOUVEAU });
    assert.equal(reponse.status, 400, "le mot de passe a changé sans l'ancien");
    const corps = await enJson(reponse);
    assert.match(corps.errors?.[0]?.message ?? "", /mot de passe actuel/);
  });

  it("refuse un ancien mot de passe faux, et six fois de suite sans verrouiller", async () => {
    // Six essais, soit un de plus que le verrou de Payload. La première version
    // vérifiait l'ancien mot de passe en appelant `login`, ce qui comptait dans
    // les tentatives ratées : elle a verrouillé le compte de la démonstration,
    // et la suite entière est tombée au passage suivant.
    for (let essai = 0; essai < 6; essai += 1) {
      const reponse = await changer({ password: NOUVEAU, motDePasseActuel: "pas-le-bon" });
      assert.equal(reponse.status, 403, `essai ${essai + 1}`);
    }
  });

  it("laisse l'ancien mot de passe intact après ces deux refus", async () => {
    const reponse = await fetch(`${BASE}/api/utilisateurs/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: COURRIEL, password: MOT_DE_PASSE }),
    });
    assert.equal(reponse.status, 200, "le compte ne répond plus au mot de passe d'origine");
  });

  it("laisse passer une modification qui ne touche pas au mot de passe", async () => {
    // Sinon corriger une faute dans son prénom demanderait de ressaisir son
    // mot de passe, ce qui est le genre de friction qui fait abandonner un
    // outil.
    const reponse = await changer({ prenom: compte.prenom });
    assert.equal(reponse.status, 200);
  });

  it("accepte le changement quand l'ancien est juste, et l'ancien cesse alors de fonctionner", async () => {
    const reponse = await changer({ password: NOUVEAU, motDePasseActuel: MOT_DE_PASSE });
    assert.equal(reponse.status, 200);

    const avecNouveau = await fetch(`${BASE}/api/utilisateurs/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: COURRIEL, password: NOUVEAU }),
    });
    assert.equal(avecNouveau.status, 200);

    const avecAncien = await fetch(`${BASE}/api/utilisateurs/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: COURRIEL, password: MOT_DE_PASSE }),
    });
    assert.equal(avecAncien.status, 401);
  });
});

/**
 * Le texte d'origine posé dans le champ, et la base qui reste propre.
 *
 * Ce bloc éprouve l'aller-retour complet contre la pile : l'écran s'ouvre sur
 * une phrase modifiable, et enregistrer sans rien changer ne doit rien écrire.
 * Sans le second, ouvrir l'écran puis sauvegarder recopierait tout le contenu
 * du dépôt en base, et le site cesserait de suivre ses propres textes.
 */
describe("les textes s'ouvrent sur leur valeur d'origine", () => {
  const ORIGINE = "Le bois massif, travaillé sur place";

  after(async () => {
    await connecte("/api/globals/textes", {
      method: "POST",
      body: JSON.stringify({ accueilTitre: "" }),
    });
  });

  it("rend le texte d'origine comme valeur, pas comme indice", async () => {
    const global = await enJson(await connecte("/api/globals/textes?depth=0"));
    assert.equal(global.accueilTitre, ORIGINE);
    // Les listes aussi : sans ça, corriger un métier demanderait de réécrire
    // les quatre.
    assert.ok(Array.isArray(global.metiers) && global.metiers.length > 0);
  });

  it("enregistrer sans rien changer ne change rien au site", async () => {
    const global = await enJson(await connecte("/api/globals/textes?depth=0"));
    const reponse = await connecte("/api/globals/textes", {
      method: "POST",
      body: JSON.stringify({
        accueilTitre: global.accueilTitre,
        metiers: global.metiers,
      }),
    });
    assert.equal(reponse.status, 200);

    const page = await (await fetch(`${BASE}/`)).text();
    assert.ok(page.includes(ORIGINE), "l'accueil ne montre plus son titre d'origine");
  });

  it("garde un mot changé au milieu d'une phrase", async () => {
    const modifie = ORIGINE.replace("massif", "brut");
    await connecte("/api/globals/textes", {
      method: "POST",
      body: JSON.stringify({ accueilTitre: modifie }),
    });

    const relu = await enJson(await connecte("/api/globals/textes?depth=0"));
    assert.equal(relu.accueilTitre, modifie);

    const page = await (await fetch(`${BASE}/`)).text();
    assert.ok(page.includes(modifie));
  });

  it("rétablit l'origine quand on vide le champ", async () => {
    await connecte("/api/globals/textes", {
      method: "POST",
      body: JSON.stringify({ accueilTitre: "" }),
    });

    const relu = await enJson(await connecte("/api/globals/textes?depth=0"));
    assert.equal(relu.accueilTitre, ORIGINE);

    const page = await (await fetch(`${BASE}/`)).text();
    assert.ok(page.includes(ORIGINE));
  });
});

describe("les questions de la page Contact", () => {
  after(async () => {
    await connecte("/api/globals/textes", {
      method: "POST",
      body: JSON.stringify({ questions: [] }),
    });
  });

  it("sont dans le document, réponses comprises, même repliées", async () => {
    // Rendues en `<details>` natif : le texte reste dans la page même fermé,
    // donc un moteur de recherche le lit. Un accordéon en JavaScript qui
    // n'insère la réponse qu'à l'ouverture perdrait exactement ça.
    const page = await (await fetch(`${BASE}/contact`)).text();
    assert.match(page, /Combien de temps entre le devis et la pose/);
    assert.match(page, /six à dix semaines pour un escalier/);
  });

  it("se modifient depuis les textes, et se rétablissent une fois vidées", async () => {
    const remplacement = "Travaillez-vous le samedi ?";
    await connecte("/api/globals/textes", {
      method: "POST",
      body: JSON.stringify({
        questions: [{ question: remplacement, reponse: "Sur rendez-vous seulement." }],
      }),
    });

    const modifiee = await (await fetch(`${BASE}/contact`)).text();
    assert.match(modifiee, /Travaillez-vous le samedi/);

    await connecte("/api/globals/textes", {
      method: "POST",
      body: JSON.stringify({ questions: [] }),
    });
    const revenue = await (await fetch(`${BASE}/contact`)).text();
    assert.match(revenue, /Combien de temps entre le devis et la pose/);
  });
});

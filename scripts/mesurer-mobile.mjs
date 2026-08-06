import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { launch } from "chrome-launcher";

/**
 * Mesure un écran à la taille d'un vrai téléphone, et le photographie.
 *
 *   docker compose up -d
 *   node scripts/mesurer-mobile.mjs                    # les écrans du client
 *   node scripts/mesurer-mobile.mjs /admin/collections/photos
 *
 * Pourquoi il existe : ce projet promet un back-office utilisable depuis un
 * chantier, dans une entreprise où personne ne travaille sur un ordinateur.
 * Cette promesse se vérifiait à l'œil, en rétrécissant une fenêtre, ce qui ne
 * dit ni la largeur réelle du contenu, ni la taille des cibles au doigt.
 *
 * Ce qu'il a trouvé la première fois : le tableau des chantiers occupait
 * **796 px** de large dans un écran de 390, et sur vingt-huit éléments
 * cliquables, **vingt-sept passaient sous les 44 px**. Le plus petit faisait
 * 16 px, et c'était la case à cocher, c'est-à-dire le seul chemin vers
 * l'édition.
 *
 * ⚠️ À pointer sur le conteneur, jamais sur `next dev` : la mise en page d'un
 * serveur de développement n'est pas celle qu'on livre.
 */

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3000";
const COURRIEL = process.env.COMPTE_COURRIEL ?? "atelier@bois-du-doubs.invalid";
const MOT_DE_PASSE = process.env.COMPTE_MOT_DE_PASSE ?? "chantier2026";

/** 390 px : un iPhone récent. Plus étroit que le premier appareil venu, donc
 *  le cas qui décide. */
const LARGEUR = Number(process.env.LARGEUR ?? 390);
const SORTIE = join(process.cwd(), "docs", "mobile");

const ECRANS = process.argv.slice(2).length
  ? process.argv.slice(2).map((chemin) => ({ nom: chemin.replace(/\W+/g, "-").replace(/^-|-$/g, ""), chemin }))
  : [
      { nom: "admin-chantiers", chemin: "/admin/collections/chantiers" },
      { nom: "admin-photos", chemin: "/admin/collections/photos" },
      { nom: "admin-textes", chemin: "/admin/globals/textes" },
      { nom: "publier", chemin: "/publier" },
    ];

/**
 * La mesure, exécutée dans la page.
 *
 * `documentElement.clientWidth` plutôt que `innerWidth` : le second inclut ce
 * qui n'est pas la zone de mise en page et rend une largeur qui n'est celle de
 * rien. Les cibles invisibles sont écartées, sinon un menu replié compte pour
 * une dizaine de boutons de zéro pixel.
 */
const MESURE = `(() => {
  const doc = document.documentElement;
  const visible = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 };
  const cibles = [...document.querySelectorAll('button, a, input, select, textarea')].filter(visible);
  const taille = (e) => { const b = e.getBoundingClientRect(); return Math.min(b.width, b.height) };
  const petites = cibles.filter((e) => taille(e) < 44);
  return JSON.stringify({
    viewport: doc.clientWidth,
    debordement: doc.scrollWidth - doc.clientWidth,
    cibles: cibles.length,
    sous44: petites.length,
    plusPetite: cibles.length ? Math.round(Math.min(...cibles.map(taille))) : null,
    liensDeLigne: (() => { const l = document.querySelector('tbody tr'); return l ? l.querySelectorAll('a').length : null })(),
  });
})()`;

const chrome = await launch({
  chromeFlags: ["--headless=new", "--disable-gpu", "--no-sandbox"],
});

const cibles = await (await fetch(`http://127.0.0.1:${chrome.port}/json/list`)).json();
const onglet = cibles.find((cible) => cible.type === "page");
const ws = new WebSocket(onglet.webSocketDebuggerUrl);
await new Promise((resoudre) => (ws.onopen = resoudre));

let numero = 0;
const attentes = new Map();
ws.onmessage = (message) => {
  const recu = JSON.parse(message.data);
  if (recu.id && attentes.has(recu.id)) {
    attentes.get(recu.id)(recu.result ?? recu.error);
    attentes.delete(recu.id);
  }
};

const envoyer = (methode, params = {}) =>
  new Promise((resoudre) => {
    const identifiant = ++numero;
    attentes.set(identifiant, resoudre);
    ws.send(JSON.stringify({ id: identifiant, method: methode, params }));
  });

const evaluer = async (expression) => {
  const reponse = await envoyer("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  return reponse?.result?.value;
};

const attendre = (ms) => new Promise((resoudre) => setTimeout(resoudre, ms));

await envoyer("Page.enable");
await envoyer("Runtime.enable");
await envoyer("Emulation.setDeviceMetricsOverride", {
  width: LARGEUR,
  height: 844,
  deviceScaleFactor: 2,
  mobile: LARGEUR < 768,
});

// La session d'abord : sans elle, chaque écran du back-office renvoie la page
// de connexion, et la mesure décrirait un formulaire de deux champs.
await envoyer("Page.navigate", { url: `${BASE}/admin/login` });
await attendre(2500);
await evaluer(
  `fetch('/api/utilisateurs/login', { method: 'POST', headers: {'Content-Type':'application/json'}, credentials: 'same-origin', body: JSON.stringify({ email: ${JSON.stringify(COURRIEL)}, password: ${JSON.stringify(MOT_DE_PASSE)} }) }).then((r) => r.status)`,
);

mkdirSync(SORTIE, { recursive: true });

let echec = false;
for (const ecran of ECRANS) {
  await envoyer("Page.navigate", { url: `${BASE}${ecran.chemin}` });
  await attendre(5000);

  const mesure = JSON.parse((await evaluer(MESURE)) ?? "{}");
  const capture = await envoyer("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: true,
  });
  if (capture?.data) {
    writeFileSync(join(SORTIE, `${ecran.nom}.png`), Buffer.from(capture.data, "base64"));
  }

  // Le débordement est la seule mesure tenue comme une porte. Le compte de
  // cibles sous 44 px est indicatif : les flèches de tri de Payload et les
  // liens de texte y passeront toujours, et les repeindre reviendrait à
  // réécrire son interface.
  const deborde = mesure.debordement > 1;
  if (deborde) echec = true;

  console.log(
    `${deborde ? "ÉCHEC" : "ok   "} ${ecran.chemin}  ` +
      `débordement ${mesure.debordement} px · ` +
      `${mesure.sous44}/${mesure.cibles} cibles sous 44 px · ` +
      `plus petite ${mesure.plusPetite} px` +
      (mesure.liensDeLigne === null ? "" : ` · ${mesure.liensDeLigne} liens par ligne`),
  );
}

ws.close();
await chrome.kill();

console.log(`\nCaptures dans ${SORTIE}`);
if (echec) {
  console.error("\nUn écran déborde de la largeur du téléphone.");
  process.exit(1);
}

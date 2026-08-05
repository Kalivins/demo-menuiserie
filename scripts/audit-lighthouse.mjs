import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { launch } from "chrome-launcher";
import lighthouse from "lighthouse";

/**
 * L'audit Lighthouse, tenu comme une porte plutôt que comme une décoration.
 *
 * Il sort en échec dès qu'une note passe sous le seuil, donc « Lighthouse au
 * moins à 95 » est une chose que la construction peut refuser au lieu d'être
 * une affirmation dans un README. Les rapports sont écrits dans
 * `docs/lighthouse/` et versionnés : une note que personne ne peut relire est
 * une déclaration, pas une preuve.
 *
 * ⚠️ À pointer sur le conteneur, jamais sur `next dev`. Le serveur de
 * développement sert des paquets non minifiés et un client de rechargement à
 * chaud : ses chiffres décrivent un site que personne ne visitera jamais.
 *
 *   node scripts/audit-lighthouse.mjs http://127.0.0.1:3000
 */

const BASE = process.argv[2] ?? "http://127.0.0.1:3000";
const SEUIL = 95;
const SORTIE = join(process.cwd(), "docs", "lighthouse");

const PAGES = [
  { nom: "accueil", chemin: "/" },
  { nom: "chantiers", chemin: "/realisations" },
  {
    nom: "chantier-fiche",
    chemin: "/realisations/escalier-en-chene-massif-pontarlier",
  },
  { nom: "savoir-faire", chemin: "/savoir-faire" },
  { nom: "atelier", chemin: "/atelier" },
  { nom: "contact", chemin: "/contact" },
  /**
   * L'écran de publication porte un `noindex` volontaire, et Lighthouse
   * compte ça comme un échec SEO. Ce n'en est pas un : la page fait
   * exactement ce qu'on lui a demandé. La note est relevée, elle ne ferme pas
   * la porte. Une porte qui se déclenche sur un comportement voulu est une
   * porte qu'on apprend à ignorer.
   */
  { nom: "connexion", chemin: "/connexion", noindex: true },
];

const CATEGORIES = ["performance", "accessibility", "best-practices", "seo"];

const pourcent = (note) => Math.round((note ?? 0) * 100);

const chrome = await launch({
  chromeFlags: ["--headless=new", "--no-sandbox", "--disable-gpu"],
});

mkdirSync(SORTIE, { recursive: true });

const resume = [];
let echec = false;

try {
  for (const page of PAGES) {
    const url = `${BASE}${page.chemin}`;
    process.stdout.write(`→ ${url}\n`);

    const resultat = await lighthouse(
      url,
      { port: chrome.port, output: ["html", "json"], logLevel: "error" },
      // Le réglage par défaut simule un téléphone milieu de gamme sur un
      // réseau bridé. C'est le public, donc c'est la bonne mesure.
      undefined,
    );
    if (resultat === undefined) throw new Error(`aucun résultat pour ${url}`);

    const [html, json] = resultat.report;
    writeFileSync(join(SORTIE, `${page.nom}.html`), html);
    writeFileSync(join(SORTIE, `${page.nom}.json`), json);

    const soumises = page.noindex
      ? CATEGORIES.filter((categorie) => categorie !== "seo")
      : CATEGORIES;

    const notes = {};
    for (const categorie of CATEGORIES) {
      const valeur = pourcent(resultat.lhr.categories[categorie]?.score);
      notes[categorie] =
        page.noindex && categorie === "seo" ? `${valeur} *` : valeur;
      if (soumises.includes(categorie) && valeur < SEUIL) echec = true;
    }

    const audits = resultat.lhr.audits;
    resume.push({
      page: page.nom,
      ...notes,
      LCP: audits["largest-contentful-paint"]?.displayValue ?? "",
      CLS: audits["cumulative-layout-shift"]?.displayValue ?? "",
      TBT: audits["total-blocking-time"]?.displayValue ?? "",
    });
  }
} finally {
  await chrome.kill();
}

console.table(resume);
writeFileSync(
  join(SORTIE, "resume.json"),
  `${JSON.stringify({ base: BASE, seuil: SEUIL, resultats: resume }, null, 2)}\n`,
);

if (echec) {
  console.error(`\nÉCHEC : au moins une note est sous ${SEUIL}.`);
  process.exit(1);
}

console.log(`\nOK : toutes les notes soumises au seuil atteignent ${SEUIL}.`);

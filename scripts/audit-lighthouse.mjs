import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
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
 *   PASSAGES=1 node scripts/audit-lighthouse.mjs      # un seul passage, pour itérer
 */

const BASE = process.argv[2] ?? "http://127.0.0.1:3000";

/**
 * Deux seuils, et le second est une décision d'auteur plutôt qu'une mesure.
 *
 * 95 partout était la barre reprise du site vitrine. Elle tient sur trois
 * catégories sur quatre, qui sortent à 100. Elle ne tient pas sur la
 * performance : un site conduit par la photographie, en pleine largeur, sur le
 * profil bridé de Lighthouse, plafonne ici entre 91 et 94, et les leviers
 * restants reviendraient à défaire le dessin.
 *
 * L'auteur a arbitré le 6 août 2026 : 91 à 94 est acceptable pour ce site.
 * Le seuil de performance descend donc à 90, ce qui laisse la porte fermer
 * sur une vraie régression sans se déclencher sur le bruit d'une machine
 * chargée. Les trois autres catégories restent à 95, et sortent à 100.
 *
 * Ce chiffre est un arbitrage daté, pas une constante technique. Il se
 * rediscute le jour où le site change de nature.
 */
const SEUILS = {
  performance: 90,
  accessibility: 95,
  "best-practices": 95,
  seo: 95,
};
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

/**
 * Trois passages par page, et la médiane fait foi.
 *
 * Un seul passage ne mesure pas une page, il mesure une page **et** ce que la
 * machine faisait à cet instant. Éprouvé sur trois exécutions d'affilée,
 * machine au repos : la page Contact, la plus légère du site, est sortie une
 * fois à **80** avec 600 ms de blocage, entourée de deux passages à 94. Une
 * porte qui se ferme sur ce genre d'accident se fait désactiver au bout de
 * trois fois, et c'est comme ça qu'un projet perd ses garde-fous.
 *
 * La médiane, et non la moyenne : elle jette l'accident au lieu d'en diluer un
 * tiers dans le résultat. C'est aussi ce que fait Lighthouse CI, pour la même
 * raison.
 *
 * Ce que ça coûte : trois fois le temps, soit environ six minutes pour les
 * sept pages. C'est le prix d'un chiffre auquel on peut se fier.
 */
const PASSAGES = Number(process.env.PASSAGES ?? 3);

const mediane = (valeurs) => {
  const triees = [...valeurs].sort((a, b) => a - b);
  return triees[Math.floor(triees.length / 2)] ?? 0;
};

try {
  for (const page of PAGES) {
    const url = `${BASE}${page.chemin}`;
    process.stdout.write(`→ ${url}
`);

    const passages = [];
    for (let passage = 0; passage < PASSAGES; passage += 1) {
      const resultat = await lighthouse(
        url,
        { port: chrome.port, output: ["html", "json"], logLevel: "error" },
        // Le réglage par défaut simule un téléphone milieu de gamme sur un
        // réseau bridé. C'est le public, donc c'est la bonne mesure.
        undefined,
      );
      if (resultat === undefined) throw new Error(`aucun résultat pour ${url}`);
      passages.push(resultat);
    }

    // Le rapport conservé est celui dont la performance est médiane : les
    // chiffres écrits dans `docs/lighthouse/` décrivent alors une exécution
    // réelle, et non une moyenne qui n'a eu lieu nulle part.
    const parPerformance = [...passages].sort(
      (a, b) =>
        (a.lhr.categories.performance?.score ?? 0) -
        (b.lhr.categories.performance?.score ?? 0),
    );
    const retenu = parPerformance[Math.floor(parPerformance.length / 2)];

    const [html, json] = retenu.report;
    writeFileSync(join(SORTIE, `${page.nom}.html`), html);
    writeFileSync(join(SORTIE, `${page.nom}.json`), json);

    const soumises = page.noindex
      ? CATEGORIES.filter((categorie) => categorie !== "seo")
      : CATEGORIES;

    const notes = {};
    for (const categorie of CATEGORIES) {
      const valeur = mediane(
        passages.map((p) => pourcent(p.lhr.categories[categorie]?.score)),
      );
      notes[categorie] =
        page.noindex && categorie === "seo" ? `${valeur} *` : valeur;
      const seuil = SEUILS[categorie] ?? 95;
      if (soumises.includes(categorie) && valeur < seuil) echec = true;
    }

    const performances = passages.map((p) =>
      pourcent(p.lhr.categories.performance?.score),
    );
    const audits = retenu.lhr.audits;
    resume.push({
      page: page.nom,
      ...notes,
      // L'écart entre le meilleur et le pire passage : quand il dépasse une
      // dizaine de points, c'est la machine qu'il faut regarder, pas la page.
      écart: Math.max(...performances) - Math.min(...performances),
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
  `${JSON.stringify({ base: BASE, seuils: SEUILS, resultats: resume }, null, 2)}\n`,
);

/**
 * Le tableau du README, réécrit depuis la mesure qu'on vient de prendre.
 *
 * Il était recopié à la main. Trois fois dans une seule session il s'est
 * retrouvé périmé, parce que les notes bougent d'un à trois points à chaque
 * exécution : la prose annonçait 92 quand le JSON versionné à côté disait 96.
 * Un tableau que personne ne peut recouper est une déclaration, pas une preuve,
 * et un tableau que la mesure contredit est pire.
 *
 * Ce qui produit les chiffres écrit donc aussi la phrase. Entre deux marqueurs
 * plutôt que par génération du fichier entier : le reste du README est écrit à
 * la main et doit le rester.
 */
function ecrireTableau(resultats) {
  const CHEMIN = join(process.cwd(), "README.md");
  const DEBUT = "<!-- lighthouse:debut -->";
  const FIN = "<!-- lighthouse:fin -->";

  let readme;
  try {
    readme = readFileSync(CHEMIN, "utf8");
  } catch {
    return;
  }

  const iDebut = readme.indexOf(DEBUT);
  const iFin = readme.indexOf(FIN);
  if (iDebut === -1 || iFin === -1 || iFin < iDebut) {
    console.warn(`\n⚠️  Marqueurs ${DEBUT} / ${FIN} absents du README : tableau non écrit.`);
    return;
  }

  // La virgule décimale, parce que le reste du document est en français.
  const fr = (valeur) => String(valeur).replace(".", ",");

  const lignes = resultats.map(
    (r) =>
      `| ${r.page} | ${r.performance} | ${r.accessibility} | ${r["best-practices"]} | ${r.seo} | ${fr(r.LCP)} | ${r.CLS} | ${r.TBT} |`,
  );

  const tableau = [
    "",
    "| Page | Perf. | Accessibilité | Bonnes pratiques | SEO | LCP | CLS | TBT |",
    "|---|---|---|---|---|---|---|---|",
    ...lignes,
    "",
    "<!-- Écrit par `pnpm audit:lh`. Ne pas modifier à la main : la prochaine",
    "     mesure écrase ce bloc. La source est `docs/lighthouse/resume.json`. -->",
    "",
  ].join("\n");

  writeFileSync(CHEMIN, readme.slice(0, iDebut + DEBUT.length) + tableau + readme.slice(iFin));
  console.log("Tableau du README réécrit depuis cette mesure.");
}

ecrireTableau(resume);

const rappel = Object.entries(SEUILS)
  .map(([categorie, seuil]) => `${categorie} ${seuil}`)
  .join(", ");

if (echec) {
  console.error(`\nÉCHEC : une note est sous son seuil. Seuils : ${rappel}.`);
  process.exit(1);
}

console.log(`\nOK : toutes les notes atteignent leur seuil. Seuils : ${rappel}.`);

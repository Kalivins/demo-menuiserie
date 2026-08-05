import localFont from "next/font/local";

/**
 * Les deux polices, chargées par `next/font` plutôt que par une feuille de
 * style importée.
 *
 * La première version les importait avec un `@import` de `@fontsource` dans
 * la CSS. Ça marchait, et Lighthouse a chiffré ce que ça coûtait : **620 ms
 * de rendu bloqué** et un décalage de mise en page de **0,104**, provoqué par
 * le paragraphe d'ouverture qui se recomposait à l'arrivée de la police. Un
 * `@import` dans une CSS est une requête que le navigateur ne découvre qu'une
 * fois la CSS téléchargée et analysée, donc en série et non en parallèle.
 *
 * `next/font` fait trois choses qu'aucun `@import` ne fait :
 *
 * 1. Il émet une balise `preload` sur le fichier, découverte dans l'en-tête
 *    du document plutôt qu'au fond d'une feuille de style.
 * 2. Il fabrique une police de repli aux métriques ajustées (`size-adjust`,
 *    `ascent-override`), calculée à partir de la vraie police. Le texte de
 *    repli occupe alors la même place, donc la substitution ne déplace plus
 *    rien.
 * 3. Il inline le `@font-face` dans la CSS critique.
 *
 * Les fichiers sont copiés dans le dépôt plutôt que lus dans `node_modules` :
 * un chemin qui traverse `node_modules` est un chemin qui casse le jour où le
 * paquet change son arborescence, et le dépôt n'a plus aucune dépendance de
 * police.
 */

export const fraunces = localFont({
  /**
   * Le fichier `full`, pas le `wghtOnly`.
   *
   * Fraunces expose quatre axes, et le titrage du site en pilote trois :
   * `opsz` pour la taille optique, `SOFT` pour l'arrondi des angles, `WONK`
   * pour ses terminaisons penchées. Avec le fichier réduit au poids, les
   * `font-variation-settings` de `globals.css` seraient silencieusement sans
   * effet : la page s'afficherait, en Fraunces neutre, sans que rien ne
   * signale la perte. 121 Ko contre 60, pour la seule chose qui distingue ce
   * titrage d'un serif de système.
   */
  src: "./polices/fraunces-variable.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--police-titre",
  // Le repli est calculé sur les métriques de Times New Roman, qui est la
  // serif présente partout et la plus proche en proportions.
  adjustFontFallback: "Times New Roman",
});

export const inter = localFont({
  src: "./polices/inter-variable.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--police-texte",
  adjustFontFallback: "Arial",
});

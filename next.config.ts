import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

/**
 * `standalone` parce que l'image de production ne doit embarquer que ce qui
 * sert à répondre. Sans ça, le conteneur final trimballe l'intégralité de
 * node_modules, dont Payload et sharp, et l'image double de taille.
 */
const nextConfig: NextConfig = {
  output: "standalone",
  /**
   * sharp embarqué à la main, `@img` compris.
   *
   * Le suivi de fichiers de Next ne voit pas ces binaires : ils sont chargés
   * par `dlopen`, pas importés. `./node_modules/sharp/**` a suffi tant que
   * sharp valait 0.34.
   *
   * Il ne suffit plus en 0.35 : libvips a quitté le paquet `sharp` pour un
   * paquet frère, `@img/sharp-libvips-linuxmusl-x64`. Sans la seconde ligne,
   * l'image se construit **sans une plainte** et le serveur meurt au démarrage
   * sur `ERR_DLOPEN_FAILED: libvips-cpp.so.8.18.3: No such file or directory`,
   * ce qui emporte l'amorçage, donc la base, donc tout le site.
   *
   * Trouvé en levant le conteneur, jamais en le construisant. `pnpm verify`,
   * construction d'image comprise, était vert : **une image qui se construit
   * ne prouve pas un serveur qui répond.**
   */
  outputFileTracingIncludes: {
    "/api/**": ["./node_modules/sharp/**", "./node_modules/@img/**"],
  },

  /**
   * `experimental.optimizeCss` a été essayé ici, et retiré.
   *
   * L'intention était bonne : la feuille de style est le dernier bloqueur de
   * rendu mesuré, 7 Ko pour 163 ms d'aller-retour sur le réseau bridé que
   * simule Lighthouse. Le résultat mesuré a dit l'inverse de l'intention.
   * La balise `<link rel="stylesheet">` est restée dans le document, donc
   * rien n'a été inliné, et le temps de blocage du fil principal est passé de
   * 60-140 ms à **590-720 ms**. La note de performance est tombée de 92-95 à
   * 78-89.
   *
   * Gardé en commentaire plutôt qu'effacé : sans cette trace, quelqu'un
   * relira la liste des bloqueurs de rendu dans six mois et refera exactement
   * le même essai.
   */

  /**
   * Les images sont servies sans en-tête de cache, et ça se paie.
   *
   * Lighthouse a chiffré l'oubli : **270 Ko rechargés** à chaque visite,
   * parce que ni la route de fichiers de Payload ni `public/` ne posent de
   * `Cache-Control`. Un visiteur qui passe de l'accueil aux chantiers puis à
   * une fiche retélécharge des photos qu'il a déjà.
   *
   * `immutable` est sûr sur ces deux chemins, et pour la même raison dans les
   * deux cas : le nom du fichier change quand le contenu change. Payload
   * suffixe ses dérivées de leurs dimensions et refuse deux fichiers de même
   * nom ; les images du site portent leur largeur. Une photo remplacée arrive
   * donc sous un autre nom, jamais sous le même.
   *
   * En production, Caddy est devant et pourrait s'en charger. Le poser ici
   * plutôt que dans sa configuration garde la règle avec le code qui la rend
   * vraie, et vaut aussi pour quelqu'un qui lance ce dépôt sans Caddy.
   */
  async headers() {
    const unAn = "public, max-age=31536000, immutable";
    return [
      { source: "/api/photos/file/:chemin*", headers: [{ key: "Cache-Control", value: unAn }] },
      { source: "/images/:chemin*", headers: [{ key: "Cache-Control", value: unAn }] },
    ];
  },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });

import coreWebVitals from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";

/**
 * Configuration à plat, sans `FlatCompat`.
 *
 * `eslint-config-next` 16 exporte directement des tableaux de configuration à
 * plat. Passer par `FlatCompat` demanderait `@eslint/eslintrc`, une dépendance
 * de plus pour traduire un format que ce paquet parle déjà.
 */
const config = [
  ...coreWebVitals,
  ...typescript,
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "media/**",
      // Écrites par `payload migrate:create`, relues avant d'être commises,
      // et jamais modifiées à la main. Les passer au lint reviendrait à
      // demander de corriger le style d'un générateur.
      "migrations/**",
      "payload-types.ts",
      "app/(payload)/admin/importMap.js",
    ],
  },
];

export default config;

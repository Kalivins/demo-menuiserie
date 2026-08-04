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
      "payload-types.ts",
      "app/(payload)/admin/importMap.js",
    ],
  },
];

export default config;

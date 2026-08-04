/**
 * Fabrique l'adresse d'une page de chantier à partir de son titre et de sa
 * commune.
 *
 * Écrit ici plutôt qu'importé : un paquet de slugification pèse plus que ces
 * quinze lignes et gère des alphabets que ce site ne verra jamais.
 */
export function versSlug(...parties: readonly string[]): string {
  return parties
    .join(" ")
    .normalize("NFD")
    // Retire les diacritiques une fois la chaîne décomposée : « é » devient
    // « e » plutôt que de disparaître avec sa lettre.
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70)
    .replace(/-+$/g, "");
}

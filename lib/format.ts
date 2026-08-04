/**
 * Mise en forme française des nombres et des dates.
 *
 * `Intl` fait tout le travail, et il est dans Node comme dans le navigateur.
 * Une bibliothèque de dates ici pèserait plus lourd que le reste du site.
 */

export function poids(octets: number): string {
  if (octets < 1024) return `${octets} o`;
  if (octets < 1024 * 1024) return `${Math.round(octets / 1024)} ko`;
  const mega = octets / (1024 * 1024);
  return `${mega.toFixed(mega < 10 ? 1 : 0).replace(".", ",")} Mo`;
}

const dateLongue = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  // Sans fuseau explicite, le serveur formate en UTC et le navigateur dans le
  // fuseau du visiteur. Un chantier publié à 23 h 30 s'affichait alors avec
  // deux dates différentes selon l'endroit d'où la page était rendue.
  timeZone: "Europe/Paris",
});

export function dateFr(valeur: string | Date | null | undefined): string {
  if (!valeur) return "";
  const date = typeof valeur === "string" ? new Date(valeur) : valeur;
  if (Number.isNaN(date.getTime())) return "";
  return dateLongue.format(date);
}

export function dateIso(valeur: string | Date | null | undefined): string {
  if (!valeur) return "";
  const date = typeof valeur === "string" ? new Date(valeur) : valeur;
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

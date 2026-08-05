/**
 * L'étiquette du cache de données.
 *
 * Dans un fichier à part parce que deux modules en ont besoin et qu'ils ne
 * peuvent pas s'importer l'un l'autre : la configuration Payload charge les
 * collections, qui déclenchent la régénération, qui aurait alors rechargé la
 * configuration. Une constante isolée coupe le cycle.
 */
export const ETIQUETTE_CHANTIERS = "chantiers";

/** Les textes de pages, modifiables par le client. */
export const ETIQUETTE_TEXTES = "textes";

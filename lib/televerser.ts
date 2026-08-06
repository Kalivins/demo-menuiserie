import { chemins } from "../content/fr/chemins";

/**
 * Envoie une photo déjà compressée à l'API locale de Payload.
 *
 * Une photo est envoyée dès qu'elle est choisie, pas au moment de publier.
 * C'est le point de conception qui change tout sur un réseau lent : quand le
 * gérant finit d'écrire ses deux lignes, les photos sont déjà en ligne, et le
 * bouton « Publier » n'envoie plus qu'un formulaire de trois champs. L'attente
 * se produit pendant qu'il écrit, au lieu de se produire pendant qu'il regarde
 * une barre de progression.
 */

export type ReponseTeleversement = {
  readonly id: string;
  readonly url: string;
};

/**
 * Le refus pour cause de débit, distingué des autres échecs.
 *
 * Une vignette qui affiche « L'envoi n'a pas abouti » invite à appuyer sur
 * « Réessayer », ce qui est exactement le geste qui prolonge le refus. Le type
 * existe pour que l'écran puisse dire d'attendre au lieu d'inviter à insister.
 */
export class ErreurDebit extends Error {}

type ReponsePayload = {
  doc?: { id?: string | number; url?: string | null };
  errors?: readonly { message?: string }[];
};

export const cheminsApi = {
  photos: "/api/photos",
  chantiers: "/api/chantiers",
  connexion: "/api/utilisateurs/login",
  deconnexion: "/api/utilisateurs/logout",
  comptes: "/api/utilisateurs",
  textes: "/api/globals/textes",
  oubli: "/api/utilisateurs/forgot-password",
  reinitialisation: "/api/utilisateurs/reset-password",
} as const;

export async function televerserPhoto(
  fichier: File,
  signal?: AbortSignal,
): Promise<ReponseTeleversement> {
  const corps = new FormData();
  corps.append("file", fichier);

  const reponse = await fetch(cheminsApi.photos, {
    method: "POST",
    body: corps,
    // Le cookie de session est le seul justificatif. `same-origin` est déjà
    // le défaut, l'écrire évite qu'un jour un copier-coller vers un autre
    // domaine emporte silencieusement l'authentification.
    credentials: "same-origin",
    signal,
  });

  const donnees = (await reponse.json().catch(() => ({}))) as ReponsePayload;

  if (reponse.status === 429) {
    throw new ErreurDebit(donnees.errors?.[0]?.message ?? "");
  }

  if (!reponse.ok || !donnees.doc?.id) {
    throw new Error(donnees.errors?.[0]?.message ?? String(reponse.status));
  }

  return {
    id: String(donnees.doc.id),
    url: donnees.doc.url ?? "",
  };
}

export type ChantierACreer = {
  readonly titre: string;
  readonly commune: string;
  readonly description: string;
  /**
   * Les identifiants tels que l'envoi les a renvoyés, sous forme de chaînes.
   * PostgreSQL les numérote en entiers, et l'API refuse `"12"` là où elle
   * attend `12`. La conversion se fait ici, au dernier moment, plutôt que de
   * faire circuler deux types d'identifiants dans tout le formulaire.
   */
  readonly photos: readonly string[];
};

export async function creerChantier(
  chantier: ChantierACreer,
): Promise<{ slug: string }> {
  const reponse = await fetch(cheminsApi.chantiers, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({
      ...chantier,
      photos: chantier.photos.map((id) =>
        Number.isNaN(Number(id)) ? id : Number(id),
      ),
    }),
  });

  const donnees = (await reponse.json().catch(() => ({}))) as ReponsePayload & {
    doc?: { slug?: string };
  };

  if (!reponse.ok || !donnees.doc) {
    throw new Error(donnees.errors?.[0]?.message ?? String(reponse.status));
  }

  return { slug: donnees.doc.slug ?? "" };
}

export function lienChantier(slug: string): string {
  return `${chemins.realisations}/${slug}`;
}

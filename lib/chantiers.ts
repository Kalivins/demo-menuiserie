import { unstable_cache } from "next/cache";
import { getPayload } from "payload";

import config from "../payload.config";

/**
 * L'accès en lecture du site public.
 *
 * Les pages passent par ici et jamais par l'API HTTP de Payload. C'est la même
 * application : sortir sur le réseau pour s'appeler soi-même ajouterait une
 * sérialisation, un aller-retour et une raison de plus de tomber en panne.
 */

import { ETIQUETTE_CHANTIERS } from "./etiquettes";

export { ETIQUETTE_CHANTIERS };

export type PhotoAffichable = {
  readonly url: string;
  readonly largeur: number;
  readonly hauteur: number;
  readonly srcset: string;
};

export type ChantierAffichable = {
  readonly id: string;
  readonly slug: string;
  readonly titre: string;
  readonly commune: string;
  readonly description: string;
  readonly publieLe: string | null;
  readonly photos: readonly PhotoAffichable[];
};

type TailleBrute = {
  url?: string | null;
  width?: number | null;
  height?: number | null;
};

type PhotoBrute = {
  url?: string | null;
  width?: number | null;
  height?: number | null;
  sizes?: Record<string, TailleBrute | undefined> | null;
};

/**
 * Compose le `srcset` à partir des tailles que sharp a fabriquées à l'envoi.
 *
 * Le travail est fait une fois, à la publication. Le navigateur choisit
 * ensuite, et un téléphone qui affiche une vignette de 160 px ne télécharge
 * pas l'image de 1600.
 */
function versSrcset(photo: PhotoBrute): string {
  const tailles = photo.sizes ?? {};
  const entrees = ["apercu", "moyenne", "grande"]
    .map((nom) => tailles[nom])
    .filter((taille): taille is TailleBrute => Boolean(taille?.url && taille.width))
    .map((taille) => `${taille.url} ${taille.width}w`);

  if (photo.url && photo.width) entrees.push(`${photo.url} ${photo.width}w`);
  return entrees.join(", ");
}

function versPhoto(brute: unknown): PhotoAffichable | null {
  if (typeof brute !== "object" || brute === null) return null;
  const photo = brute as PhotoBrute;
  if (!photo.url) return null;
  return {
    url: photo.url,
    largeur: photo.width ?? 0,
    hauteur: photo.height ?? 0,
    srcset: versSrcset(photo),
  };
}

type ChantierBrut = {
  id: string | number;
  slug?: string | null;
  titre?: string | null;
  commune?: string | null;
  description?: string | null;
  publieLe?: string | null;
  photos?: unknown;
};

function versChantier(brut: ChantierBrut): ChantierAffichable | null {
  if (!brut.slug || !brut.titre || !brut.commune) return null;
  const photos = Array.isArray(brut.photos)
    ? brut.photos.map(versPhoto).filter((photo): photo is PhotoAffichable => photo !== null)
    : [];
  return {
    id: String(brut.id),
    slug: brut.slug,
    titre: brut.titre,
    commune: brut.commune,
    description: brut.description ?? "",
    publieLe: brut.publieLe ?? null,
    photos,
  };
}

async function interroger(limite: number): Promise<ChantierAffichable[]> {
  try {
    const payload = await getPayload({ config });
    const resultat = await payload.find({
      collection: "chantiers",
      // Un chantier masqué reste en base et sort du site. Le filtre est ici,
      // au seul endroit par lequel les pages publiques lisent les données :
      // aucun écran ne peut l'oublier.
      where: { masque: { not_equals: true } },
      sort: "-publieLe",
      limit: limite,
      depth: 1,
    });
    return resultat.docs
      .map((doc) => versChantier(doc as ChantierBrut))
      .filter((chantier): chantier is ChantierAffichable => chantier !== null);
  } catch {
    /**
     * Aucune base au bout du fil.
     *
     * C'est le cas pendant `next build`, qui tourne dans une image sans
     * PostgreSQL. Une page qui rend une liste vide se construit ; une
     * exception ferait échouer la construction de l'image, et l'image est la
     * chose que ce dépôt doit prouver.
     */
    return [];
  }
}

export const listerChantiers = unstable_cache(
  (limite: number) => interroger(limite),
  ["chantiers-liste"],
  { tags: [ETIQUETTE_CHANTIERS] },
);

export const lireChantier = unstable_cache(
  async (slug: string): Promise<ChantierAffichable | null> => {
    try {
      const payload = await getPayload({ config });
      const resultat = await payload.find({
        collection: "chantiers",
        where: { and: [{ slug: { equals: slug } }, { masque: { not_equals: true } }] },
        limit: 1,
        depth: 1,
      });
      const premier = resultat.docs[0];
      return premier ? versChantier(premier as ChantierBrut) : null;
    } catch {
      return null;
    }
  },
  ["chantier-fiche"],
  { tags: [ETIQUETTE_CHANTIERS] },
);

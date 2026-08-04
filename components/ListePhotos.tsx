"use client";

import { publier } from "../content/fr/publier";

export type StatutPhoto =
  | "attente"
  | "compression"
  | "envoi"
  | "envoyee"
  | "echec";

export type PhotoEnCours = {
  readonly cle: string;
  readonly statut: StatutPhoto;
  readonly apercu: string;
  readonly idServeur?: string;
  readonly erreur?: string;
  readonly octetsAvant?: number;
  readonly octetsApres?: number;
  readonly fichierOrigine?: File;
  readonly fichier?: File;
};

type Props = {
  readonly photos: readonly PhotoEnCours[];
  readonly onRetirer: (cle: string) => void;
  readonly onReessayer: (cle: string) => void;
  readonly formaterPoids: (octets: number) => string;
};

const libelle: Record<StatutPhoto, string> = {
  attente: publier.photo.compression,
  compression: publier.photo.compression,
  envoi: publier.photo.envoi,
  envoyee: publier.photo.envoyee,
  echec: publier.photo.echec,
};

/**
 * La rangée de vignettes, et l'état de chacune.
 *
 * L'état par photo plutôt qu'une barre de progression globale : sur un réseau
 * qui tombe, une barre globale bloquée à 60 % ne dit pas quoi faire, alors
 * qu'une vignette en erreur avec son bouton se règle en un geste.
 */
export function ListePhotos({
  photos,
  onRetirer,
  onReessayer,
  formaterPoids,
}: Props) {
  if (photos.length === 0) return null;

  return (
    <ul className="grille-photos">
      {photos.map((photo) => (
        <li key={photo.cle} className={`vignette vignette-${photo.statut}`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- l'aperçu
              est un blob local, sans dimensions connues avant décodage et sans
              intérêt à passer par l'optimiseur d'images. */}
          <img src={photo.apercu} alt="" className="vignette-image" />

          <span className="vignette-etat" aria-live="polite">
            {photo.statut === "echec"
              ? (photo.erreur ?? libelle.echec)
              : libelle[photo.statut]}
          </span>

          {photo.statut === "envoyee" &&
            photo.octetsAvant !== undefined &&
            photo.octetsApres !== undefined && (
              <span className="vignette-gain">
                {publier.photo.gain(
                  formaterPoids(photo.octetsAvant),
                  formaterPoids(photo.octetsApres),
                )}
              </span>
            )}

          <div className="vignette-actions">
            {photo.statut === "echec" && photo.fichierOrigine && (
              <button
                type="button"
                className="lien-action"
                onClick={() => onReessayer(photo.cle)}
              >
                {publier.boutons.reessayer}
              </button>
            )}
            <button
              type="button"
              className="lien-action"
              onClick={() => onRetirer(photo.cle)}
            >
              {publier.boutons.retirer}
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

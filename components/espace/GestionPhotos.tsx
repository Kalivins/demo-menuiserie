"use client";

/* eslint-disable @next/next/no-img-element -- Aperçus locaux ou tailles déjà
   fabriquées par sharp. */
import { useRef } from "react";

import { espace } from "../../content/fr/espace";
import { limites } from "../../content/fr/limites";

export type PhotoEditee = {
  readonly cle: string;
  readonly statut: "attente" | "compression" | "envoi" | "envoyee" | "echec";
  readonly apercu: string;
  readonly idServeur?: string;
  readonly fichierOrigine?: File;
};

let compteur = 0;

/**
 * Le réordonnancement et le retrait des photos d'un chantier.
 *
 * **Deux boutons plutôt qu'un glisser-déposer**, et ce n'est pas de la
 * paresse. Le glisser-déposer tactile demande de maintenir le doigt, de viser
 * une zone qui bouge et de relâcher au bon endroit ; sur une liste qui défile,
 * le geste entre en conflit avec le défilement de la page, et le navigateur
 * tranche en faveur du défilement. Deux boutons « Monter » et « Descendre »
 * s'utilisent avec des gants, marchent au clavier sans une ligne de code
 * supplémentaire, et sont annoncés correctement par un lecteur d'écran.
 *
 * Ce que ça coûte : réordonner cinq photos demande plusieurs appuis là où un
 * glissement en demanderait un. Sur cinq photos au maximum, c'est acceptable.
 * Sur cinquante, ça ne le serait pas, et la question ne se pose pas ici.
 */
export function GestionPhotos({
  photos,
  onChanger,
  onEnvoyer,
}: {
  photos: readonly PhotoEditee[];
  onChanger: (photos: readonly PhotoEditee[]) => void;
  onEnvoyer: (cle: string, fichier: File) => void;
}) {
  const champFichier = useRef<HTMLInputElement>(null);

  function deplacer(index: number, sens: -1 | 1) {
    const cible = index + sens;
    if (cible < 0 || cible >= photos.length) return;
    const copie = [...photos];
    const [partante] = copie.splice(index, 1);
    if (partante) copie.splice(cible, 0, partante);
    onChanger(copie);
  }

  function retirer(cle: string) {
    const partante = photos.find((photo) => photo.cle === cle);
    if (partante?.apercu.startsWith("blob:")) {
      URL.revokeObjectURL(partante.apercu);
    }
    onChanger(photos.filter((photo) => photo.cle !== cle));
  }

  function ajouter(fichiers: FileList | null) {
    if (!fichiers || fichiers.length === 0) return;
    const place = limites.photos - photos.length;
    if (place <= 0) return;

    const nouvelles = Array.from(fichiers)
      .slice(0, place)
      .map((fichier) => {
        compteur += 1;
        return {
          cle: `nouvelle-${compteur}`,
          statut: "attente" as const,
          apercu: URL.createObjectURL(fichier),
          fichierOrigine: fichier,
        };
      });

    onChanger([...photos, ...nouvelles]);
    // Une par une, comme sur l'écran de publication : cinq envois simultanés
    // se partagent une bande passante maigre et se bloquent tous au milieu.
    void nouvelles.reduce<Promise<void>>(
      (file, photo) =>
        file.then(() =>
          photo.fichierOrigine
            ? Promise.resolve(onEnvoyer(photo.cle, photo.fichierOrigine))
            : Promise.resolve(),
        ),
      Promise.resolve(),
    );

    if (champFichier.current) champFichier.current.value = "";
  }

  const libelle: Record<PhotoEditee["statut"], string | null> = {
    attente: espace.chantier.photos.compression,
    compression: espace.chantier.photos.compression,
    envoi: espace.chantier.photos.envoi,
    envoyee: null,
    echec: espace.chantier.photos.echec,
  };

  return (
    <section className="espace-bloc">
      <h2 className="etiquette">{espace.chantier.photos.titre}</h2>
      <p className="aide">{espace.chantier.photos.aide}</p>

      <ul className="espace-photos">
        {photos.map((photo, index) => (
          <li
            key={photo.cle}
            className={
              photo.statut === "echec"
                ? "espace-photo espace-photo--echec"
                : "espace-photo"
            }
          >
            <img src={photo.apercu} alt="" className="espace-photo__image" />

            {index === 0 && (
              <span className="espace-photo__couverture">
                {espace.chantier.photos.couverture}
              </span>
            )}

            {libelle[photo.statut] && (
              <span className="espace-photo__etat" aria-live="polite">
                {libelle[photo.statut]}
              </span>
            )}

            <div className="espace-photo__actions">
              <button
                type="button"
                className="lien-action"
                onClick={() => deplacer(index, -1)}
                disabled={index === 0}
              >
                {espace.chantier.photos.monter}
              </button>
              <button
                type="button"
                className="lien-action"
                onClick={() => deplacer(index, 1)}
                disabled={index === photos.length - 1}
              >
                {espace.chantier.photos.descendre}
              </button>
              <button
                type="button"
                className="lien-action"
                onClick={() => retirer(photo.cle)}
              >
                {espace.chantier.photos.retirer}
              </button>
            </div>
          </li>
        ))}
      </ul>

      <input
        ref={champFichier}
        id="ajout-photos"
        className="fichier-cache"
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => ajouter(e.target.files)}
      />
      <label
        htmlFor="ajout-photos"
        className="bouton bouton-secondaire bouton-fichier"
      >
        {espace.chantier.photos.ajouter}
      </label>
    </section>
  );
}

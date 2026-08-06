"use client";

import { useCallback, useState } from "react";

import { chemins } from "../../content/fr/chemins";
import { espace } from "../../content/fr/espace";
import { limites } from "../../content/fr/limites";
import { publier } from "../../content/fr/publier";
import { compresser } from "../../lib/compresser";
import { ErreurDebit, cheminsApi, televerserPhoto } from "../../lib/televerser";
import { GestionPhotos, type PhotoEditee } from "./GestionPhotos";

export type ChantierEditable = {
  readonly id: string;
  readonly titre: string;
  readonly commune: string;
  readonly description: string;
  readonly masque: boolean;
  readonly slug: string;
  readonly photos: readonly { readonly id: string; readonly apercu: string }[];
};

/**
 * L'écran de modification d'un chantier.
 *
 * Il reprend le trajet de photo de l'écran de publication, compression
 * comprise : quelqu'un qui ajoute une photo à un chantier existant le fait
 * depuis le même téléphone, sur le même réseau, avec les mêmes fichiers de
 * 4 Mo. Réécrire un envoi plus simple ici aurait produit un écran qui marche
 * au bureau et qui échoue sur un chantier.
 */
export function FormulaireEdition({ chantier }: { chantier: ChantierEditable }) {
  const [titre, setTitre] = useState(chantier.titre);
  const [commune, setCommune] = useState(chantier.commune);
  const [description, setDescription] = useState(chantier.description);
  const [masque, setMasque] = useState(chantier.masque);
  const [photos, setPhotos] = useState<readonly PhotoEditee[]>(
    chantier.photos.map((photo) => ({
      cle: `existante-${photo.id}`,
      statut: "envoyee" as const,
      apercu: photo.apercu,
      idServeur: photo.id,
    })),
  );
  const [enCours, setEnCours] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  const majPhoto = useCallback((cle: string, suite: Partial<PhotoEditee>) => {
    setPhotos((liste) =>
      liste.map((photo) => (photo.cle === cle ? { ...photo, ...suite } : photo)),
    );
  }, []);

  const traiter = useCallback(
    async (cle: string, fichier: File) => {
      try {
        majPhoto(cle, { statut: "compression" });
        const compressee = await compresser(fichier);
        majPhoto(cle, { statut: "envoi" });
        const envoyee = await televerserPhoto(compressee.fichier);
        majPhoto(cle, { statut: "envoyee", idServeur: envoyee.id });
      } catch (cause) {
        // La vignette de cet écran n'a qu'un état d'échec, sans message. Le
        // refus pour cause de débit remonte donc au bandeau du formulaire :
        // sans ça, l'écran inviterait à réessayer, ce qui est le geste qui
        // prolonge le refus.
        if (cause instanceof ErreurDebit) setErreur(publier.erreurs.tropDEnvois);
        majPhoto(cle, { statut: "echec" });
      }
    },
    [majPhoto],
  );

  const enregistrer = useCallback(
    async (evenement: React.FormEvent) => {
      evenement.preventDefault();
      setErreur(null);
      setMessage(null);

      if (!titre.trim()) return setErreur(espace.chantier.erreurTitre);
      if (!commune.trim()) return setErreur(espace.chantier.erreurCommune);
      if (!description.trim())
        return setErreur(espace.chantier.erreurDescription);

      const pretes = photos.filter((photo) => photo.idServeur);
      if (pretes.length === 0) return setErreur(espace.chantier.erreurPhotos);
      if (pretes.length > limites.photos)
        return setErreur(espace.chantier.erreurTropDePhotos);

      setEnCours(true);
      try {
        const reponse = await fetch(
          `${cheminsApi.chantiers}/${chantier.id}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            credentials: "same-origin",
            body: JSON.stringify({
              titre: titre.trim(),
              commune: commune.trim(),
              description: description.trim(),
              masque,
              // L'ordre du tableau **est** l'ordre d'affichage sur le site.
              // C'est ce qui rend le réordonnancement possible sans champ
              // supplémentaire ni numéro à maintenir.
              photos: pretes.map((photo) =>
                Number.isNaN(Number(photo.idServeur))
                  ? photo.idServeur
                  : Number(photo.idServeur),
              ),
            }),
          },
        );
        if (!reponse.ok) throw new Error(String(reponse.status));
        setMessage(espace.chantier.enregistre);
      } catch {
        setErreur(espace.chantier.erreur);
      } finally {
        setEnCours(false);
      }
    },
    [titre, commune, description, masque, photos, chantier.id],
  );

  const restants = limites.description - description.length;

  return (
    <form className="espace-formulaire" onSubmit={enregistrer} noValidate>
      <header className="espace-entete">
        <p className="espace-fil">
          <a href={chemins.espace}>{espace.chantier.retour}</a>
        </p>
        <h1 className="espace-titre">{espace.chantier.titre}</h1>
      </header>

      <label className="champ">
        <span className="etiquette">{espace.chantier.champTitre}</span>
        <input
          className="saisie"
          type="text"
          value={titre}
          onChange={(e) => setTitre(e.target.value)}
          maxLength={limites.titre}
          required
        />
      </label>

      <label className="champ">
        <span className="etiquette">{espace.chantier.champCommune}</span>
        <input
          className="saisie"
          type="text"
          value={commune}
          onChange={(e) => setCommune(e.target.value)}
          maxLength={limites.commune}
          required
        />
      </label>

      <label className="champ">
        <span className="etiquette">{espace.chantier.champDescription}</span>
        <textarea
          className="saisie saisie-longue"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={limites.description}
          rows={3}
          required
        />
        <span className="compteur" aria-live="polite">
          {espace.chantier.compteur(restants)}
        </span>
      </label>

      <GestionPhotos
        photos={photos}
        onChanger={setPhotos}
        onEnvoyer={traiter}
      />

      <fieldset className="espace-bloc">
        <legend className="etiquette">{espace.chantier.visibilite.titre}</legend>
        <p className="aide">
          {masque
            ? espace.chantier.visibilite.masque
            : espace.chantier.visibilite.enLigne}
        </p>
        <button
          type="button"
          className="bouton bouton-secondaire"
          onClick={() => setMasque((valeur) => !valeur)}
        >
          {masque
            ? espace.chantier.visibilite.afficher
            : espace.chantier.visibilite.masquer}
        </button>
      </fieldset>

      {erreur && (
        <p className="erreur" role="alert">
          {erreur}
        </p>
      )}
      {message && (
        <p className="note" role="status">
          {message}{" "}
          {!masque && chantier.slug && (
            <a href={`${chemins.realisations}/${chantier.slug}`}>
              {espace.chantiers.voir}
            </a>
          )}
        </p>
      )}

      <button
        className="bouton bouton-principal"
        type="submit"
        disabled={enCours}
      >
        {enCours ? espace.chantier.enregistrement : espace.chantier.enregistrer}
      </button>
    </form>
  );
}

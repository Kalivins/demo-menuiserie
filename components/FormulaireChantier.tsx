"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { chemins } from "../content/fr/chemins";
import { limites } from "../content/fr/limites";
import { publier, publierDemonstration } from "../content/fr/publier";
import { ecrireBrouillon, effacerBrouillon, lireBrouillon } from "../lib/brouillon";
import { compresser } from "../lib/compresser";
import {
  ErreurDebit,
  creerChantier,
  lienChantier,
  televerserPhoto,
} from "../lib/televerser";
import { poids } from "../lib/format";
import { ListePhotos, type PhotoEnCours } from "./ListePhotos";

/**
 * Le seul écran que le client utilise.
 *
 * Trois champs, une rangée de photos, un bouton. Aucun menu, aucune
 * navigation, aucun réglage. Tout ce qui aurait pu s'ajouter ici a été
 * repoussé vers le back-office complet, que le chef d'atelier n'ouvrira
 * jamais.
 */

let compteurLocal = 0;

export type PhotoDisponible = {
  readonly id: string;
  readonly url: string;
};

export function FormulaireChantier({
  prenom,
  estDemonstration = false,
  photosExistantes = [],
}: {
  prenom: string;
  estDemonstration?: boolean;
  photosExistantes?: readonly PhotoDisponible[];
}) {
  const [titre, setTitre] = useState("");
  const [commune, setCommune] = useState("");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<readonly PhotoEnCours[]>([]);

  /**
   * Choisir ou retirer une photo déjà en ligne, en démonstration.
   *
   * Elle entre dans l'état avec le statut « envoyée » et son identifiant
   * serveur, donc la publication la traite exactement comme une photo qui
   * viendrait d'être déposée. Rien d'autre du formulaire n'a besoin de savoir
   * d'où elle vient.
   */
  const basculerExistante = useCallback((photo: PhotoDisponible) => {
    setPhotos((actuelles) => {
      const dejaLa = actuelles.some((p) => p.idServeur === photo.id);
      if (dejaLa) return actuelles.filter((p) => p.idServeur !== photo.id);
      if (actuelles.length >= limites.photos) return actuelles;
      return [
        ...actuelles,
        {
          cle: `existante-${photo.id}`,
          statut: "envoyee" as const,
          apercu: photo.url,
          idServeur: photo.id,
        },
      ];
    });
  }, []);
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);
  const [publie, setPublie] = useState<string | null>(null);
  const [brouillonRepris, setBrouillonRepris] = useState(false);
  const [horsLigne, setHorsLigne] = useState(false);

  const champFichier = useRef<HTMLInputElement>(null);

  /**
   * Reprise du brouillon au montage. Les photos qui y figurent sont déjà en
   * ligne, donc elles reviennent à l'état « prête » sans rien réenvoyer.
   *
   * La règle `set-state-in-effect` est désactivée ici, et c'est le seul
   * endroit du dépôt où elle l'est. Elle a raison en général. Elle ne peut pas
   * s'appliquer à ce cas précis : `localStorage` n'existe pas pendant le rendu
   * serveur, donc le brouillon ne peut pas servir de valeur initiale sans
   * produire un rendu client différent du rendu serveur, c'est-à-dire une
   * erreur d'hydratation. La lecture après montage est la seule séquence
   * correcte, et elle ne coûte qu'un rendu supplémentaire, une fois.
   */
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const brouillon = lireBrouillon();
    if (!brouillon) return;
    setTitre(brouillon.titre);
    setCommune(brouillon.commune);
    setDescription(brouillon.description);
    setPhotos(
      brouillon.photos.map((photo) => ({
        cle: `reprise-${photo.id}`,
        statut: "envoyee" as const,
        apercu: photo.url,
        idServeur: photo.id,
      })),
    );
    setBrouillonRepris(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (publie) return;
    ecrireBrouillon({
      titre,
      commune,
      description,
      photos: photos
        .filter((photo) => photo.idServeur)
        .map((photo) => ({ id: photo.idServeur ?? "", url: photo.apercu })),
    });
  }, [titre, commune, description, photos, publie]);

  useEffect(() => {
    const majReseau = () => setHorsLigne(!navigator.onLine);
    majReseau();
    window.addEventListener("online", majReseau);
    window.addEventListener("offline", majReseau);
    return () => {
      window.removeEventListener("online", majReseau);
      window.removeEventListener("offline", majReseau);
    };
  }, []);

  const majPhoto = useCallback(
    (cle: string, suite: Partial<PhotoEnCours>) => {
      setPhotos((liste) =>
        liste.map((photo) => (photo.cle === cle ? { ...photo, ...suite } : photo)),
      );
    },
    [],
  );

  /**
   * Compresse puis envoie une photo, et laisse la vignette raconter où elle en
   * est. Un échec n'interrompt pas les suivantes : la photo passe en erreur
   * avec son bouton « Réessayer », les autres continuent.
   */
  const traiter = useCallback(
    async (cle: string, fichier: File) => {
      try {
        majPhoto(cle, { statut: "compression" });
        const compressee = await compresser(fichier);

        if (compressee.fichier.size > limites.poidsMaxOctets) {
          majPhoto(cle, {
            statut: "echec",
            erreur: publier.erreurs.fichierTropLourd,
          });
          return;
        }

        majPhoto(cle, {
          statut: "envoi",
          octetsAvant: compressee.octetsAvant,
          octetsApres: compressee.octetsApres,
          fichier: compressee.fichier,
        });

        const envoyee = await televerserPhoto(compressee.fichier);
        majPhoto(cle, { statut: "envoyee", idServeur: envoyee.id });
      } catch (cause) {
        if (cause instanceof ErreurDebit) {
          majPhoto(cle, { statut: "echec", erreur: publier.erreurs.tropDEnvois });
          return;
        }
        const illisible =
          cause instanceof Error && /createImageBitmap|decode|canvas/i.test(cause.message);
        majPhoto(cle, {
          statut: "echec",
          erreur: illisible
            ? publier.erreurs.fichierIllisible
            : publier.photo.echec,
        });
      }
    },
    [majPhoto],
  );

  const ajouterFichiers = useCallback(
    (fichiers: FileList | null) => {
      if (!fichiers || fichiers.length === 0) return;
      setErreur(null);

      const place = limites.photos - photos.length;
      if (place <= 0) {
        setErreur(publier.erreurs.tropDePhotos);
        return;
      }

      const retenus = Array.from(fichiers).slice(0, place);
      if (retenus.length < fichiers.length) {
        setErreur(publier.erreurs.tropDePhotos);
      }

      const nouvelles: PhotoEnCours[] = retenus.map((fichier) => {
        compteurLocal += 1;
        return {
          cle: `locale-${compteurLocal}`,
          statut: "attente",
          // L'aperçu vient du fichier d'origine et s'affiche immédiatement,
          // avant même la compression. Sur un téléphone lent, c'est la
          // différence entre « il se passe quelque chose » et « c'est figé ».
          apercu: URL.createObjectURL(fichier),
          fichierOrigine: fichier,
        };
      });

      setPhotos((liste) => [...liste, ...nouvelles]);
      // Une par une. En parallèle, cinq envois se partagent une bande passante
      // déjà maigre et aucun n'aboutit avant les autres, ce qui donne cinq
      // barres bloquées au milieu au lieu d'une photo prête toutes les quatre
      // secondes.
      void nouvelles.reduce<Promise<void>>(
        (file, photo) =>
          file.then(() =>
            photo.fichierOrigine
              ? traiter(photo.cle, photo.fichierOrigine)
              : Promise.resolve(),
          ),
        Promise.resolve(),
      );

      if (champFichier.current) champFichier.current.value = "";
    },
    [photos.length, traiter],
  );

  const reessayer = useCallback(
    (cle: string) => {
      const photo = photos.find((element) => element.cle === cle);
      if (!photo?.fichierOrigine) return;
      void traiter(cle, photo.fichierOrigine);
    },
    [photos, traiter],
  );

  const retirer = useCallback((cle: string) => {
    setPhotos((liste) => {
      const partante = liste.find((photo) => photo.cle === cle);
      if (partante?.apercu.startsWith("blob:")) {
        URL.revokeObjectURL(partante.apercu);
      }
      return liste.filter((photo) => photo.cle !== cle);
    });
  }, []);

  const envoyer = useCallback(
    async (evenement: React.FormEvent) => {
      evenement.preventDefault();
      setErreur(null);

      if (!titre.trim()) return setErreur(publier.erreurs.titreManquant);
      if (!commune.trim()) return setErreur(publier.erreurs.communeManquante);
      if (!description.trim())
        return setErreur(publier.erreurs.descriptionManquante);

      const pretes = photos.filter((photo) => photo.idServeur);
      if (pretes.length === 0) return setErreur(publier.erreurs.photosManquantes);
      if (photos.some((photo) => photo.statut === "compression" || photo.statut === "envoi")) {
        return setErreur(publier.etats.enAttentePhotos);
      }

      setEnCours(true);
      try {
        const cree = await creerChantier({
          titre: titre.trim(),
          commune: commune.trim(),
          description: description.trim(),
          photos: pretes.map((photo) => photo.idServeur ?? ""),
        });
        effacerBrouillon();
        setPublie(cree.slug);
      } catch {
        setErreur(publier.erreurs.publicationEchouee);
      } finally {
        setEnCours(false);
      }
    },
    [titre, commune, description, photos],
  );

  if (publie) {
    return (
      <section className="espace" aria-live="polite">
        <h1 className="titre-ecran">{publier.etats.succes}</h1>
        <p className="texte">{publier.etats.succesDetail}</p>
        <div className="pile">
          <a className="bouton" href={lienChantier(publie)}>
            {publier.boutons.voirLeSite}
          </a>
          <button
            type="button"
            className="bouton bouton-secondaire"
            onClick={() => {
              setPublie(null);
              setTitre("");
              setCommune("");
              setDescription("");
              setPhotos([]);
            }}
          >
            {publier.titre}
          </button>
        </div>
      </section>
    );
  }

  const restants = limites.description - description.length;

  return (
    <form className="espace" onSubmit={envoyer} noValidate>
      <header className="entete-publier">
        <h1 className="titre-ecran">{publier.titre}</h1>
        <p className="salutation">{prenom}</p>
      </header>

      {brouillonRepris && (
        <p className="note" role="status">
          {publier.etats.brouillonRepris}
        </p>
      )}
      {horsLigne && (
        <p className="note note-alerte" role="status">
          {publier.etats.horsLigne}
        </p>
      )}

      <label className="champ">
        <span className="etiquette">{publier.champs.titre}</span>
        <input
          className="saisie"
          type="text"
          value={titre}
          onChange={(evenement) => setTitre(evenement.target.value)}
          maxLength={limites.titre}
          placeholder={publier.champs.titrePlaceholder}
          autoComplete="off"
          enterKeyHint="next"
          required
        />
      </label>

      <label className="champ">
        <span className="etiquette">{publier.champs.commune}</span>
        <input
          className="saisie"
          type="text"
          value={commune}
          onChange={(evenement) => setCommune(evenement.target.value)}
          maxLength={limites.commune}
          placeholder={publier.champs.communePlaceholder}
          autoComplete="address-level2"
          enterKeyHint="next"
          required
        />
      </label>

      <label className="champ">
        <span className="etiquette">{publier.champs.description}</span>
        <textarea
          className="saisie saisie-longue"
          value={description}
          onChange={(evenement) => setDescription(evenement.target.value)}
          maxLength={limites.description}
          rows={3}
          placeholder={publier.champs.descriptionPlaceholder}
          required
        />
        <span className="compteur" aria-live="polite">
          {publier.compteur(restants)}
        </span>
      </label>

      <ListePhotos
        photos={photos}
        onRetirer={retirer}
        onReessayer={reessayer}
        formaterPoids={poids}
      />

      {estDemonstration ? (
        <>
          {/* Le bouton reste, désactivé. Le retirer laisserait croire que le
              produit ne sait pas envoyer de photo, alors que c'est justement
              ce qu'un client achète : la vraie porte est fermée côté serveur,
              par l'accès de la collection, et pas par ce bouton. */}
          <button
            type="button"
            className="bouton bouton-secondaire bouton-fichier"
            disabled
          >
            {publier.boutons.choisirPhotos}
          </button>
          <p className="aide">{publierDemonstration.envoiDesactive}</p>

          <div className="choix-existantes">
            <p className="etiquette">{publierDemonstration.choisirExistante}</p>
            <div className="grille-existantes">
              {photosExistantes.map((photo, rang) => {
                const choisie = photos.some((p) => p.idServeur === photo.id);
                return (
                  <button
                    key={photo.id}
                    type="button"
                    className={
                      choisie ? "vignette-choix vignette-choisie" : "vignette-choix"
                    }
                    // La collection ne porte pas de texte alternatif, donc le
                    // nom accessible du bouton se construit ici. Sans lui, un
                    // lecteur d ecran annoncerait douze boutons identiques.
                    aria-label={publierDemonstration.photoRang(rang + 1)}
                    aria-pressed={choisie}
                    onClick={() => basculerExistante(photo)}
                  >
                    {/* `img` et non `next/image` : ces fichiers sont déjà servis
                        dans leurs tailles dérivées par Payload, et l'écran est
                        pensé pour une 4G de chantier. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photo.url} alt="" loading="lazy" />
                  </button>
                );
              })}
            </div>
          </div>
        </>
      ) : (
        <>
          <input
            ref={champFichier}
            id="choix-photos"
            className="fichier-cache"
            type="file"
            // `image/*` seulement : sur iOS, le sélecteur propose alors
            // l'appareil photo en premier, et le système convertit le HEIC en
            // JPEG avant de le remettre à la page.
            accept="image/*"
            multiple
            onChange={(evenement) => ajouterFichiers(evenement.target.files)}
          />
          <label
            htmlFor="choix-photos"
            className="bouton bouton-secondaire bouton-fichier"
          >
            {photos.length === 0
              ? publier.boutons.choisirPhotos
              : publier.boutons.ajouterPhotos}
          </label>
          <p className="aide">{publier.champs.photosAide}</p>
        </>
      )}

      {erreur && (
        <p className="erreur" role="alert">
          {erreur}
        </p>
      )}

      <button className="bouton bouton-principal" type="submit" disabled={enCours}>
        {enCours ? publier.etats.enAttentePhotos : publier.boutons.publier}
      </button>

      {/**
       * Les trois sorties de cet écran, et il n'y en aura pas de quatrième.
       *
       * Elles menaient à l'espace client, qui doublait le back-office et a été
       * supprimé. Elles mènent donc à `/admin`, y compris la déconnexion : sans
       * elle, quelqu'un qui prête son téléphone n'aurait aucun moyen de fermer
       * sa session depuis le seul écran qu'il connaît.
       */}
      <footer className="pied-publier">
        <a href={chemins.accueil}>{publier.boutons.voirLeSite}</a>
        <a href={chemins.backOfficeChantiers}>{publier.boutons.mesChantiers}</a>
        <a href={chemins.backOfficeSortie}>{publier.boutons.seDeconnecter}</a>
      </footer>
    </form>
  );
}

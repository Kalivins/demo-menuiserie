"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { champs } from "../../content/fr/admin";
import { cheminsApi } from "../../lib/televerser";

/**
 * Les deux collections qu'on peut supprimer depuis une liste.
 *
 * Le composant choisit ses mots ici plutôt que de les recevoir en propriétés :
 * les textes de confirmation sont des fonctions, et une fonction ne traverse
 * pas la frontière entre un composant serveur et un composant client. Passer
 * les phrases déjà calculées marcherait, au prix de deux endroits à corriger
 * le jour où l'une change.
 */
const COLLECTIONS = {
  chantiers: { mots: champs.chantiers.actions, api: cheminsApi.chantiers },
  photos: { mots: champs.photos.actions, api: cheminsApi.photos },
} as const;

/**
 * La suppression depuis la liste, avec sa fenêtre de confirmation.
 *
 * Un `<dialog>` natif plutôt que la fenêtre modale de Payload : celle-ci
 * demande de brancher ses fournisseurs de contexte, et son API changerait sous
 * nos pieds à la première montée de version mineure. L'élément natif est
 * piloté par le navigateur, ferme à la touche d'échappement, piège le focus et
 * pose son propre fond, sans une ligne pour ça.
 *
 * La fenêtre dit **ce que la suppression emporte** et ce qu'elle laisse, puis
 * rappelle le geste réversible quand il en existe un. Un client qui voulait
 * juste retirer un chantier du site à la demande d'un particulier ne doit pas
 * découvrir la différence après coup.
 */
export function BoutonSupprimer({
  id,
  titre,
  collection,
}: {
  id: string | number;
  titre: string;
  collection: keyof typeof COLLECTIONS;
}) {
  const { mots, api } = COLLECTIONS[collection];
  const fenetre = useRef<HTMLDialogElement>(null);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const router = useRouter();

  // Rendue dans une cellule de tableau ou dans une carte, la fenêtre hérite de
  // la mise en page de son parent et se retrouve rognée. Déplacée à la racine
  // du document, elle s'affiche par-dessus tout, ce qui est le seul endroit
  // correct pour une fenêtre modale.
  useEffect(() => {
    const element = fenetre.current;
    if (!element || element.parentElement === document.body) return;
    document.body.appendChild(element);
  }, []);

  async function supprimer() {
    setErreur(null);
    setEnCours(true);
    try {
      const reponse = await fetch(`${api}/${id}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
      if (!reponse.ok) throw new Error(String(reponse.status));
      fenetre.current?.close();
      // `refresh` plutôt qu'un rechargement complet : la liste se recompose
      // côté serveur sans retélécharger les deux mégaoctets du back-office.
      router.refresh();
    } catch {
      setErreur(mots.echec);
    } finally {
      setEnCours(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className="action-ligne__bouton action-ligne__bouton--danger"
        onClick={() => fenetre.current?.showModal()}
      >
        {mots.supprimer}
      </button>

      <dialog ref={fenetre} className="fenetre-confirmation">
        <h2 className="fenetre-confirmation__titre">{mots.confirmerTitre}</h2>
        <p className="fenetre-confirmation__texte">{mots.confirmerTexte(titre)}</p>
        <p className="fenetre-confirmation__rappel">{mots.confirmerRappel}</p>

        {erreur && (
          <p className="fenetre-confirmation__erreur" role="alert">
            {erreur}
          </p>
        )}

        <div className="fenetre-confirmation__actions">
          <button
            type="button"
            className="action-ligne__bouton"
            onClick={() => fenetre.current?.close()}
          >
            {mots.annuler}
          </button>
          <button
            type="button"
            className="action-ligne__bouton action-ligne__bouton--danger"
            onClick={supprimer}
            disabled={enCours}
          >
            {enCours ? mots.enCours : mots.confirmer}
          </button>
        </div>
      </dialog>
    </>
  );
}

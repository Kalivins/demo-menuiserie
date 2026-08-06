"use client";

import { useState } from "react";

import { chemins } from "../content/fr/chemins";
import { debit, recuperation } from "../content/fr/publier";
import { cheminsApi } from "../lib/televerser";

/**
 * La demande de réinitialisation.
 *
 * Le message affiché est le même que le compte existe ou non. Deux réponses
 * différentes diraient à un inconnu quelles adresses ont un compte ici, ce qui
 * est une fuite gratuite : Payload répond déjà de façon identique dans les
 * deux cas, et cet écran ne défait pas ce qu'il protège.
 */
export function FormulaireOubli() {
  const [courriel, setCourriel] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [envoye, setEnvoye] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  async function envoyer(evenement: React.FormEvent) {
    evenement.preventDefault();
    setErreur(null);
    setEnCours(true);

    try {
      const reponse = await fetch(cheminsApi.oubli, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: courriel.trim() }),
      });
      // Trois demandes par heure suffisent à qui a vraiment oublié. Au-delà,
      // l'écran le dit, parce que le message de succès affiché à tort ferait
      // attendre un lien qui n'est jamais parti.
      if (reponse.status === 429) {
        setErreur(debit.message);
        return;
      }
      if (!reponse.ok) throw new Error(String(reponse.status));
      setEnvoye(true);
    } catch {
      setErreur(recuperation.demande.erreur);
    } finally {
      setEnCours(false);
    }
  }

  if (envoye) {
    return (
      <section className="espace" aria-live="polite">
        <h1 className="titre-ecran">{recuperation.demande.titre}</h1>
        <p className="texte">{recuperation.demande.envoye}</p>
        <p>
          <a href={chemins.connexion}>{recuperation.demande.retour}</a>
        </p>
      </section>
    );
  }

  return (
    <form className="espace" onSubmit={envoyer} noValidate>
      <h1 className="titre-ecran">{recuperation.demande.titre}</h1>
      <p className="aide">{recuperation.demande.intro}</p>

      <label className="champ">
        <span className="etiquette">{recuperation.demande.courriel}</span>
        <input
          className="saisie"
          type="email"
          value={courriel}
          onChange={(evenement) => setCourriel(evenement.target.value)}
          autoComplete="username"
          inputMode="email"
          enterKeyHint="go"
          required
        />
      </label>

      {erreur && (
        <p className="erreur" role="alert">
          {erreur}
        </p>
      )}

      <button className="bouton bouton-principal" type="submit" disabled={enCours}>
        {enCours ? recuperation.demande.enCours : recuperation.demande.bouton}
      </button>

      <p className="pied-publier">
        <a href={chemins.connexion}>{recuperation.demande.retour}</a>
      </p>
    </form>
  );
}

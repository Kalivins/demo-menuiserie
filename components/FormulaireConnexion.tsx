"use client";

import { useState } from "react";

import { chemins } from "../content/fr/chemins";
import { connexion, debit } from "../content/fr/publier";
import { cheminsApi } from "../lib/televerser";

/**
 * L'écran de connexion.
 *
 * Deux champs et un bouton. Il appelle l'API de Payload, qui pose le cookie de
 * session, puis renvoie vers l'écran de publication par une navigation
 * complète : un `router.push` garderait en mémoire le rendu serveur obtenu
 * sans session, et l'écran suivant redirigerait vers la connexion qu'on vient
 * de passer.
 */
export function FormulaireConnexion() {
  const [courriel, setCourriel] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);

  async function envoyer(evenement: React.FormEvent) {
    evenement.preventDefault();
    setErreur(null);
    setEnCours(true);

    try {
      const reponse = await fetch(cheminsApi.connexion, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email: courriel.trim(), password: motDePasse }),
      });

      if (!reponse.ok) {
        // Sans cette distinction, un refus de débit s'afficherait « Adresse ou
        // mot de passe incorrect », et le client changerait un mot de passe
        // qui était le bon.
        setErreur(reponse.status === 429 ? debit.message : connexion.erreur);
        setEnCours(false);
        return;
      }

      window.location.assign(chemins.publier);
    } catch {
      setErreur(connexion.erreurReseau);
      setEnCours(false);
    }
  }

  return (
    <form className="espace" onSubmit={envoyer} noValidate>
      <h1 className="titre-ecran">{connexion.titre}</h1>
      <p className="aide">{connexion.intro}</p>

      <label className="champ">
        <span className="etiquette">{connexion.courriel}</span>
        <input
          className="saisie"
          type="email"
          value={courriel}
          onChange={(evenement) => setCourriel(evenement.target.value)}
          autoComplete="username"
          inputMode="email"
          enterKeyHint="next"
          required
        />
      </label>

      <label className="champ">
        <span className="etiquette">{connexion.motDePasse}</span>
        <input
          className="saisie"
          type="password"
          value={motDePasse}
          onChange={(evenement) => setMotDePasse(evenement.target.value)}
          // `current-password` : le gestionnaire de mots de passe du téléphone
          // propose alors le remplissage, ce qui est la seule façon réaliste
          // qu'un mot de passe correct soit saisi sur un chantier.
          autoComplete="current-password"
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
        {enCours ? connexion.enCours : connexion.bouton}
      </button>

      <p className="aide">{connexion.resterConnecte}</p>

      <p className="pied-publier">
        <a href={chemins.motDePasseOublie}>{connexion.oublie}</a>
      </p>
    </form>
  );
}

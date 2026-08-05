"use client";

import { useState } from "react";

import { espace } from "../../content/fr/espace";
import { cheminsApi } from "../../lib/televerser";

/**
 * Le changement de mot de passe.
 *
 * Payload accepte de modifier le mot de passe d'un utilisateur connecté sans
 * redemander l'ancien. Ce formulaire le redemande quand même, et le vérifie en
 * tentant une connexion avec avant de changer quoi que ce soit.
 *
 * La raison est le scénario réel de cette offre : la session dure trente
 * jours, et un téléphone posé sur un établi est déverrouillé plus souvent
 * qu'on ne l'admet. Sans cette vérification, quiconque attrape le téléphone
 * pendant la pause peut changer le mot de passe et fermer la porte derrière
 * lui. Avec elle, il lui faut connaître l'ancien.
 */
export function FormulaireMotDePasse({
  id,
  courriel,
}: {
  id: string;
  courriel: string;
}) {
  const [actuel, setActuel] = useState("");
  const [nouveau, setNouveau] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  async function envoyer(evenement: React.FormEvent) {
    evenement.preventDefault();
    setErreur(null);
    setMessage(null);

    if (nouveau.length < espace.compte.longueurMinimale) {
      return setErreur(espace.compte.erreurCourt);
    }
    if (nouveau !== confirmation) {
      return setErreur(espace.compte.erreurDifferents);
    }

    setEnCours(true);
    try {
      const verification = await fetch(cheminsApi.connexion, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email: courriel, password: actuel }),
      });
      if (!verification.ok) {
        setErreur(espace.compte.erreurActuel);
        setEnCours(false);
        return;
      }

      const reponse = await fetch(`${cheminsApi.comptes}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ password: nouveau }),
      });
      if (!reponse.ok) throw new Error(String(reponse.status));

      setMessage(espace.compte.enregistre);
      setActuel("");
      setNouveau("");
      setConfirmation("");
    } catch {
      setErreur(espace.compte.erreur);
    } finally {
      setEnCours(false);
    }
  }

  return (
    <form className="espace-formulaire" onSubmit={envoyer} noValidate>
      <header className="espace-entete">
        <h1 className="espace-titre">{espace.compte.titre}</h1>
        <p className="espace-intro">{espace.compte.intro}</p>
      </header>

      {/* Champ caché mais présent : sans lui, le gestionnaire de mots de passe
          du téléphone ne sait pas quel compte est concerné et ne propose pas
          d'enregistrer le nouveau. */}
      <input
        type="text"
        name="username"
        autoComplete="username"
        value={courriel}
        readOnly
        hidden
      />

      <label className="champ">
        <span className="etiquette">{espace.compte.actuel}</span>
        <input
          className="saisie"
          type="password"
          value={actuel}
          onChange={(e) => setActuel(e.target.value)}
          autoComplete="current-password"
          required
        />
      </label>

      <label className="champ">
        <span className="etiquette">{espace.compte.nouveau}</span>
        <input
          className="saisie"
          type="password"
          value={nouveau}
          onChange={(e) => setNouveau(e.target.value)}
          autoComplete="new-password"
          minLength={espace.compte.longueurMinimale}
          required
        />
      </label>

      <label className="champ">
        <span className="etiquette">{espace.compte.confirmation}</span>
        <input
          className="saisie"
          type="password"
          value={confirmation}
          onChange={(e) => setConfirmation(e.target.value)}
          autoComplete="new-password"
          required
        />
      </label>

      {erreur && (
        <p className="erreur" role="alert">
          {erreur}
        </p>
      )}
      {message && (
        <p className="note" role="status">
          {message}
        </p>
      )}

      <button className="bouton bouton-principal" type="submit" disabled={enCours}>
        {enCours ? espace.compte.enregistrement : espace.compte.enregistrer}
      </button>
    </form>
  );
}

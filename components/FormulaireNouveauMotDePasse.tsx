"use client";

import { useState } from "react";

import { chemins } from "../content/fr/chemins";
import { debit, recuperation } from "../content/fr/publier";
import { cheminsApi } from "../lib/televerser";

/**
 * Le nouveau mot de passe, choisi depuis le lien reçu par courriel.
 *
 * Payload ouvre la session au moment de la réinitialisation, ce qui évite au
 * client de retaper immédiatement ce qu'il vient de choisir. On l'envoie donc
 * directement sur l'écran de publication : quelqu'un qui a fait cette
 * démarche voulait publier, pas se connecter.
 */
export function FormulaireNouveauMotDePasse({ jeton }: { jeton: string }) {
  const [motDePasse, setMotDePasse] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  async function envoyer(evenement: React.FormEvent) {
    evenement.preventDefault();
    setErreur(null);

    if (motDePasse.length < recuperation.nouveau.longueurMinimale) {
      return setErreur(recuperation.nouveau.erreurCourt);
    }
    if (motDePasse !== confirmation) {
      return setErreur(recuperation.nouveau.erreurDifferents);
    }

    setEnCours(true);
    try {
      const reponse = await fetch(cheminsApi.reinitialisation, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ token: jeton, password: motDePasse }),
      });

      if (!reponse.ok) {
        // Un jeton périmé ou déjà consommé est le cas de loin le plus
        // fréquent, et le message doit dire quoi faire plutôt que ce qui
        // s'est passé.
        setErreur(
          reponse.status === 429 ? debit.message : recuperation.nouveau.erreurJeton,
        );
        setEnCours(false);
        return;
      }

      // Navigation complète : la session vient d'être ouverte, et le rendu
      // serveur des écrans de l'atelier doit être refait avec elle.
      window.location.assign(chemins.publier);
    } catch {
      setErreur(recuperation.nouveau.erreur);
      setEnCours(false);
    }
  }

  if (!jeton) {
    return (
      <section className="espace">
        <h1 className="titre-ecran">{recuperation.nouveau.titre}</h1>
        <p className="erreur" role="alert">
          {recuperation.nouveau.erreurJeton}
        </p>
        <a href={chemins.motDePasseOublie} className="bouton bouton-principal">
          {recuperation.nouveau.demanderUnAutre}
        </a>
      </section>
    );
  }

  return (
    <form className="espace" onSubmit={envoyer} noValidate>
      <h1 className="titre-ecran">{recuperation.nouveau.titre}</h1>
      <p className="aide">{recuperation.nouveau.intro}</p>

      <label className="champ">
        <span className="etiquette">{recuperation.nouveau.motDePasse}</span>
        <input
          className="saisie"
          type="password"
          value={motDePasse}
          onChange={(evenement) => setMotDePasse(evenement.target.value)}
          autoComplete="new-password"
          minLength={recuperation.nouveau.longueurMinimale}
          required
        />
      </label>

      <label className="champ">
        <span className="etiquette">{recuperation.nouveau.confirmation}</span>
        <input
          className="saisie"
          type="password"
          value={confirmation}
          onChange={(evenement) => setConfirmation(evenement.target.value)}
          autoComplete="new-password"
          required
        />
      </label>

      {erreur && (
        <p className="erreur" role="alert">
          {erreur}
        </p>
      )}

      <button className="bouton bouton-principal" type="submit" disabled={enCours}>
        {enCours ? recuperation.nouveau.enCours : recuperation.nouveau.bouton}
      </button>
    </form>
  );
}

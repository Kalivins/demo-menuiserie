"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { champs } from "../../content/fr/admin";
import { cheminsApi } from "../../lib/televerser";

const mots = champs.utilisateurs.compte;
const LONGUEUR_MINIMALE = 8;

/**
 * Le formulaire de l'écran de compte.
 *
 * Deux blocs séparés, et c'est délibéré : le prénom s'enregistre seul, sans
 * traverser la question du mot de passe. Un formulaire unique obligerait à
 * ressaisir le mot de passe actuel pour corriger une faute dans son prénom.
 */
export function FormulaireCompte({
  id,
  prenom: prenomInitial,
}: {
  id: string;
  prenom: string;
}) {
  const router = useRouter();

  const [prenom, setPrenom] = useState(prenomInitial);
  const [etatPrenom, setEtatPrenom] = useState<"repos" | "envoi" | "fait" | "echec">(
    "repos",
  );

  const [actuel, setActuel] = useState("");
  const [nouveau, setNouveau] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [etatMotDePasse, setEtatMotDePasse] = useState<"repos" | "envoi" | "fait">(
    "repos",
  );
  const [erreur, setErreur] = useState<string | null>(null);

  async function enregistrerPrenom(evenement: React.FormEvent) {
    evenement.preventDefault();
    setEtatPrenom("envoi");
    try {
      const reponse = await fetch(`${cheminsApi.comptes}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ prenom: prenom.trim() }),
      });
      if (!reponse.ok) throw new Error(String(reponse.status));
      setEtatPrenom("fait");
      // L'écran de publication accueille par ce prénom, et il est rendu sur le
      // serveur : sans ce rafraîchissement, il garderait l'ancien.
      router.refresh();
    } catch {
      setEtatPrenom("echec");
    }
  }

  async function changerMotDePasse(evenement: React.FormEvent) {
    evenement.preventDefault();
    setErreur(null);

    if (nouveau.length < LONGUEUR_MINIMALE) return setErreur(mots.erreurCourt);
    if (nouveau !== confirmation) return setErreur(mots.erreurDifferents);

    setEtatMotDePasse("envoi");
    try {
      const reponse = await fetch(`${cheminsApi.comptes}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        // `motDePasseActuel` n'est pas un champ de la collection : il ne va
        // nulle part en base. Le crochet `beforeChange` le lit dans le corps de
        // la requête, le vérifie, et le laisse là.
        body: JSON.stringify({ password: nouveau, motDePasseActuel: actuel }),
      });

      if (!reponse.ok) {
        const corps = (await reponse.json().catch(() => null)) as {
          errors?: { message?: string }[];
        } | null;
        // Le message vient du serveur, qui est le seul à savoir lequel des deux
        // refus s'applique. Le repli couvre le cas où la réponse n'est pas
        // celle attendue.
        setErreur(corps?.errors?.[0]?.message ?? mots.erreurActuel);
        setEtatMotDePasse("repos");
        return;
      }

      setActuel("");
      setNouveau("");
      setConfirmation("");
      setEtatMotDePasse("fait");
    } catch {
      setErreur(mots.echec);
      setEtatMotDePasse("repos");
    }
  }

  return (
    <>
      <form className="compte__bloc" onSubmit={enregistrerPrenom}>
        <h2 className="compte__titre">{champs.utilisateurs.prenom}</h2>

        <label className="compte__champ">
          <span className="compte__etiquette">{champs.utilisateurs.prenom}</span>
          <input
            className="compte__saisie"
            type="text"
            value={prenom}
            onChange={(evenement) => setPrenom(evenement.target.value)}
            autoComplete="given-name"
            required
          />
        </label>
        <p className="compte__aide">{mots.prenomAide}</p>

        <div className="action-ligne">
          <button
            type="submit"
            className="action-ligne__bouton action-ligne__bouton--principal"
            disabled={etatPrenom === "envoi" || prenom.trim().length === 0}
          >
            {mots.enregistrer}
          </button>
          {etatPrenom === "fait" && (
            <span className="compte__succes" role="status">
              {mots.enregistre}
            </span>
          )}
          {etatPrenom === "echec" && (
            <span className="compte__erreur" role="alert">
              {mots.echec}
            </span>
          )}
        </div>
      </form>

      <form className="compte__bloc" onSubmit={changerMotDePasse}>
        <h2 className="compte__titre">{mots.motDePasse}</h2>

        <label className="compte__champ">
          <span className="compte__etiquette">{mots.actuel}</span>
          <input
            className="compte__saisie"
            type="password"
            value={actuel}
            onChange={(evenement) => setActuel(evenement.target.value)}
            autoComplete="current-password"
            required
          />
        </label>
        <p className="compte__aide">{mots.actuelAide}</p>

        <label className="compte__champ">
          <span className="compte__etiquette">{mots.nouveau}</span>
          <input
            className="compte__saisie"
            type="password"
            value={nouveau}
            onChange={(evenement) => setNouveau(evenement.target.value)}
            autoComplete="new-password"
            minLength={LONGUEUR_MINIMALE}
            required
          />
        </label>

        <label className="compte__champ">
          <span className="compte__etiquette">{mots.confirmation}</span>
          <input
            className="compte__saisie"
            type="password"
            value={confirmation}
            onChange={(evenement) => setConfirmation(evenement.target.value)}
            autoComplete="new-password"
            required
          />
        </label>

        {erreur && (
          <p className="compte__erreur" role="alert">
            {erreur}
          </p>
        )}

        <div className="action-ligne">
          <button
            type="submit"
            className="action-ligne__bouton action-ligne__bouton--principal"
            disabled={etatMotDePasse === "envoi"}
          >
            {mots.changer}
          </button>
          {etatMotDePasse === "fait" && (
            <span className="compte__succes" role="status">
              {mots.change}
            </span>
          )}
        </div>
      </form>
    </>
  );
}

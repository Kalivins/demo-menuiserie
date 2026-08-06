"use client";

import { useState } from "react";

import { espace } from "../../content/fr/espace";

type Metier = { titre: string; texte: string };

export type JeuDeTextes = {
  telephone: string;
  courriel: string;
  adresse: string;
  horaires: string;
  accueilTitre: string;
  accueilIntro: string;
  savoirFaireIntro: string;
  atelierIntro: string;
  contactIntro: string;
  metiers: Metier[];
  atelierParagraphes: string[];
};

type CleSimple = Exclude<keyof JeuDeTextes, "metiers" | "atelierParagraphes">;

/**
 * Un champ, défini **hors** du composant parent.
 *
 * Il y vivait au début, ce qui paraissait pratique : il lisait `valeurs` et
 * `origines` par fermeture, sans propriétés à passer. C'est un piège que le
 * lint a rattrapé et qu'un essai à la main aurait mis longtemps à révéler. Un
 * composant créé pendant le rendu est une **nouvelle fonction à chaque
 * frappe** : React ne peut pas le reconnaître d'un rendu à l'autre, donc il
 * démonte l'ancien et en monte un neuf. Concrètement, le champ perd le focus
 * au premier caractère tapé. Sur un formulaire de quinze champs de texte,
 * c'est inutilisable.
 */
function Champ({
  cle,
  libelle,
  valeur,
  origine,
  long = false,
  onChanger,
}: {
  cle: CleSimple;
  libelle: string;
  valeur: string;
  origine: string;
  long?: boolean;
  onChanger: (cle: CleSimple, valeur: string) => void;
}) {
  return (
    <label className="champ">
      <span className="etiquette">{libelle}</span>
      {long ? (
        <textarea
          className="saisie saisie-longue"
          value={valeur}
          rows={3}
          onChange={(e) => onChanger(cle, e.target.value)}
          placeholder={origine}
        />
      ) : (
        <input
          className="saisie"
          type="text"
          value={valeur}
          onChange={(e) => onChanger(cle, e.target.value)}
          placeholder={origine}
        />
      )}
      {valeur.trim().length === 0 && (
        <span className="espace-origine">
          {espace.textes.origine} {origine}
        </span>
      )}
    </label>
  );
}

/**
 * L'écran des textes du site.
 *
 * La pièce qui porte tout ici n'est pas le formulaire, c'est **le texte
 * d'origine affiché sous chaque champ vide**. La mécanique « vide égale valeur
 * par défaut » est excellente à l'usage et parfaitement invisible : sans cet
 * affichage, un champ vide se lit comme un texte manquant, et le client
 * recopie à la main ce que le site dit déjà.
 */
export function FormulaireTextes({
  saisis,
  origines,
}: {
  saisis: JeuDeTextes;
  origines: JeuDeTextes;
}) {
  const [valeurs, setValeurs] = useState<JeuDeTextes>(saisis);
  const [enCours, setEnCours] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  function changer<K extends keyof JeuDeTextes>(cle: K, valeur: JeuDeTextes[K]) {
    setValeurs((actuelles) => ({ ...actuelles, [cle]: valeur }));
  }

  async function enregistrer(evenement: React.FormEvent) {
    evenement.preventDefault();
    setErreur(null);
    setMessage(null);
    setEnCours(true);

    try {
      const reponse = await fetch("/api/globals/textes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          ...valeurs,
          // Les tableaux repartent sous la forme attendue par Payload, et les
          // lignes vides sont retirées : une ligne vide en base afficherait un
          // paragraphe blanc sur le site, alors que l'absence de ligne rend la
          // valeur d'origine.
          /**
           * Les lignes partent **toutes**, vides comprises, et dans l'ordre.
           *
           * Filtrer les vides décalerait les suivantes : vider le deuxième
           * métier ferait remonter le troisième à sa place, et la valeur
           * d'origine rétablie serait celle du mauvais rang. La position porte
           * le sens ici, donc elle se conserve.
           *
           * Quand tout est vide, on envoie un tableau vide : rien n'est écrit
           * en base et le site reprend entièrement ses textes de livraison.
           */
          metiers: metiers.some((m) => m.titre.trim() || m.texte.trim())
            ? metiers.map((m) => ({ titre: m.titre, texte: m.texte }))
            : [],
          atelierParagraphes: paragraphes.some((texte) => texte.trim())
            ? paragraphes.map((texte) => ({ texte }))
            : [],
        }),
      });
      if (!reponse.ok) throw new Error(String(reponse.status));
      setMessage(espace.textes.enregistre);
    } catch {
      setErreur(espace.textes.erreur);
    } finally {
      setEnCours(false);
    }
  }

  /**
   * Les tableaux se comportent comme les champs simples : vides.
   *
   * La première version les pré-remplissait avec les valeurs d'origine, ce qui
   * produisait deux règles dans le même écran. Un champ simple vide voulait
   * dire « reprendre le texte de livraison » ; une ligne de tableau pleine
   * voulait dire la même chose, sauf qu'enregistrer recopiait alors les
   * valeurs par défaut en base. Le client ne pouvait plus distinguer ce qu'il
   * avait écrit de ce qu'il avait hérité.
   *
   * Le nombre de lignes vient des valeurs d'origine, jamais de la saisie : la
   * grille du site attend quatre métiers, et une cinquième ligne n'aurait nulle
   * part où s'afficher.
   */
  const metiers = origines.metiers.map(
    (_, rang) => valeurs.metiers[rang] ?? { titre: "", texte: "" },
  );
  const paragraphes = origines.atelierParagraphes.map(
    (_, rang) => valeurs.atelierParagraphes[rang] ?? "",
  );

  return (
    <form className="espace-formulaire" onSubmit={enregistrer} noValidate>
      <header className="espace-entete">
        <h1 className="espace-titre">{espace.textes.titre}</h1>
        <p className="espace-intro">{espace.textes.intro}</p>
      </header>

      <section className="espace-bloc">
        <h2 className="espace-bloc__titre">
          {espace.textes.sections.coordonnees.titre}
        </h2>
        <p className="aide">{espace.textes.sections.coordonnees.aide}</p>
        <Champ
          cle="telephone"
          libelle={espace.textes.champs.telephone}
          valeur={valeurs.telephone}
          origine={origines.telephone}
          onChanger={changer}
        />
        <Champ
          cle="courriel"
          libelle={espace.textes.champs.courriel}
          valeur={valeurs.courriel}
          origine={origines.courriel}
          onChanger={changer}
        />
        <Champ
          cle="adresse"
          libelle={espace.textes.champs.adresse}
          valeur={valeurs.adresse}
          origine={origines.adresse}
          onChanger={changer}
        />
        <Champ
          cle="horaires"
          libelle={espace.textes.champs.horaires}
          valeur={valeurs.horaires}
          origine={origines.horaires}
          onChanger={changer}
        />
      </section>

      <section className="espace-bloc">
        <h2 className="espace-bloc__titre">
          {espace.textes.sections.accueil.titre}
        </h2>
        <p className="aide">{espace.textes.sections.accueil.aide}</p>
        <Champ
          cle="accueilTitre"
          libelle={espace.textes.champs.accueilTitre}
          valeur={valeurs.accueilTitre}
          origine={origines.accueilTitre}
          onChanger={changer}
        />
        <Champ
          cle="accueilIntro"
          libelle={espace.textes.champs.accueilIntro}
          valeur={valeurs.accueilIntro}
          origine={origines.accueilIntro}
          onChanger={changer}
          long
        />
      </section>

      <section className="espace-bloc">
        <h2 className="espace-bloc__titre">
          {espace.textes.sections.savoirFaire.titre}
        </h2>
        <p className="aide">{espace.textes.sections.savoirFaire.aide}</p>
        <Champ
          cle="savoirFaireIntro"
          libelle={espace.textes.champs.savoirFaireIntro}
          valeur={valeurs.savoirFaireIntro}
          origine={origines.savoirFaireIntro}
          onChanger={changer}
          long
        />

        {metiers.map((metier, rang) => (
          <div key={rang} className="espace-sous-bloc">
            <label className="champ">
              <span className="etiquette">
                {espace.textes.champs.metierTitre} {rang + 1}
              </span>
              <input
                className="saisie"
                type="text"
                value={metier.titre}
                placeholder={origines.metiers[rang]?.titre ?? ""}
                data-origine={origines.metiers[rang]?.titre ?? ""}
                onChange={(e) => {
                  const copie = [...metiers];
                  copie[rang] = { ...metier, titre: e.target.value };
                  changer("metiers", copie);
                }}
              />
            </label>
            <label className="champ">
              <span className="etiquette">
                {espace.textes.champs.metierTexte}
              </span>
              <textarea
                className="saisie saisie-longue"
                rows={3}
                value={metier.texte}
                placeholder={origines.metiers[rang]?.texte ?? ""}
                onChange={(e) => {
                  const copie = [...metiers];
                  copie[rang] = { ...metier, texte: e.target.value };
                  changer("metiers", copie);
                }}
              />
            </label>
          </div>
        ))}
      </section>

      <section className="espace-bloc">
        <h2 className="espace-bloc__titre">
          {espace.textes.sections.atelier.titre}
        </h2>
        <p className="aide">{espace.textes.sections.atelier.aide}</p>
        <Champ
          cle="atelierIntro"
          libelle={espace.textes.champs.atelierIntro}
          valeur={valeurs.atelierIntro}
          origine={origines.atelierIntro}
          onChanger={changer}
          long
        />

        {paragraphes.map((paragraphe, rang) => (
          <label key={rang} className="champ">
            <span className="etiquette">
              {espace.textes.champs.paragraphe} {rang + 1}
            </span>
            <textarea
              className="saisie saisie-longue"
              rows={4}
              value={paragraphe}
              placeholder={origines.atelierParagraphes[rang] ?? ""}
              onChange={(e) => {
                const copie = [...paragraphes];
                copie[rang] = e.target.value;
                changer("atelierParagraphes", copie);
              }}
            />
          </label>
        ))}
      </section>

      <section className="espace-bloc">
        <h2 className="espace-bloc__titre">
          {espace.textes.sections.contact.titre}
        </h2>
        <p className="aide">{espace.textes.sections.contact.aide}</p>
        <Champ
          cle="contactIntro"
          libelle={espace.textes.champs.contactIntro}
          valeur={valeurs.contactIntro}
          origine={origines.contactIntro}
          onChanger={changer}
          long
        />
      </section>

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
        {enCours ? espace.textes.enregistrement : espace.textes.enregistrer}
      </button>
    </form>
  );
}

/**
 * La fusion « ce que le client a saisi » sur « ce que le dépôt écrit ».
 *
 * Fonction pure, sans un seul import. C'est délibéré, et c'est ce qui la rend
 * testable : elle reçoit les valeurs par défaut en paramètre au lieu d'aller
 * les chercher dans `content/fr/site.ts`. Le module qui l'appelle, lui,
 * connaît le contenu et la base ; celui-ci ne connaît que la règle.
 *
 * La règle tient en une phrase : **une valeur saisie ne gagne que si elle
 * porte quelque chose.** Tout le reste en découle, y compris le fait que vider
 * un champ rétablit le texte de livraison.
 */

export type Metier = {
  readonly numero: string;
  readonly titre: string;
  readonly texte: string;
};

export type Question = {
  readonly question: string;
  readonly reponse: string;
};

export type TextesAffiches = {
  readonly entreprise: {
    readonly telephone: string;
    readonly courriel: string;
    readonly adresse: string;
    readonly horaires: string;
  };
  readonly accueil: { readonly titre: string; readonly intro: string };
  readonly savoirFaire: {
    readonly intro: string;
    readonly metiers: readonly Metier[];
  };
  readonly atelier: {
    readonly intro: string;
    readonly paragraphes: readonly string[];
  };
  readonly contact: { readonly intro: string };
  readonly questions: readonly Question[];
};

export type Defauts = {
  readonly entreprise: TextesAffiches["entreprise"];
  readonly accueil: TextesAffiches["accueil"];
  readonly savoirFaire: TextesAffiches["savoirFaire"];
  readonly atelier: TextesAffiches["atelier"];
  readonly contact: TextesAffiches["contact"];
  readonly questions: TextesAffiches["questions"];
};

export type TextesBruts = Record<string, unknown>;

/**
 * Une chaîne saisie ne remplace la valeur par défaut que si elle porte
 * quelque chose.
 *
 * `??` ne suffirait pas : Payload renvoie une chaîne vide, jamais `null`, pour
 * un champ qu'on a rempli puis effacé. C'est exactement le geste par lequel le
 * client rétablit le texte d'origine, donc c'est le cas qui compte le plus.
 */
export function ou(valeur: unknown, defaut: string): string {
  return typeof valeur === "string" && valeur.trim().length > 0
    ? valeur.trim()
    : defaut;
}

export function fusionner(
  brut: TextesBruts | null,
  defauts: Defauts,
): TextesAffiches {
  const t = brut ?? {};

  const metiersSaisis = Array.isArray(t.metiers) ? t.metiers : [];

  /**
   * Les métiers gardent leur numéro d'ordre, jamais celui de la base.
   *
   * Le numéro est une donnée d'affichage, pas de contenu : c'est le rang dans
   * la grille. Le laisser saisir ouvrirait la porte à deux « 02 » et à un trou
   * entre 01 et 04, pour une valeur que personne n'a envie de gérer.
   */
  const metiers =
    metiersSaisis.length > 0
      ? metiersSaisis.map((entree, rang) => {
          const saisi = (entree ?? {}) as TextesBruts;
          const defaut =
            defauts.savoirFaire.metiers[rang] ?? defauts.savoirFaire.metiers[0];
          return {
            numero: String(rang + 1).padStart(2, "0"),
            titre: ou(saisi.titre, defaut?.titre ?? ""),
            texte: ou(saisi.texte, defaut?.texte ?? ""),
          };
        })
      : defauts.savoirFaire.metiers;

  /**
   * Les paragraphes sont positionnels, comme les métiers.
   *
   * La première version retirait les entrées vides, ce qui paraissait propre
   * et produisait une incohérence : vider le deuxième paragraphe sur trois
   * faisait remonter le troisième à sa place, au lieu de rétablir le texte
   * d'origine du deuxième. Un champ vide veut dire la même chose partout dans
   * cet écran, sinon la règle ne s'explique pas en une phrase.
   */
  const paragraphesSaisis = Array.isArray(t.atelierParagraphes)
    ? t.atelierParagraphes.map((entree, rang) =>
        ou(
          (entree as TextesBruts)?.texte,
          defauts.atelier.paragraphes[rang] ?? "",
        ),
      )
    : [];

  /**
   * Les questions, positionnelles comme le reste.
   *
   * Une ligne vidée reprend celle du dépôt à son rang, et non celle du rang
   * suivant : vider la deuxième question sur cinq ne doit pas faire remonter la
   * troisième à sa place. C'est la même règle partout dans cet écran, sinon
   * elle ne s'explique plus en une phrase.
   */
  const questionsSaisies = Array.isArray(t.questions) ? t.questions : [];
  const questions =
    questionsSaisies.length > 0
      ? questionsSaisies.map((entree, rang) => {
          const saisi = (entree ?? {}) as TextesBruts;
          const defaut = defauts.questions[rang] ?? defauts.questions[0];
          return {
            question: ou(saisi.question, defaut?.question ?? ""),
            reponse: ou(saisi.reponse, defaut?.reponse ?? ""),
          };
        })
      : defauts.questions;

  return {
    entreprise: {
      telephone: ou(t.telephone, defauts.entreprise.telephone),
      courriel: ou(t.courriel, defauts.entreprise.courriel),
      adresse: ou(t.adresse, defauts.entreprise.adresse),
      horaires: ou(t.horaires, defauts.entreprise.horaires),
    },
    accueil: {
      titre: ou(t.accueilTitre, defauts.accueil.titre),
      intro: ou(t.accueilIntro, defauts.accueil.intro),
    },
    savoirFaire: {
      intro: ou(t.savoirFaireIntro, defauts.savoirFaire.intro),
      metiers,
    },
    atelier: {
      intro: ou(t.atelierIntro, defauts.atelier.intro),
      paragraphes:
        paragraphesSaisis.length > 0
          ? paragraphesSaisis.filter((texte) => texte.length > 0)
          : defauts.atelier.paragraphes,
    },
    contact: { intro: ou(t.contactIntro, defauts.contact.intro) },
    questions,
  };
}

/**
 * La limitation de débit, par adresse.
 *
 * Le compte du chef d'atelier ouvre une session de trente jours sur un
 * téléphone qui vit dans une poche de bleu de travail. C'est le bon réglage
 * pour l'usage, et c'est aussi le scénario de perte le plus probable de tout
 * le projet. Sans limite, un téléphone égaré remplit le disque du serveur en
 * une nuit, et le site tombe pour une raison qui n'a rien à voir avec le site.
 *
 * Le compteur est une fenêtre fixe, pas un seau à jetons. Un seau serait plus
 * juste à la frontière des fenêtres, où celle-ci laisse passer jusqu'au double
 * de la limite sur deux fenêtres qui se touchent. À ces ordres de grandeur, le
 * double de 3 reste 6, et le double de 40 reste très loin d'un disque plein :
 * la justesse théorique achèterait de la complexité contre rien.
 *
 * Rien n'est écrit sur le disque et rien n'est partagé entre processus. Un
 * redémarrage remet donc tous les compteurs à zéro, ce qui est acceptable
 * parce que le redémarrage n'est pas à la main de qui attaque, et parce que la
 * pile ne tourne qu'en un seul exemplaire. Le jour où elle tournerait en
 * plusieurs, cette mémoire devrait devenir commune, et c'est la seule ligne à
 * changer.
 */

export type Regle = {
  /** Nombre de requêtes admises dans la fenêtre. */
  readonly max: number;
  /** Durée de la fenêtre, en millisecondes. */
  readonly fenetreMs: number;
};

export type Decision = {
  readonly autorise: boolean;
  /** Secondes à attendre avant de réessayer. Zéro quand c'est autorisé. */
  readonly attendreSecondes: number;
};

type Trace = { debut: number; nombre: number };

/**
 * Au-delà, on balaie les traces périmées.
 *
 * Sans ce balayage, une adresse par requête suffirait à faire enfler la carte
 * jusqu'à la mémoire de la machine : la protection deviendrait elle-même la
 * façon de tomber. Le seuil est haut parce que le balayage parcourt tout, et
 * qu'il vaut mieux le faire rarement sur une grande carte que souvent sur une
 * petite.
 */
const SEUIL_DE_BALAYAGE = 5_000;

export function creerCompteur() {
  const traces = new Map<string, Trace>();

  function balayer(maintenant: number, fenetreMs: number): void {
    for (const [cle, trace] of traces) {
      if (maintenant - trace.debut >= fenetreMs) traces.delete(cle);
    }
  }

  return {
    /**
     * Enregistre une requête et dit si elle passe.
     *
     * `maintenant` est passé plutôt que lu, pour que les tests puissent
     * avancer l'horloge au lieu d'attendre dix minutes.
     */
    verifier(cle: string, regle: Regle, maintenant: number): Decision {
      if (traces.size > SEUIL_DE_BALAYAGE) balayer(maintenant, regle.fenetreMs);

      const trace = traces.get(cle);

      if (!trace || maintenant - trace.debut >= regle.fenetreMs) {
        traces.set(cle, { debut: maintenant, nombre: 1 });
        return { autorise: true, attendreSecondes: 0 };
      }

      if (trace.nombre < regle.max) {
        trace.nombre += 1;
        return { autorise: true, attendreSecondes: 0 };
      }

      const reste = trace.debut + regle.fenetreMs - maintenant;
      return { autorise: false, attendreSecondes: Math.max(1, Math.ceil(reste / 1000)) };
    },

    /** Pour les tests, et pour rien d'autre. */
    taille(): number {
      return traces.size;
    },
  };
}

const minutes = (nombre: number): number => nombre * 60 * 1000;

/**
 * Les limites, par adresse et par fenêtre.
 *
 * Elles sont calées sur l'usage réel décrit dans le devis, pas sur des
 * chiffres ronds : quatre à cinq chantiers par mois, cinq photos chacun. Une
 * limite qu'un chef d'atelier peut atteindre un jour de rattrapage serait pire
 * que pas de limite du tout, parce qu'elle se manifesterait le seul jour où il
 * publie beaucoup, et qu'il en conclurait que l'outil est cassé.
 *
 * Ce module ne dépend de rien, volontairement : c'est ce qui permet de
 * l'éprouver avec le coureur de tests de Node, sans Next et sans base.
 */
export const REGLES = {
  /**
   * Quarante photos par dix minutes, soit huit chantiers d'affilée.
   *
   * Personne ne fait ça depuis un chantier. Une reprise après une coupure de
   * réseau, si : elle renvoie les photos déjà choisies, et doit passer.
   */
  photos: { max: 40, fenetreMs: minutes(10) },
  /**
   * Trois demandes de lien par heure.
   *
   * Cette limite protège une boîte de courrier qui ne nous appartient pas :
   * sans elle, n'importe qui connaissant l'adresse de l'atelier la remplit de
   * messages que **nous** envoyons, et c'est notre serveur qui finit signalé.
   * Quelqu'un qui a vraiment oublié son mot de passe demande le lien une fois.
   */
  oubli: { max: 3, fenetreMs: minutes(60) },
  /**
   * Dix tentatives par dix minutes sur la connexion et la réinitialisation.
   *
   * Payload verrouille déjà le compte après cinq échecs. Ce compteur-ci vise
   * l'autre moitié du problème : celui qui essaie une adresse après l'autre ne
   * verrouille jamais rien, et n'est visible que par son débit.
   */
  connexion: { max: 10, fenetreMs: minutes(10) },
  /** Le reste des écritures, back-office complet compris. */
  ecriture: { max: 60, fenetreMs: minutes(10) },
} as const satisfies Record<string, Regle>;

/**
 * La règle qui s'applique à une requête, ou `null` si aucune.
 *
 * Les lectures ne sont jamais limitées. Le site public est un site de
 * photographies : la page d'un chantier tire une dizaine de fichiers, et un
 * moteur de recherche qui parcourt le site en tirerait des centaines en
 * quelques secondes. Limiter les lectures reviendrait à se déréférencer soi-même
 * pour se protéger d'un risque qui n'existe pas ici, puisqu'une lecture n'écrit
 * rien et ne remplit aucun disque.
 */
export function regleDe(chemin: string, methode: string): Regle | null {
  if (methode === "GET" || methode === "HEAD" || methode === "OPTIONS") return null;
  if (!chemin.startsWith("/api/")) return null;

  // L'envoi de photos : le seul chemin par lequel le disque se remplit.
  if (chemin.startsWith("/api/photos")) return REGLES.photos;

  // La demande de lien : le seul chemin par lequel on peut inonder une boîte
  // de courrier qui ne nous appartient pas.
  if (chemin.startsWith("/api/utilisateurs/forgot-password")) return REGLES.oubli;

  // La connexion et la réinitialisation : les deux endroits où on devine.
  if (
    chemin.startsWith("/api/utilisateurs/login") ||
    chemin.startsWith("/api/utilisateurs/reset-password")
  ) {
    return REGLES.connexion;
  }

  // Tout le reste des écritures, y compris celles du back-office complet.
  return REGLES.ecriture;
}

/**
 * L'adresse qui sert de clé.
 *
 * Elle est lue dans `X-Forwarded-For`, et c'est un choix qui n'est sûr que
 * grâce à deux garde-fous posés ailleurs. Caddy **remplace** cet en-tête au
 * lieu d'y ajouter sa valeur (`header_up X-Forwarded-For {remote_host}`), donc
 * ce qu'un client prétendrait n'arrive jamais jusqu'ici. Et le port de
 * l'application n'est publié nulle part en production : Caddy est la seule
 * entrée. Retirez l'un des deux et la limite se contourne en changeant un
 * en-tête.
 *
 * Sans proxy devant, l'en-tête est absent et tout le monde partage un seul
 * compteur. C'est le cas de la démonstration sur un portable, où c'est sans
 * conséquence.
 */
export function adresseDe(entetes: { get(nom: string): string | null }): string {
  const transmise = entetes.get("x-forwarded-for");
  const premiere = transmise?.split(",")[0]?.trim();
  return premiere && premiere.length > 0 ? premiere : "sans-adresse";
}

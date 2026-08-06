import { nodemailerAdapter } from "@payloadcms/email-nodemailer";

/**
 * L'envoi de courrier, et la seule chose qu'il sert ici.
 *
 * Un site de menuiserie n'envoie pas d'infolettre et n'a pas de formulaire de
 * contact. Le courrier existe pour **une** raison : permettre à quelqu'un qui
 * a oublié son mot de passe de le retrouver sans appeler son prestataire.
 * Sans ça, chaque oubli devient un appel, et un appel sur un projet à 4 500 €
 * mange la marge.
 *
 * Aucun service tiers. L'adaptateur parle à un serveur SMTP ordinaire, celui
 * de la boîte professionnelle du client : OVH, Gmail avec un mot de passe
 * d'application, ou le relais de son hébergeur. Rien à souscrire, rien qui
 * puisse fermer ou changer ses prix.
 *
 * Trois cas, dans l'ordre où on les rencontre :
 *
 * 1. **La démonstration** : Mailpit tourne à côté et attrape tout. Aucun
 *    message ne quitte la machine, ce qui rend le dépôt sûr à cloner et la
 *    démonstration rejouable à l'infini. Son interface est sur le port 8025.
 * 2. **Chez le client** : les réglages SMTP de sa boîte, dans `.env`.
 * 3. **Rien de configuré** : Payload journalise le message au lieu de
 *    l'envoyer. C'est le repli, il est bruyant dans les journaux, et il
 *    permet quand même de récupérer un lien de réinitialisation à la main.
 */
export function adaptateurCourriel() {
  const hote = process.env.SMTP_HOTE;

  // Pas d'hôte, pas d'adaptateur : Payload garde son comportement par défaut
  // et écrit dans les journaux, en le signalant au démarrage.
  if (!hote) return undefined;

  const port = Number(process.env.SMTP_PORT) || 1025;
  const utilisateur = process.env.SMTP_UTILISATEUR;
  const motDePasse = process.env.SMTP_MOT_DE_PASSE;

  return nodemailerAdapter({
    defaultFromAddress:
      process.env.SMTP_EXPEDITEUR || "ne-pas-repondre@bois-du-doubs.invalid",
    defaultFromName: process.env.SMTP_NOM_EXPEDITEUR || "Bois du Doubs",
    transportOptions: {
      host: hote,
      port,
      /**
       * `secure` seulement sur le port 465.
       *
       * C'est le seul port qui ouvre la connexion en TLS d'emblée. Sur 587,
       * le chiffrement arrive après un `STARTTLS`, et forcer `secure` y fait
       * échouer la connexion sans message clair. Sur 1025, celui de Mailpit,
       * il n'y a pas de chiffrement du tout et il n'en faut pas : rien ne sort
       * de la machine.
       */
      secure: port === 465,
      // Mailpit n'attend aucune authentification. Passer un objet vide ferait
      // échouer la négociation, d'où l'absence pure et simple de la clé.
      ...(utilisateur && motDePasse
        ? { auth: { user: utilisateur, pass: motDePasse } }
        : {}),
    },
  });
}

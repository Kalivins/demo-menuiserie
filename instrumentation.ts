/**
 * Point d'entrée exécuté une fois au démarrage du serveur Next.
 *
 * C'est ici que la base se remplit au premier lancement, pour que
 * `docker compose up -d` suffise vraiment : sans ça, la commande unique
 * promise dans le README serait suivie d'une seconde commande d'amorçage, et
 * la promesse serait fausse.
 */
export async function register(): Promise<void> {
  // `register` est aussi appelé pour l'exécution edge, où ni PostgreSQL ni le
  // système de fichiers n'existent.
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  /**
   * `AMORCAGE=non` ne coupe plus l'amorçage, il coupe le **contenu de
   * démonstration**. Le compte du client, lui, doit exister au premier
   * démarrage : sans lui, une installation neuve n'a personne pour se
   * connecter, et la procédure de livraison renvoyait vers une commande qui ne
   * peut pas fonctionner dans une image `standalone`. Voir `lib/amorcer.ts`.
   */

  const { amorcerSiVide } = await import("./lib/amorcer");

  try {
    await amorcerSiVide();
  } catch (cause) {
    // Un amorçage raté ne doit pas empêcher le serveur de répondre. Le cas
    // ordinaire est une base qui n'écoute pas encore : le conteneur redémarre,
    // et la tentative suivante réussit.
    console.error("Amorçage impossible :", cause);
  }
}

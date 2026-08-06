import { pbkdf2, timingSafeEqual } from "node:crypto";

/**
 * Vérifier un mot de passe sans passer par une connexion.
 *
 * La première version appelait `payload.login()` pour vérifier l'ancien mot de
 * passe. Ça marchait, et ça a **verrouillé le compte de la démonstration** :
 * chaque essai raté compte dans les tentatives de connexion, et Payload ferme
 * après cinq. Autrement dit, un client qui se trompe cinq fois en changeant son
 * mot de passe se retrouvait enfermé dehors dix minutes, par une protection
 * censée le protéger. Trouvé parce que la suite de tests s'est verrouillée
 * elle-même, pas en relisant.
 *
 * La comparaison est donc faite ici. Elle ne touche à rien : ni compteur, ni
 * session, ni cookie.
 *
 * ⚠️ **Les paramètres sont ceux de Payload et doivent le rester.** Ils sont
 * recopiés de sa stratégie locale : pbkdf2, 25 000 itérations, 512 octets,
 * sha256, condensat en hexadécimal. La fonction n'est pas exportée par le
 * paquet, et la carte `exports` de Payload interdit d'aller la chercher dans
 * `dist/`. S'il change ces valeurs un jour, cette comparaison refusera tout, ce
 * qui est le bon sens du défaut : elle échoue fermée, jamais ouverte. Et un
 * test d'intégration, qui change un mot de passe pour de vrai, le dira.
 */

const ITERATIONS = 25_000;
const LONGUEUR = 512;
const CONDENSAT = "sha256";

type CompteStocke = {
  readonly hash?: unknown;
  readonly salt?: unknown;
};

export function verifierMotDePasse(
  compte: CompteStocke,
  motDePasse: string,
): Promise<boolean> {
  const { hash, salt } = compte;

  if (typeof hash !== "string" || typeof salt !== "string") {
    return Promise.resolve(false);
  }
  if (motDePasse.length === 0) return Promise.resolve(false);

  return new Promise((resoudre) => {
    pbkdf2(motDePasse, salt, ITERATIONS, LONGUEUR, CONDENSAT, (erreur, calcule) => {
      if (erreur) return resoudre(false);

      const attendu = Buffer.from(hash, "hex");
      // Longueurs comparées d'abord : `timingSafeEqual` lève quand elles
      // diffèrent, et un condensat tronqué en base ferait alors tomber la
      // requête au lieu de refuser proprement.
      if (attendu.length !== calcule.length) return resoudre(false);

      // Comparaison à temps constant : une comparaison ordinaire s'arrête au
      // premier octet différent, et ce temps mesuré laisse deviner le
      // condensat octet par octet.
      resoudre(timingSafeEqual(calcule, attendu));
    });
  });
}

import { NextResponse, type NextRequest } from "next/server";

import { debit } from "./content/fr/publier";
import { adresseDe, creerCompteur, regleDe } from "./lib/debit";

/**
 * La limite de débit, posée devant l'API.
 *
 * Elle est ici plutôt que dans un crochet de collection pour une raison de
 * couverture : un crochet ne voit que sa collection, alors que la connexion,
 * la demande de lien et l'envoi de fichiers passent par trois routes que
 * Payload gère lui-même. Le middleware les voit toutes, et il les voit avant
 * que la requête ne coûte une lecture de base ou une écriture de disque.
 *
 * Payload 2 offrait un réglage `rateLimit`. Payload 3 vit dans les routes de
 * Next et ne l'expose plus : c'est à l'application de s'en charger, et ce
 * fichier est l'endroit prévu pour ça.
 *
 * Le compteur vit dans la mémoire de ce module. Sans dépendance, sans Redis,
 * sans service à faire tourner : la contrepartie est écrite dans `lib/debit.ts`.
 */

const compteur = creerCompteur();

export function middleware(requete: NextRequest): NextResponse {
  const regle = regleDe(requete.nextUrl.pathname, requete.method);
  if (!regle) return NextResponse.next();

  const cle = `${adresseDe(requete.headers)} ${requete.nextUrl.pathname}`;
  const decision = compteur.verifier(cle, regle, Date.now());
  if (decision.autorise) return NextResponse.next();

  const minutes = Math.ceil(decision.attendreSecondes / 60);

  /**
   * La forme de la réponse est celle de Payload, pas la nôtre.
   *
   * Les écrans lisent déjà `errors[0].message` pour tout ce qui échoue. Une
   * enveloppe différente ici obligerait chaque formulaire à connaître deux
   * formats d'erreur, et le second ne serait testé nulle part.
   */
  return NextResponse.json(
    { errors: [{ message: debit.avecDelai(minutes) }] },
    {
      status: 429,
      headers: {
        // Lu par les navigateurs et par les outils, jamais par le client.
        "Retry-After": String(decision.attendreSecondes),
        // Une réponse de refus ne doit jamais être servie à la place de la
        // suivante, qui sera peut-être un succès.
        "Cache-Control": "no-store",
      },
    },
  );
}

/**
 * Seulement l'API.
 *
 * Le site public ne passe pas par ici : ses pages sont rendues et mises en
 * cache par Next, et faire traverser un middleware à chaque image serait payer
 * une protection là où il n'y a rien à protéger.
 */
export const config = {
  matcher: "/api/:chemin*",
};

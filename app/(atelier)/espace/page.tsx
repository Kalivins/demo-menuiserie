/* eslint-disable @next/next/no-img-element -- Vignette de 96 px prise sur une
   taille déjà fabriquée par sharp à l'envoi. */
import { headers } from "next/headers";
import { getPayload } from "payload";

import { chemins } from "../../../content/fr/chemins";
import { espace } from "../../../content/fr/espace";
import { dateFr } from "../../../lib/format";
import config from "../../../payload.config";

export const dynamic = "force-dynamic";

/**
 * La liste des chantiers, vue par le client.
 *
 * Elle lit par l'API locale **avec la session**, ce qui change tout par
 * rapport aux pages publiques : le contrôle d'accès de la collection rend une
 * clause `where` pour un visiteur anonyme et `true` pour un utilisateur
 * connecté, donc les chantiers masqués apparaissent ici, et seulement ici.
 * C'est la même règle qui protège l'API et qui rend cet écran possible.
 */
export default async function ListeEspace() {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: await headers() });

  const resultat = await payload.find({
    collection: "chantiers",
    sort: "-publieLe",
    limit: 100,
    depth: 1,
    overrideAccess: false,
    user,
  });

  const chantiers = resultat.docs;

  return (
    <section>
      <header className="espace-entete">
        <h1 className="espace-titre">{espace.chantiers.titre}</h1>
        <p className="espace-intro">{espace.chantiers.intro}</p>
      </header>

      {chantiers.length === 0 ? (
        <div className="espace-vide">
          <p>{espace.chantiers.vide}</p>
          <a href={chemins.publier} className="bouton bouton-principal">
            {espace.chantiers.videAction}
          </a>
        </div>
      ) : (
        <ul className="espace-liste">
          {chantiers.map((chantier) => {
            const photos = Array.isArray(chantier.photos) ? chantier.photos : [];
            const premiere = photos[0];
            const apercu =
              typeof premiere === "object" && premiere !== null
                ? ((premiere as { sizes?: { apercu?: { url?: string } }; url?: string })
                    .sizes?.apercu?.url ??
                  (premiere as { url?: string }).url)
                : undefined;

            return (
              <li key={chantier.id} className="espace-ligne">
                <a
                  href={chemins.espaceChantier(chantier.id)}
                  className="espace-ligne__lien"
                >
                  <span className="espace-ligne__vignette">
                    {apercu && <img src={apercu} alt="" />}
                  </span>

                  <span className="espace-ligne__corps">
                    <span className="espace-ligne__titre">{chantier.titre}</span>
                    <span className="espace-ligne__meta">
                      {chantier.commune}
                      {chantier.publieLe ? ` · ${dateFr(chantier.publieLe)}` : ""}
                      {` · ${espace.chantiers.photos(photos.length)}`}
                    </span>
                  </span>

                  <span
                    className={
                      chantier.masque
                        ? "espace-etat espace-etat--masque"
                        : "espace-etat"
                    }
                  >
                    {chantier.masque
                      ? espace.chantiers.masque
                      : espace.chantiers.enLigne}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

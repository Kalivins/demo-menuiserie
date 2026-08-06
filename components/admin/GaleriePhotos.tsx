/* eslint-disable @next/next/no-img-element -- Les vignettes sortent d'une
   taille déjà fabriquée par sharp à l'envoi. next/image les recalculerait à la
   volée, sur le processeur du serveur, pour un écran d'administration. */
import Link from "next/link";
import type { ListViewServerProps } from "payload";

import { champs } from "../../content/fr/admin";
import { chemins } from "../../content/fr/chemins";
import { poids } from "../../lib/format";
import { CHAMPS_IMAGES } from "../../lib/image-site";
import { BoutonSupprimer } from "./BoutonSupprimer";

const mots = champs.photos.galerie;

/**
 * La médiathèque, en grille plutôt qu'en tableau.
 *
 * Le tableau de Payload alignait des noms de fichiers, une vignette de 40 px
 * et une colonne « Masquée » affichant « faux ». Sur un contenu qui est fait
 * de photographies, c'est la donnée la moins utile mise en avant :
 * « escalier-2.webp » ne dit rien, l'image dit tout. C'est aussi l'écran auquel
 * un client compare quand il pense à la médiathèque de WordPress.
 *
 * Ce que cette vue reprend de Payload : la requête. `data` arrive déjà paginée,
 * triée et filtrée par la liste, donc la pagination reste la sienne et rien
 * n'est réinterrogé. Ce qu'elle abandonne : la recherche par nom de fichier et
 * le choix des colonnes. Chercher « escalier-2.webp » n'a de sens que pour qui
 * connaît déjà le nom du fichier, ce qui n'arrive jamais ici, et la grille
 * **est** la recherche.
 *
 * L'usage est résolu en **une** requête pour toute la page, et non une par
 * photo : sans ça, une médiathèque de deux cents photos ferait deux cents
 * allers-retours en base pour afficher une grille.
 */
export async function GaleriePhotos(props: ListViewServerProps) {
  const { data, payload } = props;

  const photos = Array.isArray(data?.docs) ? data.docs : [];
  const identifiants = photos.map((photo) => photo.id).filter(Boolean);

  const chantiers =
    identifiants.length > 0
      ? await payload.find({
          collection: "chantiers",
          where: { photos: { in: identifiants } },
          depth: 0,
          limit: 500,
          pagination: false,
          overrideAccess: true,
        })
      : { docs: [] };

  /**
   * Les images de page comptent comme un usage.
   *
   * Sans cette lecture, une photo choisie comme fond d'accueil s'afficherait
   * ici en orpheline, avec son bouton « Supprimer » : le client effacerait
   * l'image de sa propre page d'accueil depuis un écran qui lui aurait dit que
   * personne ne s'en servait.
   */
  const global = await payload.findGlobal({ slug: "textes", depth: 0 });
  const imagesDuSite = new Set(
    Object.values(CHAMPS_IMAGES)
      .map((champ) => (global as unknown as Record<string, unknown>)[champ])
      .filter((valeur) => valeur !== undefined && valeur !== null)
      .map((valeur) =>
        String(typeof valeur === "object" ? (valeur as { id?: unknown }).id : valeur),
      ),
  );

  /** Identifiant de photo vers le titre du chantier qui la porte. */
  const usages = new Map<string, string>();
  for (const chantier of chantiers.docs) {
    const liste = Array.isArray(chantier.photos) ? chantier.photos : [];
    for (const photo of liste) {
      const identifiant = typeof photo === "object" && photo !== null ? photo.id : photo;
      if (identifiant !== undefined && identifiant !== null) {
        usages.set(String(identifiant), String(chantier.titre ?? ""));
      }
    }
  }

  const page = Number(data?.page ?? 1);
  const pages = Number(data?.totalPages ?? 1);
  const total = Number(data?.totalDocs ?? photos.length);

  return (
    <div className="galerie">
      <header className="galerie__entete">
        <div>
          <h1 className="galerie__titre">{champs.photos.labels.plural}</h1>
          <p className="galerie__intro">{mots.intro}</p>
        </div>
        <Link
          href={chemins.backOfficeNouvellePhoto}
          prefetch={false}
          className="action-ligne__bouton action-ligne__bouton--principal"
        >
          {mots.ajouter}
        </Link>
      </header>

      {photos.length === 0 ? (
        <p className="galerie__vide">{mots.vide}</p>
      ) : (
        <>
          <p className="galerie__compte">{mots.compte(total)}</p>

          <ul className="galerie__grille">
            {photos.map((photo) => {
              const nom = String(photo.filename ?? "");
              const apercu = photo.sizes?.moyenne?.url ?? photo.url;
              const chantier = usages.get(String(photo.id));
              const duSite = imagesDuSite.has(String(photo.id));
              const utilisee = Boolean(chantier) || duSite;
              const masquee = photo.masquee === true;

              return (
                <li key={String(photo.id)} className="galerie__carte">
                  <Link
                    href={chemins.backOfficePhoto(String(photo.id))}
                    prefetch={false}
                    className="galerie__image"
                  >
                    {apercu ? <img src={apercu} alt="" loading="lazy" /> : null}
                  </Link>

                  <div className="galerie__corps">
                    <p
                      className={
                        utilisee
                          ? "galerie__usage"
                          : "galerie__usage galerie__usage--orpheline"
                      }
                    >
                      {chantier
                        ? mots.utiliseePar(chantier)
                        : duSite
                          ? mots.imageDuSite
                          : mots.orpheline}
                    </p>

                    <p className="galerie__meta">
                      {mots.dimensions(Number(photo.width ?? 0), Number(photo.height ?? 0))}
                      {" · "}
                      {poids(Number(photo.filesize ?? 0))}
                    </p>

                    {masquee && <p className="galerie__masquee">{mots.masqueeAvec}</p>}

                    <div className="action-ligne">
                      <Link
                        href={chemins.backOfficePhoto(String(photo.id))}
                        prefetch={false}
                        className="action-ligne__bouton"
                      >
                        {mots.ouvrir}
                      </Link>

                      {/**
                       * Le bouton n'apparaît que sur une orpheline. Supprimer
                       * une photo qu'un chantier utilise laisserait une fiche
                       * avec un trou, et le seul écran où on s'en apercevrait
                       * est le site public.
                       */}
                      {!utilisee && (
                        <BoutonSupprimer
                          id={String(photo.id)}
                          titre={nom}
                          collection="photos"
                        />
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {pages > 1 && (
            <nav className="galerie__pages" aria-label={mots.position(page, pages)}>
              {page > 1 && (
                <a
                  href={`${chemins.backOfficePhotos}?page=${page - 1}`}
                  className="action-ligne__bouton"
                >
                  {mots.precedente}
                </a>
              )}
              <span className="galerie__position">{mots.position(page, pages)}</span>
              {page < pages && (
                <a
                  href={`${chemins.backOfficePhotos}?page=${page + 1}`}
                  className="action-ligne__bouton"
                >
                  {mots.suivante}
                </a>
              )}
            </nav>
          )}
        </>
      )}
    </div>
  );
}

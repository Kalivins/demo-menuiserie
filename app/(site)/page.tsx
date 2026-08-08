import { CarteChantier } from "../../components/CarteChantier";
import { ImageSite } from "../../components/ImageSite";
import { chemins } from "../../content/fr/chemins";
import { site } from "../../content/fr/site";
import { listerChantiers } from "../../lib/chantiers";
import { lireTextes } from "../../lib/textes";

/**
 * `force-dynamic`, et c'est délibéré.
 *
 * Le réflexe serait de pré-rendre cette page à la construction. Mais l'image
 * se construit sans PostgreSQL : la page pré-rendue le serait donc sur une
 * base vide, et le premier visiteur d'une installation neuve verrait un site
 * sans chantiers jusqu'à la première publication.
 *
 * Le rendu se fait donc à la demande, et la requête, elle, est mise en cache
 * sous une étiquette que la publication invalide.
 */
export const dynamic = "force-dynamic";

export default async function Accueil() {
  const [chantiers, textes] = await Promise.all([
    listerChantiers(3),
    lireTextes(),
  ]);

  return (
    <>
      {/* ── Ouverture ─────────────────────────────────────────────────── */}
      <section className="relative">
        <div className="absolute inset-0 overflow-hidden">
          {/* La seule image du premier écran, et donc l'élément qui décide
              du temps de rendu perçu. Tout le reste attend. Son `alt` est vide
              parce qu'elle est décorative : le titre juste au-dessus dit déjà
              ce que la page raconte. */}
          <ImageSite
            source={textes.images.ouverture}
            alt=""
            sizes="100vw"
            prioritaire
            className="h-full w-full object-cover"
          />
          <div className="voile absolute inset-0" />
        </div>

        <div className="relative mx-auto flex min-h-[78svh] w-full max-w-[88rem] flex-col justify-end px-5 pb-16 pt-28 sm:px-8 sm:pb-24 lg:px-12 lg:pb-28">
          <p className="surtitre">{site.accueil.surtitre}</p>
          <h1 className="titre mt-6 max-w-4xl text-[clamp(2.6rem,8vw,6.5rem)]">
            {textes.accueil.titre}
          </h1>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-cendre sm:text-xl">
            {textes.accueil.intro}
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <a href={chemins.realisations} className="bouton-plein">
              {site.accueil.versChantiers}
            </a>
            <a href={chemins.contact} className="bouton-fantome">
              {site.accueil.versContact}
            </a>
          </div>
        </div>
      </section>

      {/* ── Chiffres ──────────────────────────────────────────────────── */}
      <section className="apparait border-y border-filet/70 bg-ombre">
        <div className="mx-auto grid w-full max-w-[88rem] grid-cols-2 gap-px bg-filet/70 sm:grid-cols-4">
          {site.accueil.chiffres.map((chiffre) => (
            <div key={chiffre.legende} className="bg-ombre px-6 py-10 sm:px-8 sm:py-12">
              <p className="chiffre text-4xl text-laiton sm:text-5xl">
                {chiffre.valeur}
              </p>
              <p className="mt-3 text-sm leading-snug text-cendre">
                {chiffre.legende}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Derniers chantiers ────────────────────────────────────────── */}
      <section className="apparait mx-auto w-full max-w-[88rem] px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <div className="lg:sticky lg:top-16 lg:self-start">
            <p className="surtitre">{site.accueil.recents.surtitre}</p>
            <h2 className="titre-section mt-5 text-4xl sm:text-5xl">
              {site.accueil.recents.titre}
            </h2>
            <p className="mt-6 max-w-md leading-relaxed text-cendre">
              {site.accueil.recents.texte}
            </p>
            <p className="mt-8">
              <a href={chemins.realisations} className="text-laiton">
                {site.accueil.recents.lien}
              </a>
            </p>
          </div>

          {chantiers.length === 0 ? (
            <p className="text-cendre">{site.realisations.vide}</p>
          ) : (
            <div className="grid gap-10 sm:grid-cols-2">
              {chantiers.map((chantier, rang) => (
                <CarteChantier
                  key={chantier.id}
                  chantier={chantier}
                  // La première carte occupe les deux colonnes et reçoit une
                  // image plus haute : une grille dont toutes les cases sont
                  // identiques se lit comme un catalogue.
                  large={rang === 0}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Savoir-faire ──────────────────────────────────────────────── */}
      {/* Le filet à queue d'aronde, une seule fois sur la page. C'est une
          signature : répétée à chaque section, elle deviendrait un motif de
          papier peint et cesserait de vouloir dire quelque chose. */}
      <div className="filet-assemblage" aria-hidden="true" />

      <section className="apparait bg-ombre">
        <div className="mx-auto w-full max-w-[88rem] px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
          <p className="surtitre">{site.accueil.savoirFaire.surtitre}</p>
          <div className="mt-5 grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:gap-20">
            <h2 className="titre-section text-4xl sm:text-5xl lg:text-6xl">
              {site.accueil.savoirFaire.titre}
            </h2>
            <p className="leading-relaxed text-cendre">
              {site.accueil.savoirFaire.texte}
            </p>
          </div>

          <ul className="mt-16 grid gap-px border border-filet/70 bg-filet/70 sm:grid-cols-2 lg:grid-cols-4">
            {textes.savoirFaire.metiers.map((metier) => (
              <li key={metier.numero} className="bg-ombre p-8 lg:p-10">
                <p className="chiffre text-3xl text-laiton/70">{metier.numero}</p>
                <h3 className="titre-section mt-6 text-2xl">{metier.titre}</h3>
                <p className="mt-4 text-sm leading-relaxed text-cendre">
                  {metier.texte}
                </p>
              </li>
            ))}
          </ul>

          <p className="mt-10">
            <a href={chemins.savoirFaire} className="text-laiton">
              {site.accueil.savoirFaire.lien}
            </a>
          </p>
        </div>
      </section>

      {/* ── L'atelier ─────────────────────────────────────────────────── */}
      <section className="apparait mx-auto w-full max-w-[88rem] px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="order-2 lg:order-1">
            <p className="surtitre">{site.accueil.atelier.surtitre}</p>
            <h2 className="titre-section mt-5 text-4xl sm:text-5xl">
              {site.accueil.atelier.titre}
            </h2>
            <p className="mt-6 max-w-lg leading-relaxed text-cendre">
              {site.accueil.atelier.texte}
            </p>
            <p className="mt-8">
              <a href={chemins.atelier} className="text-laiton">
                {site.accueil.atelier.lien}
              </a>
            </p>
          </div>

          <div className="order-1 lg:order-2">
            {/* Cadre mesuré, comme sur la page atelier : la marge de la page
                n'est pas rien, et la colonne fait 40 % de l'écran au-delà de
                1024 px. */}
            <ImageSite
              source={textes.images.atelierMains}
              sizes={"(min-width: 1024px) 42vw, (min-width: 640px) calc(100vw - 4rem), calc(100vw - 2.5rem)"}
              className="w-full bg-ombre object-cover"
            />
          </div>
        </div>
      </section>

      {/* ── Contact ───────────────────────────────────────────────────── */}
      <section className="apparait border-t border-filet/70">
        <div className="mx-auto w-full max-w-[88rem] px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
          <p className="surtitre">{site.accueil.contact.surtitre}</p>
          <h2 className="titre-section mt-5 max-w-3xl text-4xl sm:text-5xl lg:text-6xl">
            {site.accueil.contact.titre}
          </h2>
          <p className="mt-6 max-w-xl leading-relaxed text-cendre">
            {site.accueil.contact.texte}
          </p>

          <div className="mt-12 flex flex-wrap items-center gap-x-12 gap-y-6">
            <a
              href={`tel:${textes.entreprise.telephone.replace(/\s/g, "")}`}
              className="chiffre text-3xl no-underline hover:text-laiton sm:text-4xl"
            >
              {textes.entreprise.telephone}
            </a>
            <a href={chemins.contact} className="text-laiton">
              {site.accueil.contact.lien}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

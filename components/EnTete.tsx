import { chemins } from "../content/fr/chemins";
import { entreprise, site } from "../content/fr/site";
import { Logo } from "./Logo";

/**
 * L'en-tête, et le menu mobile sans une ligne de JavaScript.
 *
 * `<details>` porte l'ouverture, la fermeture, l'accessibilité au clavier et
 * l'annonce de l'état aux lecteurs d'écran. Un menu en React aurait coûté un
 * composant client, son hydratation, et la gestion manuelle de tout ce que
 * l'élément natif fait déjà correctement.
 *
 * Ce qui manquait à la première version : le bouton disait « Menu » dans une
 * boîte, sans dire s'il était ouvert, et le panneau apparaissait d'un coup.
 * Il porte maintenant un chevron qui pivote, et le panneau se déplie.
 */
export function EnTete() {
  const liens = [
    { href: chemins.realisations, texte: site.navigation.realisations },
    { href: chemins.savoirFaire, texte: site.navigation.savoirFaire },
    { href: chemins.atelier, texte: site.navigation.atelier },
    { href: chemins.contact, texte: site.navigation.contact },
  ];

  return (
    <header className="relative z-30 border-b border-filet/70">
      <div className="mx-auto flex w-full max-w-[88rem] items-center justify-between gap-6 px-5 py-4 sm:px-8 sm:py-5 lg:px-12">
        <a
          href={chemins.accueil}
          className="group/marque flex items-center gap-3.5 no-underline"
        >
          <Logo className="h-9 w-9 shrink-0 text-craie transition-transform duration-500 group-hover/marque:rotate-[-4deg] sm:h-10 sm:w-10" />
          <span>
            <span className="titre-section block text-lg leading-none sm:text-xl">
              {entreprise.nom}
            </span>
            <span className="mt-1.5 block text-[0.65rem] uppercase tracking-[0.18em] text-cendre">
              {entreprise.metier} · {entreprise.ville}
            </span>
          </span>
        </a>

        <nav
          className="hidden items-center gap-9 lg:flex"
          aria-label={site.navigation.menu}
        >
          {liens.map((lien) => (
            <a key={lien.href} href={lien.href} className="lien-nav">
              {lien.texte}
            </a>
          ))}
          <a href={chemins.contact} className="bouton-laiton">
            {site.accueil.versContact}
          </a>
        </nav>

        <details className="group/menu relative lg:hidden">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2.5 border border-filet px-4 text-sm text-cendre transition-colors hover:border-laiton/60 hover:text-craie [&::-webkit-details-marker]:hidden">
            {site.navigation.menu}
            <svg
              viewBox="0 0 12 12"
              className="h-3 w-3 transition-transform duration-300 group-open/menu:rotate-180"
              aria-hidden="true"
            >
              <path
                d="M2 4.5 L6 8.5 L10 4.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </summary>
          <div className="panneau-menu absolute right-0 top-full z-40 mt-2 w-60 border border-filet bg-ombre p-1.5 shadow-2xl shadow-black/60">
            {liens.map((lien) => (
              <a
                key={lien.href}
                href={lien.href}
                className="flex min-h-12 items-center px-4 text-sm no-underline transition-colors hover:bg-surface hover:text-laiton"
              >
                {lien.texte}
              </a>
            ))}
          </div>
        </details>
      </div>
    </header>
  );
}

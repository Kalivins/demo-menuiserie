import { chemins } from "../content/fr/chemins";
import { entreprise, site } from "../content/fr/site";

/**
 * L'en-tête, et le menu mobile sans une ligne de JavaScript.
 *
 * `<details>` porte l'ouverture et la fermeture, l'accessibilité au clavier et
 * l'annonce de l'état aux lecteurs d'écran. Un menu en React aurait coûté un
 * composant client, son hydratation, et la gestion manuelle de tout ce que
 * l'élément natif fait déjà correctement.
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
      <div className="mx-auto flex w-full max-w-[88rem] items-center justify-between gap-6 px-5 py-5 sm:px-8 lg:px-12">
        <a href={chemins.accueil} className="no-underline">
          <span className="titre-section block text-xl leading-none sm:text-2xl">
            {entreprise.nom}
          </span>
          <span className="mt-1.5 block text-[0.7rem] uppercase tracking-[0.16em] text-cendre">
            {entreprise.metier} · {entreprise.ville}
          </span>
        </a>

        <nav className="hidden items-center gap-8 lg:flex" aria-label={site.navigation.menu}>
          {liens.map((lien) => (
            <a
              key={lien.href}
              href={lien.href}
              className="text-sm tracking-wide text-cendre no-underline transition-colors hover:text-craie"
            >
              {lien.texte}
            </a>
          ))}
          <a
            href={chemins.contact}
            className="border border-laiton/60 px-5 py-2.5 text-sm text-laiton no-underline transition-colors hover:bg-laiton hover:text-nuit"
          >
            {site.accueil.versContact}
          </a>
        </nav>

        <details className="group relative lg:hidden">
          <summary className="flex cursor-pointer list-none items-center gap-2 border border-filet px-4 py-2.5 text-sm text-cendre [&::-webkit-details-marker]:hidden">
            {site.navigation.menu}
          </summary>
          <div className="absolute right-0 top-full z-40 mt-2 w-56 border border-filet bg-ombre p-2 shadow-2xl">
            {liens.map((lien) => (
              <a
                key={lien.href}
                href={lien.href}
                className="block px-4 py-3.5 text-sm no-underline hover:bg-surface"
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

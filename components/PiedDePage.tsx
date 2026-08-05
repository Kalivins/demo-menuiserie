import { chemins } from "../content/fr/chemins";
import { entreprise, site } from "../content/fr/site";
import { lireTextes } from "../lib/textes";

/**
 * Composant serveur asynchrone, appelé depuis la mise en page.
 *
 * Les coordonnées y sont affichées sur chaque page du site, donc c'est aussi
 * le premier endroit qui bénéficie de leur passage en base : un numéro qui
 * change se corrige une fois et s'applique partout.
 */
export async function PiedDePage() {
  const textes = await lireTextes();

  return (
    <footer className="relative z-10 mt-24 border-t border-filet/70 bg-ombre">
      <div className="mx-auto w-full max-w-[88rem] px-5 py-16 sm:px-8 lg:px-12">
        <div className="grid gap-12 md:grid-cols-3">
          <div>
            <p className="titre-section text-2xl">{entreprise.nom}</p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-cendre">
              {site.piedDePage.depuis}
            </p>
          </div>

          <div className="text-sm leading-relaxed">
            <p className="surtitre">{site.contact.adresseLibelle}</p>
            <p className="mt-3 text-cendre">{textes.entreprise.adresse}</p>
            <p className="mt-1 text-cendre">{textes.entreprise.horaires}</p>
          </div>

          <div className="text-sm leading-relaxed">
            <p className="surtitre">{site.contact.telephoneLibelle}</p>
            <p className="mt-3">
              <a href={`tel:${textes.entreprise.telephone.replace(/\s/g, "")}`}>
                {textes.entreprise.telephone}
              </a>
            </p>
            <p className="mt-1">
              <a href={`mailto:${textes.entreprise.courriel}`}>{textes.entreprise.courriel}</a>
            </p>
          </div>
        </div>

        {/* Écrit sur chaque page, et pas seulement dans le README : ce dépôt
            est publié, et une démonstration qui se fait passer pour l'atelier
            de quelqu'un est une démonstration malhonnête. */}
        <p className="mt-14 max-w-3xl border-t border-filet pt-8 text-xs leading-relaxed text-cendre">
          {site.piedDePage.demonstration}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-cendre">
          <span>{site.piedDePage.droits}</span>
          <a href={chemins.publier} className="no-underline hover:text-laiton">
            {site.piedDePage.espacePro}
          </a>
        </div>
      </div>
    </footer>
  );
}

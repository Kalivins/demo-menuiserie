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

  // Par défaut oui : un oubli de réglage laisse la mention, ce qui est
  // gênant chez un client et se voit tout de suite. L'oubli inverse est
  // silencieux et malhonnête.
  const estDemonstration = process.env.SITE_DEMONSTRATION !== "non";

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
              <a
                className="cible-tactile"
                href={`tel:${textes.entreprise.telephone.replace(/\s/g, "")}`}
              >
                {textes.entreprise.telephone}
              </a>
            </p>
            <p className="mt-1">
              <a className="cible-tactile" href={`mailto:${textes.entreprise.courriel}`}>
                {textes.entreprise.courriel}
              </a>
            </p>
          </div>
        </div>

        {/*
          La mention de démonstration, et pourquoi elle est conditionnelle.

          Elle doit apparaître sur chaque page tant que ce dépôt sert de
          démonstration publiée : se faire passer pour l'atelier de quelqu'un
          serait malhonnête. Elle ne doit apparaître nulle part sur le site
          d'un vrai client, dont l'entreprise n'a rien de fictif.

          Elle était figée dans le contenu, donc elle serait partie en
          livraison. Trouvé en répétant la mise en ligne pour de bon, jamais
          en relisant le code : la pile de production s'est levée, et la
          vérification « aucun contenu de démonstration » de LIVRAISON.md est
          tombée sur cette phrase.
        */}
        {estDemonstration && (
          <p className="mt-14 max-w-3xl border-t border-filet pt-8 text-xs leading-relaxed text-cendre">
            {site.piedDePage.demonstration}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-cendre">
          <span>{site.piedDePage.droits}</span>
          {/* Les mentions légales se rejoignent depuis chaque page, sinon
              elles ne remplissent pas l'obligation qui les impose : une page
              obligatoire que personne ne peut atteindre ne vaut pas mieux
              qu'une page absente. */}
          <span className="flex flex-wrap gap-5">
            <a
              href={chemins.mentionsLegales}
              className="cible-tactile no-underline hover:text-laiton"
            >
              {site.piedDePage.mentionsLegales}
            </a>
            <a
              href={chemins.publier}
              className="cible-tactile no-underline hover:text-laiton"
            >
              {site.piedDePage.espacePro}
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}

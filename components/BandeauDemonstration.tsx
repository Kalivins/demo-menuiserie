import { chemins } from "../content/fr/chemins";
import { bandeauDemonstration } from "../content/fr/site";

/**
 * La bande posée en haut de chaque page, en démonstration seulement.
 *
 * Les deux interfaces vivaient dans un lien de pied de page, sous le reste du
 * site. Quelqu'un venu voir comment un artisan met son site à jour devait
 * d'abord faire défiler toute la page d'accueil, puis reconnaître « Espace
 * atelier » comme étant la porte. Beaucoup repartaient avant.
 *
 * Elle nomme le mode avant de proposer les portes. Une bande qui offre un
 * accès administrateur sans dire qu'on est dans un bac à sable ressemble à une
 * faille, pas à une invitation.
 *
 * Elle disparaît entièrement dès que SITE_DEMONSTRATION vaut « non », comme le
 * bloc de connexion et la mention du pied de page.
 */
export function BandeauDemonstration() {
  if (process.env.SITE_DEMONSTRATION === "non") return null;

  return (
    <div className="relative z-20 border-b border-laiton/30 bg-laiton/10 print:hidden">
      <div className="mx-auto flex w-full max-w-[88rem] flex-wrap items-center gap-x-6 gap-y-2 px-5 py-2.5 text-xs sm:px-8 lg:px-12">
        <span className="font-semibold uppercase tracking-[0.14em] text-laiton">
          {bandeauDemonstration.etiquette}
        </span>
        <span className="text-cendre">{bandeauDemonstration.explication}</span>

        {/* Les deux portes, côte à côte et nommées par ce qu'on y fait.
            « Espace atelier » et « Back-office » ne disent rien à qui découvre
            le site, alors que « publier un chantier » se comprend sans
            explication. */}
        <span className="ml-auto flex flex-wrap gap-x-5 gap-y-2">
          <a className="cible-tactile underline hover:text-laiton" href={chemins.publier}>
            {bandeauDemonstration.atelier}
          </a>
          <a className="cible-tactile underline hover:text-laiton" href={chemins.backOffice}>
            {bandeauDemonstration.backOffice}
          </a>
        </span>
      </div>
    </div>
  );
}

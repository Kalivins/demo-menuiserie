import { chemins } from "../../content/fr/chemins";
import { adminAccueil } from "../../content/fr/admin";

/**
 * Le panneau posé en haut du tableau de bord.
 *
 * Le tableau de bord par défaut de Payload est une grille de collections :
 * « Chantiers », « Photos », « Comptes ». C'est une carte de la base de
 * données, présentée à quelqu'un qui ne sait pas ce qu'est une collection et
 * qui n'a pas de raison de l'apprendre.
 *
 * Ce panneau met devant les trois choses qu'un client vient réellement faire,
 * et il dit en une phrase à quoi sert l'écran sur lequel il vient d'arriver.
 * Le reste de la page continue d'exister dessous, pour les jours où il faut
 * fouiller.
 */
export function Accueil() {
  const actions = [
    {
      href: chemins.publier,
      titre: adminAccueil.publier.titre,
      texte: adminAccueil.publier.texte,
      principale: true,
    },
    {
      href: "/admin/collections/chantiers",
      titre: adminAccueil.gerer.titre,
      texte: adminAccueil.gerer.texte,
      principale: false,
    },
    {
      href: chemins.accueil,
      titre: adminAccueil.voir.titre,
      texte: adminAccueil.voir.texte,
      principale: false,
    },
  ];

  return (
    <section className="panneau-atelier">
      <h2 className="panneau-atelier__titre">{adminAccueil.titre}</h2>
      <p className="panneau-atelier__intro">{adminAccueil.intro}</p>

      <div className="panneau-atelier__actions">
        {actions.map((action) => (
          <a
            key={action.href}
            href={action.href}
            className={
              action.principale
                ? "panneau-atelier__action panneau-atelier__action--principale"
                : "panneau-atelier__action"
            }
          >
            <span className="panneau-atelier__action-titre">{action.titre}</span>
            <span className="panneau-atelier__action-texte">{action.texte}</span>
          </a>
        ))}
      </div>
    </section>
  );
}

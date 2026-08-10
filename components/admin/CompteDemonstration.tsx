import { compteExemple, demonstration } from "../../content/fr/exemple";

/**
 * Le compte de démonstration, affiché au-dessus du formulaire de connexion du
 * back-office.
 *
 * C'est la vraie porte. L'espace atelier sert à publier un chantier depuis un
 * téléphone, et il a sa propre connexion ; le back-office, lui, se trouve ici,
 * et un visiteur qui arrive sur cet écran sans identifiants n'a nulle part où
 * les chercher. Il repart, alors qu'il avait déjà décidé d'essayer.
 *
 * Les styles sont écrits en ligne. L'interface d'administration de Payload
 * porte sa propre feuille de style et ne voit pas celle du site public, donc
 * une classe utilitaire n'y produirait rien du tout.
 */
export function CompteDemonstration() {
  // Même règle qu'ailleurs, et pour la même raison : par défaut oui. Un oubli
  // de réglage laisse le bloc, ce qui se voit tout de suite chez un client.
  // L'oubli inverse est silencieux, et il coûte un visiteur.
  if (process.env.SITE_DEMONSTRATION === "non") return null;

  const ligne = {
    display: "flex",
    gap: "0.6rem",
    flexWrap: "wrap" as const,
    margin: "0.25rem 0",
  };
  const valeur = {
    fontFamily: "ui-monospace, monospace",
    userSelect: "all" as const,
  };

  return (
    <div
      style={{
        border: "1px solid var(--theme-elevation-150)",
        borderRadius: "4px",
        padding: "1rem 1.15rem",
        marginBottom: "1.5rem",
        fontSize: "0.85rem",
        lineHeight: 1.6,
      }}
    >
      <strong>{demonstration.titre}</strong>
      <p style={{ margin: "0.4rem 0 0.8rem", color: "var(--theme-elevation-600)" }}>
        {demonstration.intro}
      </p>
      <div style={ligne}>
        <span style={{ color: "var(--theme-elevation-600)" }}>
          {demonstration.courrielLibelle}
        </span>
        {/* user-select: all, pour que le double-clic prenne l'adresse entière.
            Un identifiant recopié à la main se recopie de travers une fois sur
            trois, et l'erreur ressemble alors à un mot de passe refusé. */}
        <span style={valeur}>{compteExemple.courriel}</span>
      </div>
      <div style={ligne}>
        <span style={{ color: "var(--theme-elevation-600)" }}>
          {demonstration.motDePasseLibelle}
        </span>
        <span style={valeur}>{compteExemple.motDePasse}</span>
      </div>
    </div>
  );
}

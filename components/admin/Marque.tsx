import { entreprise } from "../../content/fr/site";
import { Logo } from "../Logo";

/**
 * La marque du client à la place de celle de Payload.
 *
 * Le logo par défaut de l'écran de connexion et de l'en-tête est celui de
 * l'éditeur du CMS. Sur un outil qu'on livre à un client, c'est la première
 * chose qui dit « ceci n'est pas votre site, c'est un produit qu'on vous a
 * installé ». Le remplacer coûte deux composants et change complètement la
 * façon dont l'écran est reçu.
 *
 * `Marque` est le grand format, affiché sur l'écran de connexion.
 */
export function Marque() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "0.9rem" }}>
      <Logo className="marque-admin" />
      <span>
        <span
          style={{
            display: "block",
            fontFamily: "Georgia, serif",
            fontSize: "1.6rem",
            lineHeight: 1.1,
          }}
        >
          {entreprise.nom}
        </span>
        <span
          style={{
            display: "block",
            marginTop: "0.3rem",
            fontSize: "0.68rem",
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            opacity: 0.7,
          }}
        >
          {entreprise.metier} · {entreprise.ville}
        </span>
      </span>
    </div>
  );
}

/** `Icone` est le petit format, affiché dans l'en-tête de l'administration. */
export function Icone() {
  return <Logo className="marque-admin marque-admin-petite" />;
}

import { headers } from "next/headers";
import { getPayload } from "payload";

import { FormulaireMotDePasse } from "../../../../components/espace/FormulaireMotDePasse";
import config from "../../../../payload.config";

export const dynamic = "force-dynamic";

export default async function EcranCompte() {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: await headers() });

  return (
    <FormulaireMotDePasse
      id={String(user?.id ?? "")}
      courriel={typeof user?.email === "string" ? user.email : ""}
    />
  );
}

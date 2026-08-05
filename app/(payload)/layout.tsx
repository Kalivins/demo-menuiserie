/* Fichier d'ossature Payload. Adapté du gabarit officiel : il monte
   l'interface d'administration dans l'application Next. */
import config from "@payload-config";
import "@payloadcms/next/css";
import type { ServerFunctionClient } from "payload";
import { handleServerFunctions, RootLayout } from "@payloadcms/next/layouts";
import React from "react";

import { importMap } from "./admin/importMap.js";

/**
 * L'habillage du back-office.
 *
 * Payload 3 n'a pas de réglage `admin.css` : la feuille se charge par un
 * import ordinaire depuis cette mise en page, après celle de Payload, ce qui
 * lui donne le dernier mot sur les variables de thème.
 */
import "./admin.css";

type Args = {
  children: React.ReactNode;
};

const serverFunction: ServerFunctionClient = async function (args) {
  "use server";
  return handleServerFunctions({ ...args, config, importMap });
};

const Layout = ({ children }: Args) => (
  <RootLayout
    config={config}
    importMap={importMap}
    serverFunction={serverFunction}
  >
    {children}
  </RootLayout>
);

export default Layout;

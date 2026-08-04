import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

/**
 * `standalone` parce que l'image de production ne doit embarquer que ce qui
 * sert à répondre. Sans ça, le conteneur final trimballe l'intégralité de
 * node_modules, dont Payload et sharp, et l'image double de taille.
 */
const nextConfig: NextConfig = {
  output: "standalone",
  outputFileTracingIncludes: {
    "/api/**": ["./node_modules/sharp/**"],
  },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });

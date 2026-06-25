import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack(config) {
    config.resolve.alias["@stemmotion/project-schema"] = path.resolve(
      __dirname,
      "../../packages/project-schema/src/index.ts"
    );
    // Resolve zod from this app's node_modules when loading the schema package
    config.resolve.alias["zod"] = path.resolve(__dirname, "node_modules/zod");
    return config;
  },
};

export default nextConfig;

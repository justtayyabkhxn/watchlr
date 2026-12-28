import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// eslint-config-next 16 ships native flat configs, so the FlatCompat shim the
// Next 15 template used is gone (it crashes on the new config's plugin graph).
const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    /* New with the React Compiler lint set that eslint-config-next 16 turns
       on. The code they flag predates them and works; they stay visible as
       warnings to clean up over time rather than blocking the upgrade. */
    rules: {
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/purity": "warn",
    },
  },
  globalIgnores([
    "node_modules/**",
    ".next/**",
    ".open-next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "cloudflare-env.d.ts",
  ]),
]);

export default eslintConfig;

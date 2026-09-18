import baseConfig from "@gah/config/eslint/base";
import nestConfig from "@gah/config/eslint/nest";
import nextConfig from "@gah/config/eslint/next";
import reactLibraryConfig from "@gah/config/eslint/react-library";

const IGNORES = {
  ignores: [
    "**/dist/**",
    "**/.next/**",
    "**/node_modules/**",
    "**/coverage/**",
    "**/.turbo/**",
    "**/next-env.d.ts",
    "pnpm-lock.yaml",
  ],
};

/** Scope a shared config array to specific file globs */
function withFiles(configs, globs) {
  return configs
    .filter((entry) => entry && !entry.ignores)
    .map((entry) => ({
      ...entry,
      files: globs,
    }));
}

export default [
  IGNORES,
  ...withFiles(nextConfig, ["apps/web/**/*.{ts,tsx}"]),
  ...withFiles(nestConfig, ["apps/api/**/*.ts"]),
  ...withFiles(reactLibraryConfig, ["packages/ui/**/*.{ts,tsx}"]),
  ...withFiles(baseConfig, [
    "packages/types/**/*.ts",
    "packages/config/env/**/*.ts",
    "packages/config/eslint/**/*.js",
  ]),
];

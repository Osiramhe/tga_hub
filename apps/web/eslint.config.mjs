import nextConfig from "@gah/config/eslint/next";

export default [
  ...nextConfig,
  {
    ignores: ["next-env.d.ts"],
  },
];

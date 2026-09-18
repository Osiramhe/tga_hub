/** @type {import('lint-staged').Configuration} */
export default {
  "*.{ts,tsx,js,jsx}": ["pnpm exec eslint --fix", "pnpm exec prettier --write"],
  "*.{json,md,css,yml,yaml}": ["pnpm exec prettier --write"],
};

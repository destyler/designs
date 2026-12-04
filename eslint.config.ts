import parser from "@typescript-eslint/parser"
import typescript from "@typescript-eslint/eslint-plugin"

export default [
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "**/artifacts/**",
      "**/.svelte-kit/**",
      "coverage/**",
      "playgrounds/storybook/stories/**",
    ],
  },
  {
    files: ["**/*.ts", "**/*.tsx"],
    languageOptions: { parser },
    plugins: { "@typescript-eslint": typescript },
    rules: {
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { prefer: "type-imports" },
      ],
      "no-debugger": "error",
      "no-duplicate-imports": ["error", { allowSeparateTypeImports: true }],
    },
  },
]

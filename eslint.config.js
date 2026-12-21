const expoConfig = require("eslint-config-expo/flat");
const { defineConfig } = require("eslint/config");

module.exports = defineConfig([
  expoConfig,
  {
    ignores: [".expo/", ".expo-export-check/", "node_modules/"],
    rules: {
      "import/no-named-as-default-member": "off",
    },
  },
  {
    // The five tab destinations live once, inside MainTabs. Reach them with navigateToTab(), never by
    // route name, which would push a second copy of the screen without the tab bar (MOB-P01-005).
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["**/__tests__/**"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "CallExpression[callee.property.name=/^(navigate|replace|push)$/][arguments.0.value=/^(Home|Plans|Quizzes|Library|Account)$/]",
          message: "Use navigateToTab(navigation, tab) from src/navigation/navigateToTab.ts to reach a main tab.",
        },
      ],
    },
  },
]);

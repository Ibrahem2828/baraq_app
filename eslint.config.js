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
]);

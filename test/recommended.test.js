import assert from "node:assert/strict";
import test from "node:test";
import { Linter } from "eslint";
import pluginTS from "typescript-eslint";

import plugin from "../index.js";

const recommendedRules = plugin.configs.recommended.find(
  config => config.rules?.["no-multi-spaces"]
).rules;

test("all recommended configs reject multiple spaces", () => {
  for (const configName of [
    "recommended",
    "recommended-vue",
    "recommended-ts",
    "recommended-vue-ts"
  ]) {
    assert.ok(plugin.configs[configName].some(
      config => config.rules?.["no-multi-spaces"] === "error"
    ));
  }
});

test("recommended config uses standard default parameter spacing", () => {
  const result = new Linter().verifyAndFix(
    "function greet(name=\"World\") {}",
    [{
      rules: {
        "space-infix-ops": recommendedRules["space-infix-ops"]
      }
    }]
  );

  assert.equal(result.output, "function greet(name = \"World\") {}");
});


test("recommended-vue-ts config parses Vue scripts as TypeScript", () => {
  const vueConfig = plugin.configs["recommended-vue-ts"].findLast(
    config => config.files?.includes("**/*.vue") &&
      config.rules?.["vue/block-lang"]
  );

  assert.ok(vueConfig);
  assert.equal(vueConfig.languageOptions.parserOptions.parser, pluginTS.parser);
  assert.deepEqual(vueConfig.rules["vue/block-lang"][1], {
    script: {
      lang: "ts"
    }
  });
});

test("recommended-vue-ts config restricts Vue JSDoc to descriptions", () => {
  const vueConfig = plugin.configs["recommended-vue-ts"].findLast(
    config => config.files?.includes("**/*.vue") &&
      config.rules?.["vue/block-lang"]
  );

  assert.equal(vueConfig.rules["crisp/jsdoc-description-only"], "error");
  assert.equal(vueConfig.rules["crisp/jsdoc-no-param-return"], "error");
  assert.equal(vueConfig.rules["crisp/jsdoc-enforce-access"], "off");
  assert.equal(vueConfig.rules["crisp/vue-setup-group-comment"], "error");
});

test("recommended configs skip JSON block spacing on root JSON files", () => {
  const code = "{\n  \"one\": 1,\n  \"two\": {\n    \"a\": 1\n  }\n}\n";

  for (const configName of ["recommended", "recommended-vue"]) {
    const linter = new Linter({
      cwd: "/project"
    });

    const lint = (filename) => {
      return linter.verify(code, plugin.configs[configName], {
        filename: filename
      }).filter((message) => {
        return message.ruleId === "crisp/json-block-spacing";
      });
    };

    assert.equal(lint("/project/package.json").length, 0);
    assert.equal(lint("/project/src/locales/en.json").length, 1);
  }
});

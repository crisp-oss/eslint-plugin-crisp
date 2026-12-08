import rule from "../../rules/types-block-order.js";
import createRuleTester from "../rule-tester.js";

const ruleTester = createRuleTester();

const header = (section) => {
  return `/**************************************************************************\n * ${section}\n ***************************************************************************/\n\n`;
};

const TYPES = header("TYPES");
const CONSTANTS = header("CONSTANTS");

const EXTERNAL = (
  "/** @import { App as VueApp } from \"vue\" */\n" +
  "/** @import { Pinia } from \"pinia\" */\n" +
  "/** @import { Router, RouterHistory } from \"vue-router\" */\n" +
  "/** @import { Website, WebsiteIncludeScript, WebsiteIncludeStyle } from \"@crisp-im/crisp-library-helpdesk\" */\n"
);

const INTERNAL = (
  "/** @import { website, plugin_settings } from \"#relay/types/website\" */\n" +
  "/** @import { PageProps } from \"#shared/contract/types\" */\n"
);

const LOCAL = (
  "/** @import { Translations } from \"@/i18n.js\" */\n" +
  "/** @import { ApiClient } from \"@/injections.js\" */\n"
);

const TYPEDEF = (
  "/**\n" +
  " * @typedef  {object} AppInstance\n" +
  " * @property {VueApp} app\n" +
  " * @property {Pinia}  pinia\n" +
  " * @property {Router} router\n" +
  " */\n"
);

const OTHER_TYPEDEF = (
  "/**\n" +
  " * @typedef  {object} OtherInstance\n" +
  " * @property {VueApp} app\n" +
  " */\n"
);

const WELL_ORDERED = (
  TYPES + EXTERNAL + "\n" + INTERNAL + "\n" + LOCAL + "\n" + TYPEDEF
);

ruleTester.run("types-block-order", rule, {
  valid: [
    // All groups, well-ordered
    WELL_ORDERED,

    // Single entries
    TYPES + TYPEDEF,
    TYPES + "/** @import { Pinia } from \"pinia\" */\n",

    // Some groups only
    TYPES + EXTERNAL + "\n" + TYPEDEF,
    TYPES + INTERNAL + "\n" + LOCAL,

    // Packages (including scoped ones) together, then any '#' sources \
    //   together, then '@/' sources and file paths together
    TYPES +
      "/** @import { Pinia } from \"pinia\" */\n" +
      "/** @import { Library } from \"@scope/library\" */\n" +
      "/** @import { readFile } from \"node:fs\" */\n\n" +
      "/** @import { Relay } from \"#relay/types\" */\n" +
      "/** @import { Anything } from \"#anything/else\" */\n\n" +
      "/** @import { Shared } from \"#@/shared.js\" */\n" +
      "/** @import { Other } from \"#@other/types\" */\n\n" +
      "/** @import { Main } from \"@/main.js\" */\n" +
      "/** @import { Helper } from \"./helper.js\" */\n" +
      "/** @import { Other } from \"../other.js\" */\n",

    // Type definitions, with or without blank lines between them
    TYPES + TYPEDEF + "\n" + OTHER_TYPEDEF,
    TYPES + TYPEDEF + OTHER_TYPEDEF,
    TYPES +
      "/** @typedef {import(\"vue\").App} VueApp */\n" +
      "/** @callback Handler */\n",

    // Comments outside of the 'TYPES' block
    TYPEDEF + "\n" + "/** @import { Pinia } from \"pinia\" */\n",
    WELL_ORDERED + "\n" + CONSTANTS + "/** @import { Pinia } from \"pinia\" */\n",

    // Non-type comments are ignored
    TYPES +
      "/** @import { Pinia } from \"pinia\" */\n\n" +
      "/** Some regular comment */\n\n" +
      TYPEDEF
  ],

  invalid: [
    // Groups not separated
    {
      code: TYPES + EXTERNAL + INTERNAL + LOCAL,
      output: TYPES + EXTERNAL + "\n" + INTERNAL + "\n" + LOCAL,
      errors: [
        {
          message: "Groups of package imports and '#' imports must be separated by exactly one blank line.",
          line: 9
        },
        {
          message: "Groups of '#' imports and '@/' and file path imports must be separated by exactly one blank line.",
          line: 11
        }
      ]
    },

    // Groups separated by too many blank lines
    {
      code: TYPES + EXTERNAL + "\n\n" + TYPEDEF,
      output: TYPES + EXTERNAL + "\n" + TYPEDEF,
      errors: [
        {
          message: "Groups of package imports and type definitions must be separated by exactly one blank line."
        }
      ]
    },

    // Type definition before imports
    {
      code: TYPES + TYPEDEF + "\n \n" + "/** @import { App as VueApp } from \"vue\" */\n",
      output: TYPES + "/** @import { App as VueApp } from \"vue\" */\n\n" + TYPEDEF,
      errors: [
        {
          message: "Type package imports must be placed before type definitions."
        }
      ]
    },

    // Scoped packages are package imports, not '@/' imports
    {
      code: TYPES +
        "/** @import { Main } from \"@/main.js\" */\n\n" +
        "/** @import { Library } from \"@scope/library\" */\n",
      output: TYPES +
        "/** @import { Library } from \"@scope/library\" */\n\n" +
        "/** @import { Main } from \"@/main.js\" */\n",
      errors: [
        {
          message: "Type package imports must be placed before '@/' and file path imports."
        }
      ]
    },

    // '#@' sources must come after other '#' sources
    {
      code: TYPES +
        "/** @import { Main } from \"#@/main.js\" */\n" +
        "/** @import { Relay } from \"#relay/types\" */\n",
      output: TYPES +
        "/** @import { Relay } from \"#relay/types\" */\n\n" +
        "/** @import { Main } from \"#@/main.js\" */\n",
      errors: [
        {
          message: "Type '#' imports must be placed before '#@' imports."
        }
      ]
    },

    // '#' and '#@' sources are separate groups
    {
      code: TYPES +
        "/** @import { Relay } from \"#relay/types\" */\n" +
        "/** @import { Main } from \"#@/main.js\" */\n",
      output: TYPES +
        "/** @import { Relay } from \"#relay/types\" */\n\n" +
        "/** @import { Main } from \"#@/main.js\" */\n",
      errors: [
        {
          message: "Groups of '#' imports and '#@' imports must be separated by exactly one blank line."
        }
      ]
    },

    // Wrong order between import groups
    {
      code: TYPES + LOCAL + "\n" + EXTERNAL,
      output: TYPES + EXTERNAL + "\n" + LOCAL,
      errors: [
        {
          message: "Type package imports must be placed before '@/' and file path imports."
        },
        {
          message: "Type package imports must be placed before '@/' and file path imports."
        },
        {
          message: "Type package imports must be placed before '@/' and file path imports."
        },
        {
          message: "Type package imports must be placed before '@/' and file path imports."
        }
      ]
    },

    // Blank lines within an import group
    {
      code: TYPES +
        "/** @import { App } from \"vue\" */\n\n" +
        "/** @import { Pinia } from \"pinia\" */\n",
      output: TYPES +
        "/** @import { App } from \"vue\" */\n" +
        "/** @import { Pinia } from \"pinia\" */\n",
      errors: [
        {
          message: "Type package imports must not be separated by blank lines."
        }
      ]
    },

    // Too many blank lines between type definitions
    {
      code: TYPES + TYPEDEF + "\n\n" + OTHER_TYPEDEF,
      output: TYPES + TYPEDEF + "\n" + OTHER_TYPEDEF,
      errors: [
        {
          message: "Type definitions must be separated by at most one blank line."
        }
      ]
    }
  ]
});

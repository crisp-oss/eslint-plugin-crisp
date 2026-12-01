import rule from "../../rules/import-group-order.js";
import createRuleTester, { createVueRuleTester } from "../rule-tester.js";

const ruleTester = createRuleTester();

const projectGroups = [
  "PROJECT: LIBRARIES",
  "PROJECT: COMPONENTS",
  "PROJECT: POPUPS",
  "PROJECT: MIXINS",
  "PROJECT: COMPOSABLES",
  "PROJECT: STORE",
  "PROJECT: ROUTER",
  "PROJECT: MANAGERS",
  "PROJECT: SERVICES",
  "PROJECT: MAIN",
  "PROJECT: COMMONS",
  "PROJECT: FILTERS",
  "PROJECT: HELPERS",
  "PROJECT: BOOTSTRAP",
  "PROJECT: PLATFORMS"
];

const groupOrder = ["NPM", ...projectGroups, "TYPES"];

ruleTester.run("import-group-order", rule, {
  valid: [
    {
      code: [
        "// NPM",
        "import lodash from \"lodash\";",
        "// PROJECT: COMPONENTS",
        "import Button from \"@/components/Button.js\";",
        "// PROJECT: HELPERS",
        "import helper from \"@/helpers/helper.js\";",
        "// TYPES",
        "import \"./types.js\";"
      ].join("\n")
    },
    {
      code: "// PROJECT: UNKNOWN\nimport value from \"./value.js\";"
    },
    {
      code: "import first from \"first\";\nimport second from \"second\";"
    },
    {
      code: [
        "// NPM",
        "import first from \"first\";",
        "import second from \"second\";",
        "// Ordinary comment between imports in the same group",
        "import third from \"third\";",
        "// PROJECT: MANAGERS",
        "import http from \"@/managers/http\";",
        "import auth from \"@/managers/auth\";",
        "// PROJECT: SERVICES",
        "import website from \"@/services/website\";"
      ].join("\n")
    },
    {
      code: [
        "// NPM: MAIN",
        "import main from \"main\";",
        "// NPM: OTHER",
        "import other from \"other\";",
        "// NPM",
        "import dependency from \"dependency\";",
        ...projectGroups.flatMap((group, index) => [
          `// ${group}`,
          `import value${index} from "module${index}";`
        ]),
        "// TYPES",
        "import \"./types.js\";"
      ].join("\n")
    },
    {
      code: [
        "// PROJECT: CUSTOM",
        "import custom from \"custom\";",
        "// PROJECT: HELPERS",
        "import helper from \"helper\";"
      ].join("\n")
    }
  ],

  invalid: [
    {
      code: [
        "// PROJECT: HELPERS",
        "import helper from \"@/helpers/helper.js\";",
        "// NPM",
        "import lodash from \"lodash\";"
      ].join("\n"),
      errors: [
        {
          message: "Import group 'NPM' should be before 'PROJECT: HELPERS' group."
        }
      ]
    },
    {
      code: [
        "// NPM",
        "import lodash from \"lodash\";",
        "// TYPES",
        "import \"./types.js\";",
        "// PROJECT: COMPONENTS",
        "import Button from \"@/components/Button.js\";"
      ].join("\n"),
      errors: [
        {
          message: "Import group 'PROJECT: COMPONENTS' should be before 'TYPES' group."
        }
      ]
    },
    ...[...groupOrder, "PROJECT: CUSTOM", "NPM: MAIN"].map(group => ({
      code: [
        `// ${group}`,
        "import first from \"first\";",
        `// ${group}`,
        "import second from \"second\";"
      ].join("\n"),
      errors: [
        {
          messageId: "duplicateGroup",
          data: { groupName: group },
          line: 3
        }
      ]
    })),
    {
      code: [
        "// PROJECT: MANAGERS",
        "import auth from \"@/managers/auth\";",
        "// PROJECT: SERVICES",
        "import website from \"@/services/website\";",
        "// PROJECT: MANAGERS",
        "import http from \"@/managers/http\";"
      ].join("\n"),
      errors: [
        {
          messageId: "duplicateGroup",
          data: { groupName: "PROJECT: MANAGERS" },
          line: 5
        }
      ]
    },
    {
      code: [
        "// PROJECT: HELPERS",
        "// PROJECT: HELPERS",
        "import helper from \"helper\";"
      ].join("\n"),
      errors: [
        {
          messageId: "duplicateGroup",
          data: { groupName: "PROJECT: HELPERS" },
          line: 2
        }
      ]
    },
    {
      code: [
        "// PROJECT: HELPERS",
        "import first from \"first\";",
        "// project: helpers",
        "import second from \"second\";"
      ].join("\n"),
      errors: [
        {
          messageId: "duplicateGroup",
          data: { groupName: "PROJECT: HELPERS" },
          line: 3
        }
      ]
    },
    ...projectGroups.map(group => ({
      code: [
        "// TYPES",
        "import \"./types.js\";",
        `// ${group}`,
        "import value from \"value\";"
      ].join("\n"),
      errors: [
        {
          message: `Import group '${group}' should be before 'TYPES' group.`
        }
      ]
    })),
    ...groupOrder.slice(1).map((group, index) => ({
      code: [
        `// ${group}`,
        "import first from \"first\";",
        `// ${groupOrder[index]}`,
        "import second from \"second\";"
      ].join("\n"),
      errors: [
        {
          message: `Import group '${groupOrder[index]}' should be before '${group}' group.`
        }
      ]
    })),
    {
      code: [
        "// PROJECT: SERVICES",
        "import service from \"service\";",
        "// PROJECT: MANAGERS",
        "import manager from \"manager\";"
      ].join("\n"),
      errors: [
        {
          message: "Import group 'PROJECT: MANAGERS' should be before 'PROJECT: SERVICES' group."
        }
      ]
    },
    {
      code: [
        "// PROJECT: HELPERS",
        "import helper from \"helper\";",
        "// NPM: MAIN",
        "import main from \"main\";"
      ].join("\n"),
      errors: [
        {
          message: "Import group 'NPM: MAIN' should be before 'PROJECT: HELPERS' group."
        }
      ]
    }
  ]
});

const vueRuleTester = createVueRuleTester();

vueRuleTester.run("import-group-order (Vue)", rule, {
  valid: [
    {
      filename: "Component.vue",
      code: [
        "<script>",
        "// PROJECT: MANAGERS",
        "import first from \"first\";",
        "import second from \"second\";",
        "// PROJECT: SERVICES",
        "import service from \"service\";",
        "</script>"
      ].join("\n")
    }
  ],
  invalid: [
    {
      filename: "WebsiteIndex.vue",
      code: [
        "<script>",
        "// NPM",
        "import { defineComponent } from \"vue\";",
        "// PROJECT: MANAGERS",
        "import NotificationsManager from \"@/managers/notifications\";",
        "// PROJECT: MIXINS",
        "import RouteMixin from \"@shared/mixins/common/RouteMixin\";",
        "// PROJECT: HELPERS",
        "import UtilitiesHelper from \"@shared/helpers/common/utilities\";",
        "</script>"
      ].join("\n"),
      errors: [
        {
          message: "Import group 'PROJECT: MIXINS' should be before 'PROJECT: MANAGERS' group.",
          line: 7
        }
      ]
    },
    {
      filename: "Component.vue",
      code: [
        "<script>",
        "// PROJECT: MANAGERS",
        "import first from \"first\";",
        "// PROJECT: SERVICES",
        "import service from \"service\";",
        "// PROJECT: MANAGERS",
        "import second from \"second\";",
        "</script>"
      ].join("\n"),
      errors: [
        {
          messageId: "duplicateGroup",
          data: { groupName: "PROJECT: MANAGERS" },
          line: 6
        }
      ]
    }
  ]
});

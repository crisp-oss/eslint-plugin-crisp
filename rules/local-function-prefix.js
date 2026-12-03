const FUNCTION_PREFIX = "_fn_";

const FUNCTION_TYPES = [
  "ArrowFunctionExpression",
  "FunctionExpression"
];

export default {
  meta: {
    type: "suggestion",
    docs: {
      description: "Require local anonymous functions assigned to `let` variables to be prefixed with `_fn_`.",
      category: "Stylistic Issues",
      recommended: false
    },
    schema: [],
    messages: {
      localFunctionPrefix:
        "Local function '{{ name }}' should be prefixed with '_fn_' (eg. '{{ expected }}')."
    }
  },

  create(context) {
    return {
      VariableDeclaration(node) {
        if (node.kind !== "let") {
          return;
        }

        for (const declaration of node.declarations) {
          if (
            declaration.id.type !== "Identifier" ||
            !declaration.init ||
            !FUNCTION_TYPES.includes(declaration.init.type)
          ) {
            continue;
          }

          const name = declaration.id.name;

          // Names not starting with '_' are handled by the variable-names rule
          if (!name.startsWith("_") || name.startsWith(FUNCTION_PREFIX)) {
            continue;
          }

          context.report({
            node: declaration.id,
            messageId: "localFunctionPrefix",

            data: {
              name: name,
              expected: `${FUNCTION_PREFIX}${name.replace(/^_+/, "")}`
            }
          });
        }
      }
    };
  }
};

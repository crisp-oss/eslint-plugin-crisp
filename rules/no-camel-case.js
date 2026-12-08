// Names mixing lowercase and uppercase letters (eg. 'myValue', 'MyValue')
const LOWERCASE_REGEX = /[a-z]/;
const UPPERCASE_REGEX = /[A-Z]/;

const isCamelCase = (name) => {
  return LOWERCASE_REGEX.test(name) && UPPERCASE_REGEX.test(name);
};

// Unwrap member accesses and chains (eg. 'require("x").y?.z') to their root
const getRootExpression = (node) => {
  let current = node;

  while (current) {
    if (current.type === "ChainExpression") {
      current = current.expression;
    } else if (current.type === "MemberExpression") {
      current = current.object;
    } else if (current.type === "AwaitExpression") {
      current = current.argument;
    } else {
      return current;
    }
  }

  return current;
};

// Whether a value is imported from a module (eg. 'require("x")', \
//   'await import("x")')
const isModuleImport = (node) => {
  const root = getRootExpression(node);

  return (
    root?.type === "ImportExpression" ||
    (
      root?.type === "CallExpression" &&
      root.callee.type === "Identifier" &&
      root.callee.name === "require"
    )
  );
};

// Collect identifiers bound by a declaration pattern (eg. destructuring)
const collectBoundIdentifiers = (pattern, identifiers = []) => {
  if (!pattern) {
    return identifiers;
  }

  switch (pattern.type) {
    case "Identifier": {
      identifiers.push(pattern);

      break;
    }

    case "ObjectPattern": {
      pattern.properties.forEach((property) => {
        collectBoundIdentifiers(
          (property.type === "RestElement") ? property.argument : property.value,
          identifiers
        );
      });

      break;
    }

    case "ArrayPattern": {
      pattern.elements.forEach((element) => {
        collectBoundIdentifiers(element, identifiers);
      });

      break;
    }

    case "RestElement": {
      collectBoundIdentifiers(pattern.argument, identifiers);

      break;
    }

    case "AssignmentPattern": {
      collectBoundIdentifiers(pattern.left, identifiers);

      break;
    }
  }

  return identifiers;
};

export default {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Disallow camelCase in variables declared with var, let or const, class members and 'this' properties (use snake_case instead).",
      category: "Stylistic Issues",
      recommended: false
    },

    schema: [{
      type: "object",
      properties: {
        exceptions: {
          type: "array",
          items: { type: "string" },
          uniqueItems: true
        }
      },
      additionalProperties: false
    }],

    messages: {
      noCamelCase:
        "{{ kind }} '{{ name }}' should not use camelCase. Use snake_case instead."
    }
  },

  create(context) {
    const options = context.options[0] || {};
    const exceptions = options.exceptions || [];

    const check = (node, name, kind) => {
      if (isCamelCase(name) && !exceptions.includes(name)) {
        context.report({
          node: node,
          messageId: "noCamelCase",

          data: {
            kind: kind,
            name: name
          }
        });
      }
    };

    // Class member keys (eg. 'readyFunction()', 'fooBar = 1', '#fooBar')
    const checkClassMember = (node, kind) => {
      if (
        !node.computed &&
        (node.key.type === "Identifier" || node.key.type === "PrivateIdentifier")
      ) {
        check(node.key, node.key.name, kind);
      }
    };

    return {
      VariableDeclarator(node) {
        // Values imported from modules may keep their original names
        if (isModuleImport(node.init)) {
          return;
        }

        collectBoundIdentifiers(node.id).forEach((identifier) => {
          check(identifier, identifier.name, "Variable");
        });
      },

      MethodDefinition(node) {
        if (node.kind !== "constructor") {
          checkClassMember(node, "Method");
        }
      },

      PropertyDefinition(node) {
        checkClassMember(node, "Property");
      },

      // Properties assigned to 'this' (eg. 'this.__localesMap = {}')
      AssignmentExpression(node) {
        const target = node.left;

        if (
          target.type === "MemberExpression" &&
          target.object.type === "ThisExpression" &&
          !target.computed &&
          (
            target.property.type === "Identifier" ||
            target.property.type === "PrivateIdentifier"
          )
        ) {
          check(target.property, target.property.name, "Property");
        }
      }
    };
  }
};

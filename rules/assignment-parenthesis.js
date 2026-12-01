const COMPARISON_OPERATORS = new Set([
  "==",
  "===",
  "!=",
  "!==",
  "<",
  "<=",
  ">",
  ">=",
  "in",
  "instanceof"
]);

/**
 * Checks whether a value is a ternary or a boolean condition (eg. \
 *   'a ? b : c', 'a || b', 'a && b', 'a ?? b' or 'a === b')
 */
function isConditionValue(node) {
  return (
    node.type === "ConditionalExpression" ||
    node.type === "LogicalExpression" ||
    (
      node.type === "BinaryExpression" &&
      COMPARISON_OPERATORS.has(node.operator) === true
    )
  );
}

export default {
  meta: {
    type: "layout",
    fixable: "code",
    docs: {
      description:
        "Require parentheses around ternaries and boolean conditions assigned to variables.",
      category: "Stylistic Issues",
      recommended: false
    },
    schema: [],
    messages: {
      wrapInParenthesis:
        "Ternaries and boolean conditions assigned to variables must be wrapped in parentheses."
    }
  },

  create(context) {
    const sourceCode = context.sourceCode;

    function check(value) {
      if (value === null || isConditionValue(value) === false) {
        return;
      }

      const tokenBefore = sourceCode.getTokenBefore(value);
      const tokenAfter = sourceCode.getTokenAfter(value);

      if (tokenBefore?.value === "(" && tokenAfter?.value === ")") {
        return;
      }

      context.report({
        node: value,
        messageId: "wrapInParenthesis",

        fix(fixer) {
          return [
            fixer.insertTextBefore(value, "("),
            fixer.insertTextAfter(value, ")")
          ];
        }
      });
    }

    return {
      VariableDeclarator(node) {
        check(node.init);
      },

      AssignmentExpression(node) {
        check(node.right);
      }
    };
  }
};

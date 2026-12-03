export default {
  meta: {
    type: "layout",
    docs: {
      description: "Require multiline ternary operators at the beginning of the line.",
      recommended: false
    },
    fixable: "whitespace",
    schema: [],
    messages: {
      leadingOperator: "'{{operator}}' should be placed at the beginning of the line."
    }
  },

  create(context) {
    const sourceCode = context.sourceCode;

    function check(operator) {
      const before = sourceCode.getTokenBefore(operator);
      const after = sourceCode.getTokenAfter(operator);

      if (
        before.loc.end.line !== operator.loc.start.line &&
        operator.loc.end.line === after.loc.start.line
      ) {
        return;
      }

      context.report({
        loc: operator.loc,
        messageId: "leadingOperator",
        data: {
          operator: operator.value
        },

        fix(fixer) {
          const beforeText = sourceCode.text.slice(before.range[1], operator.range[0]);
          const afterText = sourceCode.text.slice(operator.range[1], after.range[0]);

          if (/^\s*$/u.test(beforeText) === false || /^\s*$/u.test(afterText) === false) {
            return null;
          }

          const linebreakBefore = before.loc.end.line !== operator.loc.start.line;
          const linebreakAfter = operator.loc.end.line !== after.loc.start.line;
          const indentation = sourceCode.lines[operator.loc.start.line - 1].match(/^\s*/u)[0];
          const newline = sourceCode.text.includes("\r\n") ? "\r\n" : "\n";
          const spacing = linebreakBefore
            ? beforeText
            : (linebreakAfter ? afterText : `${newline}${indentation}`);

          return fixer.replaceTextRange(
            [before.range[1], after.range[0]],
            `${spacing}${operator.value} `
          );
        }
      });
    }

    return {
      ConditionalExpression(node) {
        const question = sourceCode.getTokenAfter(node.test, token => token.value === "?");
        const conditionEnd = sourceCode.getTokenBefore(question);

        if (conditionEnd.loc.end.line === node.alternate.loc.start.line) {
          return;
        }

        check(question);
        check(sourceCode.getTokenAfter(node.consequent, token => token.value === ":"));
      }
    };
  }
};

export default {
  meta: {
    type: "layout",
    docs: {
      description: "Require aligned leading ternary operators indented one level past the condition.",
      recommended: false
    },
    fixable: "whitespace",
    schema: [],
    messages: {
      leadingOperator: "'{{operator}}' should be placed at the beginning of the line.",
      operatorIndentation: "'{{operator}}' should be indented {{indent}} spaces, one level past the condition."
    }
  },

  create(context) {
    const sourceCode = context.sourceCode;

    function indentation(line) {
      return sourceCode.lines[line - 1].match(/^[ \t]*/u)[0];
    }

    function check(operator, branchEnd, expectedIndent, tokens) {
      const before = sourceCode.getTokenBefore(operator);
      const after = sourceCode.getTokenAfter(operator);
      const prefix = sourceCode.text.slice(
        sourceCode.getIndexFromLoc({ line: operator.loc.start.line, column: 0 }),
        operator.range[0]
      );
      const leading = (
        before.loc.end.line !== operator.loc.start.line &&
        operator.loc.end.line === after.loc.start.line &&
        /^[ \t]*$/u.test(prefix)
      );

      if (leading && prefix === expectedIndent) {
        return;
      }

      context.report({
        loc: operator.loc,
        messageId: leading ? "operatorIndentation" : "leadingOperator",
        data: {
          operator: operator.value,
          indent: expectedIndent.length
        },

        fix(fixer) {
          const beforeText = sourceCode.text.slice(before.range[1], operator.range[0]);
          const afterText = sourceCode.text.slice(operator.range[1], after.range[0]);

          if (
            !leading &&
            (/^\s*$/u.test(beforeText) === false || /^\s*$/u.test(afterText) === false)
          ) {
            return null;
          }

          const linebreakAfter = operator.loc.end.line !== after.loc.start.line;
          const newline = sourceCode.text.includes("\r\n") ? "\r\n" : "\n";
          const originalIndent = indentation(
            linebreakAfter ? after.loc.start.line : operator.loc.start.line
          );
          const delta = expectedIndent.length - originalIndent.length;
          const fixes = [];

          if (leading) {
            fixes.push(fixer.replaceTextRange(
              [operator.range[0] - prefix.length, operator.range[0]],
              expectedIndent
            ));
          } else {
            fixes.push(fixer.replaceTextRange(
              [before.range[1], after.range[0]],
              `${newline}${expectedIndent}${operator.value} `
            ));
          }

          if (delta !== 0) {
            for (let line = after.loc.start.line + 1; line <= branchEnd.loc.end.line; line++) {
              const currentIndent = indentation(line);
              const start = sourceCode.getIndexFromLoc({ line, column: 0 });

              if (
                sourceCode.lines[line - 1].trim() === "" ||
                tokens.some(token => (
                  token.loc.start.line < line &&
                  token.range[0] < start + currentIndent.length &&
                  token.range[1] > start
                ))
              ) {
                continue;
              }

              fixes.push(fixer.replaceTextRange(
                [start, start + currentIndent.length],
                " ".repeat(Math.max(0, currentIndent.length + delta))
              ));
            }
          }

          return fixes;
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

        let start = sourceCode.getFirstToken(node.test);
        let end = sourceCode.getLastToken(node.test);

        while (
          sourceCode.getTokenBefore(start)?.value === "(" &&
          sourceCode.getTokenAfter(end)?.value === ")" &&
          sourceCode.getTokenAfter(end).range[0] < question.range[0]
        ) {
          start = sourceCode.getTokenBefore(start);
          end = sourceCode.getTokenAfter(end);
        }

        let conditionIndent = indentation(start.loc.start.line).length;
        const parent = node.parent;

        if (
          parent?.type === "ConditionalExpression" &&
          (parent.consequent === node || parent.alternate === node)
        ) {
          const parentOperator = parent.consequent === node
            ? sourceCode.getTokenAfter(parent.test, token => token.value === "?")
            : sourceCode.getTokenAfter(parent.consequent, token => token.value === ":");
          const branchStart = sourceCode.getTokenAfter(parentOperator);

          if (
            branchStart.type === "Punctuator" &&
            branchStart.loc.start.line === start.loc.start.line
          ) {
            conditionIndent += 2;
          }
        }

        const expectedIndent = " ".repeat(conditionIndent + 2);
        const colon = sourceCode.getTokenAfter(node.consequent, token => token.value === ":");
        const tokens = sourceCode.getTokens(node, { includeComments: true }).filter(
          token => token.loc.start.line < token.loc.end.line
        );

        check(question, sourceCode.getTokenBefore(colon), expectedIndent, tokens);
        check(colon, sourceCode.getLastToken(node), expectedIndent, tokens);
      }
    };
  }
};

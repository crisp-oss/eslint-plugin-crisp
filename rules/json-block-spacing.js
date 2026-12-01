/**
 * Checks whether a node spans multiple lines
 */
function isMultiline(node) {
  return node.loc.start.line !== node.loc.end.line;
}

export default {
  meta: {
    type: "layout",
    fixable: "whitespace",
    docs: {
      description:
        "Require a blank line between JSON properties when either of them spans multiple lines.",
      category: "Stylistic Issues",
      recommended: false
    },
    schema: [],
    messages: {
      expectedBlankLine:
        "Expected a blank line between JSON properties, as one of them spans multiple lines."
    }
  },

  create(context) {
    const sourceCode = context.sourceCode;

    /**
     * Checks whether there is a blank line between two lines (exclusive)
     */
    function hasBlankLineBetween(startLine, endLine) {
      for (let line = startLine + 1; line < endLine; line++) {
        if (sourceCode.lines[line - 1].trim() === "") {
          return true;
        }
      }

      return false;
    }

    return {
      JSONObjectExpression(node) {
        for (let i = 1; i < node.properties.length; i++) {
          const previous = node.properties[i - 1];
          const current = node.properties[i];

          if (isMultiline(previous) === false && isMultiline(current) === false) {
            continue;
          }

          // Account for comments placed before the current property
          const currentStart = sourceCode.getTokenBefore(current, {
            includeComments: true
          });
          const comma = sourceCode.getTokenAfter(previous);

          const start = (currentStart === comma) ? current : currentStart;

          if (hasBlankLineBetween(previous.loc.end.line, start.loc.start.line)) {
            continue;
          }

          context.report({
            node: current,
            messageId: "expectedBlankLine",

            fix(fixer) {
              // Only fix when the comma ends the previous property line, and \
              //   the next property starts on the following line
              if (
                comma.value !== "," ||
                comma.loc.end.line !== previous.loc.end.line ||
                start.loc.start.line !== comma.loc.end.line + 1
              ) {
                return null;
              }

              return fixer.insertTextAfter(comma, "\n");
            }
          });
        }
      }
    };
  }
};

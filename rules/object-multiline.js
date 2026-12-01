function isComma(token) {
  return token.type === "Punctuator" && token.value === ",";
}

export default {
  meta: {
    type: "layout",
    fixable: "whitespace",
    docs: {
      description:
        "Require object literals, and arrays containing object literals at any depth, to span multiple lines.",
      category: "Stylistic Issues",
      recommended: false
    },
    schema: [],
    messages: {
      objectMultiline:
        "Object literals must span multiple lines, with one property per line.",
      arrayMultiline:
        "Arrays containing objects must span multiple lines, with one element per line."
    }
  },

  create(context) {
    const sourceCode = context.sourceCode;

    /**
     * Collects pairs of consecutive tokens that must be separated by a line break
     */
    function collectGaps(openToken, closeToken, items) {
      const gaps = [];

      // Opening bracket must be followed by a line break
      gaps.push([openToken, sourceCode.getTokenAfter(openToken)]);

      // Each item must start on its own line
      for (let i = 0; i < items.length - 1; i++) {
        const comma = sourceCode.getTokenAfter(items[i], isComma);

        if (comma) {
          gaps.push([comma, sourceCode.getTokenAfter(comma)]);
        }
      }

      // Closing bracket must be preceded by a line break
      gaps.push([sourceCode.getTokenBefore(closeToken), closeToken]);

      return gaps.filter(([before, after]) => {
        return before.loc.end.line === after.loc.start.line;
      });
    }

    function check(node, items, messageId) {
      if (items.length === 0) {
        return;
      }

      const openToken = sourceCode.getFirstToken(node);
      const closeToken = sourceCode.getLastToken(node);
      const gaps = collectGaps(openToken, closeToken, items);

      if (gaps.length === 0) {
        return;
      }

      context.report({
        node: node,
        messageId: messageId,

        fix(fixer) {
          const fixes = gaps
            .filter(([before, after]) => {
              return !sourceCode.commentsExistBetween(before, after);
            })
            .map(([before, after]) => {
              return fixer.replaceTextRange(
                [before.range[1], after.range[0]], "\n"
              );
            });

          return fixes.length > 0 ? fixes : null;
        }
      });
    }

    // Arrays containing an object literal anywhere within their elements \
    //   (eg. '[f({ a: 1 })]'), filled as object literals get visited
    const arraysWithObjects = new Set();

    return {
      ObjectExpression(node) {
        for (let ancestor = node.parent; ancestor; ancestor = ancestor.parent) {
          if (ancestor.type === "ArrayExpression") {
            arraysWithObjects.add(ancestor);
          }
        }

        // A single spread member (eg. '{ ...object }') may stay on one line
        if (
          node.properties.length === 1 &&
          node.properties[0].type === "SpreadElement"
        ) {
          return;
        }

        check(node, node.properties, "objectMultiline");
      },

      "ArrayExpression:exit"(node) {
        if (arraysWithObjects.has(node) === true) {
          check(
            node,
            node.elements.filter((element) => element !== null),
            "arrayMultiline"
          );
        }
      }
    };
  }
};

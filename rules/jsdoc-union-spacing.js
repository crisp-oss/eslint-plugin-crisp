const TYPE_TAG = /^(?:\/\*\*|[ \t]*\*)[ \t]*@(?:param|arg|argument|return|returns|property|prop|type|typedef|yield|yields|throws|exception|this|extends|augments|implements|enum|template)[ \t]+\{/gm;

function findUnions(text, start) {
  const unions = [];
  let depth = 1;
  let quote = null;

  for (let index = start; index < text.length; index++) {
    const character = text[index];

    if (quote) {
      if (character === "\\") {
        index++;
      } else if (character === quote) {
        quote = null;
      }

      continue;
    }

    if (character === "'" || character === '"' || character === "`") {
      quote = character;
    } else if (character === "{") {
      depth++;
    } else if (character === "}") {
      depth--;

      if (depth === 0) {
        return { end: index + 1, unions };
      }
    } else if (character === "|") {
      let left = index;
      let right = index + 1;

      while (left > start && /[ \t]/.test(text[left - 1])) {
        left--;
      }

      // Preserve the JSDoc margin when a multiline type starts a line with "|".
      const lineStart = text.lastIndexOf("\n", index) + 1;

      if (/^[ \t]*\*$/.test(text.slice(lineStart, left))) {
        left = index;
      }

      while (/[ \t]/.test(text[right] ?? "")) {
        right++;
      }

      if (left < index || right > index + 1) {
        unions.push({ index, left, right });
      }
    }
  }

  // Leave unterminated type expressions to JSDoc syntax validation.
  return null;
}

export default {
  meta: {
    type: "layout",
    docs: {
      description: "Disallow spaces around union operators in JSDoc types"
    },
    fixable: "whitespace",
    schema: [],
    messages: {
      unexpectedSpacing: "There must be no spaces around '|' in JSDoc types."
    }
  },

  create(context) {
    const sourceCode = context.sourceCode;

    return {
      Program() {
        for (const comment of sourceCode.getAllComments()) {
          if (comment.type !== "Block" || !comment.value.startsWith("*")) {
            continue;
          }

          const text = sourceCode.getText(comment);
          const tags = new RegExp(TYPE_TAG);

          while (tags.exec(text)) {
            const type = findUnions(text, tags.lastIndex);

            if (!type) {
              continue;
            }

            tags.lastIndex = type.end;

            for (const union of type.unions) {
              const offset = comment.range[0];

              context.report({
                loc: {
                  start: sourceCode.getLocFromIndex(offset + union.index),
                  end: sourceCode.getLocFromIndex(offset + union.index + 1)
                },
                messageId: "unexpectedSpacing",
                fix(fixer) {
                  return fixer.replaceTextRange(
                    [offset + union.left, offset + union.right], "|"
                  );
                }
              });
            }
          }
        }
      }
    };
  }
};

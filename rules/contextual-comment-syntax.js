// Contextual comment labels (eg. 'Notice:', 'Important:', 'Notice #2:')
const CONTEXTUAL_LABEL_REGEX = /^\s*(Notice|Important)(?: #\d+)?:/;

// Directive comments (eg. '// eslint-disable-next-line', '// @ts-ignore')
const DIRECTIVE_COMMENT_REGEX =
  /^\s*(?:eslint|@ts-|ts-|prettier-|global |globals |istanbul|c8 |v8 |jshint|jslint)/;

const CONTINUATION_REGEX = /\\\s*$/;

// Final punctuation (a dot, or an equivalent '!' or '?')
const FINAL_PUNCTUATION_REGEX = /[.!?]$/;

const DEFAULT_MAX_RATIO = 0.3;

// Number of contextual comments always allowed, regardless of the ratio \
//   (eg. files with a single notice and few regular comments)
const DEFAULT_RATIO_CUTOFF = 3;

/**
 * Groups consecutive '//' comments chained with a trailing '\' into logical \
 *   comments (eg. a multi-line notice counts as a single comment)
 */
function groupLineComments(comments) {
  const groups = [];

  let current = null;

  for (const comment of comments) {
    const previous = current?.at(-1);

    if (
      previous &&
      CONTINUATION_REGEX.test(previous.value) &&
      comment.loc.start.line === previous.loc.end.line + 1
    ) {
      current.push(comment);
    } else {
      current = [comment];

      groups.push(current);
    }
  }

  return groups;
}

export default {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Enforce the syntax and density of contextual comments (eg. '// Notice:', '// Important:').",
      category: "Stylistic Issues",
      recommended: false
    },
    fixable: "code",

    schema: [{
      type: "object",
      properties: {
        maxRatio: {
          type: "number",
          minimum: 0,
          maximum: 1
        },

        ratioCutoff: {
          type: "integer",
          minimum: 0
        }
      },
      additionalProperties: false
    }],

    messages: {
      missingFinalDot:
        "'{{ label }}' comments must end with a final dot (or '!' / '?').",
      tooManyContextual:
        "Too many contextual comments ('Notice:', 'Important:'): {{ count }} of {{ total }} '//' comments ({{ percent }}%), above the {{ maxPercent }}% limit."
    }
  },

  create(context) {
    const options = context.options[0] || {};
    const maxRatio = options.maxRatio ?? DEFAULT_MAX_RATIO;
    const ratioCutoff = options.ratioCutoff ?? DEFAULT_RATIO_CUTOFF;
    const sourceCode = context.sourceCode;

    return {
      Program() {
        const lineComments = sourceCode.getAllComments().filter((comment) => {
          return (
            comment.type === "Line" &&
            !DIRECTIVE_COMMENT_REGEX.test(comment.value)
          );
        });

        const groups = groupLineComments(lineComments);
        const contextualGroups = [];

        for (const group of groups) {
          const match = group[0].value.match(CONTEXTUAL_LABEL_REGEX);

          if (!match) {
            continue;
          }

          contextualGroups.push(group);

          // The final dot (or '!' / '?') is expected at the end of the \
          //   last line
          const lastComment = group.at(-1);
          const text = lastComment.value.trimEnd();

          if (!FINAL_PUNCTUATION_REGEX.test(text)) {
            context.report({
              loc: lastComment.loc,
              messageId: "missingFinalDot",

              data: {
                label: match[1]
              },

              fix(fixer) {
                return fixer.replaceText(
                  lastComment,
                  `//${text.replace(CONTINUATION_REGEX, "").trimEnd()}.`
                );
              }
            });
          }
        }

        if (
          contextualGroups.length > ratioCutoff &&
          contextualGroups.length / groups.length > maxRatio
        ) {
          context.report({
            loc: contextualGroups[0][0].loc,
            messageId: "tooManyContextual",

            data: {
              count: String(contextualGroups.length),
              total: String(groups.length),
              percent: String(
                Math.round((contextualGroups.length / groups.length) * 100)
              ),
              maxPercent: String(Math.round(maxRatio * 100))
            }
          });
        }
      }
    };
  }
};

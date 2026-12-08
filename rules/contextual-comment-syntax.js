import {
  CONTEXTUAL_LABEL_REGEX,
  CONTINUATION_REGEX,
  getLineCommentGroups
} from "./utils/contextual-comments.js";

// Final punctuation (a dot, or an equivalent '!' or '?')
const FINAL_PUNCTUATION_REGEX = /[.!?]$/;

export default {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Enforce final punctuation in contextual comments (eg. '// Notice:', '// Important:').",
      category: "Stylistic Issues",
      recommended: false
    },
    fixable: "code",

    schema: [],

    messages: {
      missingFinalDot:
        "'{{ label }}' comments must end with a final dot (or '!' / '?')."
    }
  },

  create(context) {
    const sourceCode = context.sourceCode;

    return {
      Program() {
        const groups = getLineCommentGroups(sourceCode);

        for (const group of groups) {
          const match = group[0].value.match(CONTEXTUAL_LABEL_REGEX);

          if (!match) {
            continue;
          }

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
      }
    };
  }
};

import {
  CONTEXTUAL_LABEL_REGEX,
  getLineCommentGroups
} from "./utils/contextual-comments.js";

const DEFAULT_MAX_RATIO = 0.3;
const DEFAULT_RATIO_CUTOFF = 3;

export default {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Limit the density of contextual comments (eg. '// Notice:', '// Important:').",
      category: "Stylistic Issues",
      recommended: false
    },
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
      tooManyContextual:
        "Too many contextual comments ('Notice:', 'Important:'): {{ count }} of {{ total }} '//' comments ({{ percent }}%), above the {{ maxPercent }}% limit."
    }
  },

  create(context) {
    const options = context.options[0] || {};
    const maxRatio = options.maxRatio ?? DEFAULT_MAX_RATIO;
    const ratioCutoff = options.ratioCutoff ?? DEFAULT_RATIO_CUTOFF;

    return {
      Program() {
        const groups = getLineCommentGroups(context.sourceCode);
        const contextualGroups = groups.filter((group) => {
          return CONTEXTUAL_LABEL_REGEX.test(group[0].value);
        });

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

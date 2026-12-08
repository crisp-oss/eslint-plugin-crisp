// Section comments (eg. '// --> PRIVATE <--'), restarting the ordering
const SECTION_COMMENT_REGEX = /--> (.*) <--/;

/**
 * Returns the visibility of a method from its name prefix ('__' for \
 *   private, '_' for protected), or 'null' for public methods
 */
function getVisibility(name) {
  if (name.startsWith("__")) {
    return "private";
  }

  if (name.startsWith("_")) {
    return "protected";
  }

  return null;
}

export default {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Enforce alphabetical order of protected ('_') and private ('__') class methods.",
      category: "Stylistic Issues",
      recommended: false
    },
    fixable: "code",
    schema: [],
    messages: {
      wrongOrder:
        "{{ visibility }} method '{{ name }}' should be placed before '{{ before }}' (methods must be sorted alphabetically)."
    }
  },

  create(context) {
    const sourceCode = context.sourceCode;

    const isSectionComment = (comment) => {
      return (
        comment.type === "Line" && SECTION_COMMENT_REGEX.test(comment.value)
      );
    };

    const compareNames = (first, second) => {
      const firstName = first.key.name.toLowerCase();
      const secondName = second.key.name.toLowerCase();

      if (firstName < secondName) {
        return -1;
      }

      return (firstName > secondName) ? 1 : 0;
    };

    /**
     * Returns the start of a method, including its leading comments (eg. \
     *   JSDoc), but excluding section comments and trailing comments of the \
     *   previous member
     */
    const getMethodStart = (member) => {
      const previousToken = sourceCode.getTokenBefore(member);
      const comments = sourceCode.getCommentsBefore(member);

      let start = member.range[0];

      for (let index = comments.length - 1; index >= 0; index--) {
        const comment = comments[index];

        if (
          isSectionComment(comment) ||
          (
            previousToken &&
            comment.loc.start.line === previousToken.loc.end.line
          )
        ) {
          break;
        }

        start = comment.range[0];
      }

      return start;
    };

    /**
     * Checks the order of methods within a group, and reports misplaced \
     *   ones with a fix swapping methods across the group positions
     */
    const checkGroup = (methods, visibility) => {
      const slots = methods.map((method) => {
        return [getMethodStart(method), method.range[1]];
      });

      const fix = (fixer) => {
        const sorted = [...methods].sort(compareNames);

        const text = sorted
          .map((method, index) => {
            const separator = (index === 0) ? "" : sourceCode.text.slice(
              slots[index - 1][1], slots[index][0]
            );

            return separator + sourceCode.text.slice(
              getMethodStart(method), method.range[1]
            );
          })
          .join("");

        return fixer.replaceTextRange([slots[0][0], slots.at(-1)[1]], text);
      };

      methods.forEach((method, index) => {
        // First previous method that should come after this one
        const before = methods.slice(0, index).find((previous) => {
          return compareNames(method, previous) < 0;
        });

        if (before !== undefined) {
          context.report({
            node: method.key,
            messageId: "wrongOrder",
            fix: fix,

            data: {
              visibility: (
                visibility.charAt(0).toUpperCase() + visibility.slice(1)
              ),
              name: method.key.name,
              before: before.key.name
            }
          });
        }
      });
    };

    return {
      ClassBody(node) {
        // Methods per group (eg. 'static:private'), within each section
        const groups = [];

        let sectionGroups = new Map();

        for (const member of node.body) {
          if (sourceCode.getCommentsBefore(member).some(isSectionComment)) {
            sectionGroups = new Map();
          }

          if (
            member.type !== "MethodDefinition" ||
            member.kind !== "method" ||
            member.computed ||
            member.key.type !== "Identifier"
          ) {
            continue;
          }

          const visibility = getVisibility(member.key.name);

          if (visibility === null) {
            continue;
          }

          const key = `${member.static ? "static" : "instance"}:${visibility}`;

          if (!sectionGroups.has(key)) {
            const group = {
              visibility: visibility,
              methods: []
            };

            sectionGroups.set(key, group);
            groups.push(group);
          }

          sectionGroups.get(key).methods.push(member);
        }

        for (const group of groups) {
          checkGroup(group.methods, group.visibility);
        }
      }
    };
  }
};

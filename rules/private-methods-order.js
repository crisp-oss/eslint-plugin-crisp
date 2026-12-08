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
    schema: [],
    messages: {
      wrongOrder:
        "{{ visibility }} method '{{ name }}' should be placed before '{{ before }}' (methods must be sorted alphabetically)."
    }
  },

  create(context) {
    const sourceCode = context.sourceCode;

    return {
      ClassBody(node) {
        // Method names seen per group (eg. 'static:private'), within section
        let previousNames = new Map();

        for (const member of node.body) {
          const hasSectionComment = sourceCode
            .getCommentsBefore(member)
            .some((comment) => {
              return (
                comment.type === "Line" &&
                SECTION_COMMENT_REGEX.test(comment.value)
              );
            });

          if (hasSectionComment) {
            previousNames = new Map();
          }

          if (
            member.type !== "MethodDefinition" ||
            member.kind !== "method" ||
            member.computed ||
            member.key.type !== "Identifier"
          ) {
            continue;
          }

          const name = member.key.name;
          const visibility = getVisibility(name);

          if (visibility === null) {
            continue;
          }

          const group = `${member.static ? "static" : "instance"}:${visibility}`;

          if (!previousNames.has(group)) {
            previousNames.set(group, []);
          }

          const groupNames = previousNames.get(group);

          // First previous method that should come after this one
          const before = groupNames.find((previousName) => {
            return name.toLowerCase() < previousName.toLowerCase();
          });

          if (before !== undefined) {
            context.report({
              node: member.key,
              messageId: "wrongOrder",

              data: {
                visibility: (
                  visibility.charAt(0).toUpperCase() + visibility.slice(1)
                ),
                name: name,
                before: before
              }
            });
          }

          groupNames.push(name);
        }
      }
    };
  }
};

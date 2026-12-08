// Section header comments (eg. 'TYPES', 'CONSTANTS')
const HEADER_COMMENT_REGEX = /^\*+\n \* [A-Z][A-Z0-9 _:-]*\n \*+$/;
const TYPES_HEADER_REGEX = /^\*+\n \* TYPES\n \*+$/;

const IMPORT_TAG_REGEX = /@import\b/;
const TYPEDEF_TAG_REGEX = /@(?:typedef|callback)\b/;
const IMPORT_SOURCE_REGEX = /\bfrom\s+["']([^"']+)["']/;

// Project alias paths (eg. '@/i18n.js') and file paths (eg. './x', '../x', \
//   '/x'), as opposed to scoped packages (eg. '@crisp-im/library')
const LOCAL_SOURCE_REGEX = /^(?:@\/|\.{1,2}\/|\/)/;

// Groups, in their expected order
const GROUP_PACKAGE = 0;
const GROUP_HASH = 1;
const GROUP_HASH_AT = 2;
const GROUP_LOCAL = 3;
const GROUP_TYPEDEF = 4;

const GROUP_NAMES = [
  "package imports",
  "'#' imports",
  "'#@' imports",
  "'@/' and file path imports",
  "type definitions"
];

function isHeaderComment(comment) {
  return (
    comment.type === "Block" && HEADER_COMMENT_REGEX.test(comment.value)
  );
}

function isTypesHeaderComment(comment) {
  return comment.type === "Block" && TYPES_HEADER_REGEX.test(comment.value);
}

/**
 * Returns the group of a type comment, or 'null' if not a type comment
 */
function getGroup(comment) {
  if (comment.type !== "Block" || !comment.value.startsWith("*")) {
    return null;
  }

  if (IMPORT_TAG_REGEX.test(comment.value)) {
    const source = comment.value.match(IMPORT_SOURCE_REGEX)?.[1];

    if (!source) {
      return null;
    }

    // Sources starting with '#@' (eg. '#@/types'), placed after other '#' \
    //   sources
    if (source.startsWith("#@")) {
      return GROUP_HASH_AT;
    }

    // Sources starting with '#' (eg. '#relay/types', '#shared/contract')
    if (source.startsWith("#")) {
      return GROUP_HASH;
    }

    // Sources starting with '@/' (eg. '@/i18n.js'), or file paths (eg. \
    //   './helper.js')
    if (LOCAL_SOURCE_REGEX.test(source)) {
      return GROUP_LOCAL;
    }

    // Package names (eg. 'vue', '@crisp-im/library', 'node:fs')
    return GROUP_PACKAGE;
  }

  if (TYPEDEF_TAG_REGEX.test(comment.value)) {
    return GROUP_TYPEDEF;
  }

  return null;
}

/**
 * Returns the allowed numbers of line breaks between two consecutive entries
 */
function getAllowedLineBreaks(previous, current) {
  if (previous.group !== current.group) {
    return [2];
  }

  // Type definitions may span multiple lines, and be spaced out
  if (current.group === GROUP_TYPEDEF) {
    return [1, 2];
  }

  return [1];
}

export default {
  meta: {
    type: "layout",
    docs: {
      description:
        "Enforce the order and spacing of type imports and definitions in the 'TYPES' block.",
      category: "Stylistic Issues",
      recommended: false
    },
    fixable: "code",
    schema: [],
    messages: {
      wrongOrder:
        "Type {{ current }} must be placed before {{ previous }}.",
      groupSpacing:
        "Groups of {{ previous }} and {{ current }} must be separated by exactly one blank line.",
      importSpacing:
        "Type {{ current }} must not be separated by blank lines.",
      typedefSpacing:
        "Type definitions must be separated by at most one blank line."
    }
  },

  create(context) {
    const sourceCode = context.sourceCode;

    return {
      Program() {
        const comments = sourceCode.getAllComments();

        // Locate the 'TYPES' block, ending at the next section header
        const headerIndex = comments.findIndex(isTypesHeaderComment);

        if (headerIndex === -1) {
          return;
        }

        const blockComments = [];

        for (const comment of comments.slice(headerIndex + 1)) {
          if (isHeaderComment(comment)) {
            break;
          }

          blockComments.push(comment);
        }

        const entries = blockComments
          .map((comment) => {
            return {
              comment: comment,
              group: getGroup(comment)
            };
          })
          .filter((entry) => {
            return entry.group !== null;
          });

        if (entries.length < 2) {
          return;
        }

        // Entries can only be rewritten when separated by whitespace only
        const isContiguous = entries.every((entry, index) => {
          if (index === 0) {
            return true;
          }

          const between = sourceCode.text.slice(
            entries[index - 1].comment.range[1],
            entry.comment.range[0]
          );

          return between.trim() === "";
        });

        const fix = isContiguous ? (fixer) => {
          const sorted = entries
            .map((entry, index) => {
              return {
                ...entry,
                index: index
              };
            })
            .sort((first, second) => {
              return (first.group - second.group) || (first.index - second.index);
            });

          const text = sorted
            .map((entry, index) => {
              const separator = (
                index === 0 ? "" :
                  (
                    (
                      entry.group === sorted[index - 1].group &&
                      entry.group !== GROUP_TYPEDEF
                    ) ?
                      "\n" : "\n\n"
                  )
              );

              return separator + sourceCode.getText(entry.comment);
            })
            .join("");

          return fixer.replaceTextRange(
            [entries[0].comment.range[0], entries.at(-1).comment.range[1]],
            text
          );
        } : null;

        let highestGroup = entries[0].group;

        for (let index = 1; index < entries.length; index++) {
          const previous = entries[index - 1];
          const current = entries[index];

          const data = {
            previous: GROUP_NAMES[previous.group],
            current: GROUP_NAMES[current.group]
          };

          // Check order
          if (current.group < highestGroup) {
            context.report({
              loc: current.comment.loc,
              messageId: "wrongOrder",
              fix: fix,

              data: {
                previous: GROUP_NAMES[highestGroup],
                current: GROUP_NAMES[current.group]
              }
            });

            continue;
          }

          highestGroup = current.group;

          // Check spacing (only between directly consecutive entries)
          const between = sourceCode.text.slice(
            previous.comment.range[1],
            current.comment.range[0]
          );

          if (between.trim() !== "") {
            continue;
          }

          const lineBreaks = (
            current.comment.loc.start.line - previous.comment.loc.end.line
          );

          if (!getAllowedLineBreaks(previous, current).includes(lineBreaks)) {
            let messageId = "typedefSpacing";

            if (previous.group !== current.group) {
              messageId = "groupSpacing";
            } else if (current.group !== GROUP_TYPEDEF) {
              messageId = "importSpacing";
            }

            context.report({
              loc: current.comment.loc,
              messageId: messageId,
              fix: fix,
              data: data
            });
          }
        }
      }
    };
  }
};

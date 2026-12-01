export default {
  meta: {
    type: "suggestion",
    docs: {
      description: "Enforce order and uniqueness of import groups",
      category: "Best Practices",
      recommended: false,
    },
    fixable: null, // This rule is not auto-fixable
    messages: {
      duplicateGroup: "Import group '{{groupName}}' must not be repeated.",
    },
  },

  create(context) {
    const groupOrder = [
      "NPM",
      "PROJECT: COMPONENTS",
      "PROJECT: POPUPS",
      "PROJECT: MIXINS",
      "PROJECT: COMPOSABLES",
      "PROJECT: FACTORIES",
      "PROJECT: FILTERS",
      "PROJECT: MANAGERS",
      "PROJECT: SERVICES",
      "PROJECT: HELPERS",
      "PROJECT: PLATFORMS",
      "PROJECT: LIBRARIES",
      "PROJECT: COMMONS",
      "PROJECT: STORE",
      "PROJECT: ROUTER",
      "PROJECT: MAIN",
      "PROJECT: BOOTSTRAP",
      "TYPES",
      // Add any other groups here
    ];

    let lastGroupIndex = -1;
    const existingGroups = new Set();
    const seenGroups = new Set();
    const checkedComments = new Set();

    function findGroupIndex(groupName) {
      // NPM subgroups share the NPM position, but retain their own identities.
      const group = groupName.startsWith("NPM:") ? "NPM" : groupName;
      return groupOrder.indexOf(group);
    }

    function getRelativePositionMessage(currentGroupIndex, groupName) {
      // Search for the nearest group that is present in the file
      for (let i = currentGroupIndex - 1; i >= 0; i--) {
        if (existingGroups.has(groupOrder[i])) {
          return `should be after '${groupOrder[i]}' group`;
        }
      }
      for (let i = currentGroupIndex + 1; i < groupOrder.length; i++) {
        if (existingGroups.has(groupOrder[i])) {
          return `should be before '${groupOrder[i]}' group`;
        }
      }
      return "is out of order";
    }

    function checkGroupOrder(node, currentGroupIndex, groupName) {
      if (currentGroupIndex < lastGroupIndex) {
        const positionMessage = getRelativePositionMessage(currentGroupIndex, groupName);
        context.report({
          node,
          message: `Import group '${groupName}' ${positionMessage}.`,
        });
      }
      lastGroupIndex = Math.max(lastGroupIndex, currentGroupIndex);
    }

    function isGroupComment(comment) {
      const value = comment.value.trim().toUpperCase();
      return (
        comment.type === "Line" &&
        (
          value.startsWith("PROJECT:") ||
          value === "NPM" ||
          value.startsWith("NPM:") ||
          value === "TYPES"
        )
      );
    }

    function updateAndCheckGroup(node) {
      const comments = context.sourceCode.getCommentsBefore(node);
      for (const comment of comments) {
        if (!isGroupComment(comment) || checkedComments.has(comment.range[0])) {
          continue;
        }
        checkedComments.add(comment.range[0]);

        const groupName = comment.value.trim().toUpperCase();
        if (seenGroups.has(groupName)) {
          context.report({
            loc: comment.loc,
            messageId: "duplicateGroup",
            data: { groupName },
          });
          continue;
        }

        const groupIndex = findGroupIndex(groupName);
        if (groupIndex !== -1) {
          checkGroupOrder(node, groupIndex, groupName);
          existingGroups.add(groupOrder[groupIndex]);
        }
        seenGroups.add(groupName);
      }
    }

    return {
      ImportDeclaration: updateAndCheckGroup,
    };
  }
};

// Contextual comment labels (eg. 'Notice:', 'Important:', 'Notice #2:')
export const CONTEXTUAL_LABEL_REGEX = /^\s*(Notice|Important)(?: #\d+)?:/;

// Directive comments (eg. '// eslint-disable-next-line', '// @ts-ignore')
const DIRECTIVE_COMMENT_REGEX =
  /^\s*(?:eslint|@ts-|ts-|prettier-|global |globals |istanbul|c8 |v8 |jshint|jslint)/;

export const CONTINUATION_REGEX = /\\\s*$/;

// Backslash-linked continuation lines count as one logical comment.
export function getLineCommentGroups(sourceCode) {
  const comments = sourceCode.getAllComments().filter((comment) => {
    return (
      comment.type === "Line" &&
      !DIRECTIVE_COMMENT_REGEX.test(comment.value)
    );
  });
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

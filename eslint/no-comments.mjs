const TODO = /^(TODO|FIXME)(\(#\d+\))?: \S/;
const WHY = /^why: \S/i;
const ISSUE_REFERENCE = /#\d+/;

const DIRECTIVES = [
  /^eslint-disable(-next)?-line(\s|$)/,
  /^@ts-expect-error\W+\w/,
  /^prettier-ignore$/,
  /^\/\s*<reference\s/,
  /^@vitest-environment\s+\S/,
];
const BLOCK_DIRECTIVES = [
  /^eslint-(disable|enable)(\s|$)/,
  /^eslint\s+["']?[\w@/-]+["']?\s*:/,
  /^globals?\s+[\p{ID_Start}$_]/u,
];
const JSDOC_TYPE = /^\*\s*@type\s*\{.+\}\s*$/s;

function isAllowed(comment, text, { isOneLine, standsAlone }) {
  if (comment.type === "Shebang") return true;
  if (WHY.test(text)) return isOneLine && !ISSUE_REFERENCE.test(text);
  if (TODO.test(text)) return standsAlone;
  return (
    DIRECTIVES.some((directive) => directive.test(text)) ||
    (comment.type === "Block" &&
      (BLOCK_DIRECTIVES.some((directive) => directive.test(text)) ||
        JSDOC_TYPE.test(comment.value)))
  );
}

export const noComments = {
  meta: {
    type: "suggestion",
    schema: [],
    messages: {
      comment:
        "No comments: the code is the source of truth, so say it with a name, a type or a test. Only a reason the code cannot show stays, as one short `// why: ...` line without issue numbers.",
    },
  },
  create(context) {
    return {
      Program() {
        const { sourceCode } = context;
        let todo;
        for (const comment of sourceCode.getAllComments()) {
          const text = comment.value.replace(/^[\s*]+/, "").trimEnd();
          const { start, end } = comment.loc;
          const standsAlone =
            comment.type === "Line" &&
            sourceCode.lines[start.line - 1].trimStart().startsWith("//");
          const continuesTodo =
            standsAlone &&
            todo?.line + 1 === start.line &&
            todo.column === start.column &&
            /^ {3}\S/.test(comment.value);
          if (continuesTodo || (standsAlone && TODO.test(text)))
            todo = { line: start.line, column: start.column };
          if (
            continuesTodo ||
            isAllowed(comment, text, { isOneLine: start.line === end.line, standsAlone })
          )
            continue;
          context.report({ loc: comment.loc, messageId: "comment" });
        }
      },
    };
  },
};

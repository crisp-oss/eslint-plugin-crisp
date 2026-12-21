const SCOPE_REGEX = /^\s*\*\s*@(public|private|protected)/;
const INTERNAL_REGEX = /^\s*\*\s*@internal/;
const GENERATOR_REGEX = /^\s*\*\s*@generator/;
const CLASS_REGEX = /^\s*\*\s*@class\b/;
const CLASSDESC_REGEX = /^\s*\*\s*@classdesc\s*(.*)/;
const TEMPLATE_REGEX = /^\s*\*\s*@template\b\s*(.*)/;
const PARAM_REGEX = /^\s*\*\s*@param\s*\{/;
const RETURN_REGEX = /^\s*\*\s*@return\s*\{/;
const YIELD_REGEX = /^\s*\*\s*@yields\s*\{/;

/**
 * Extracts a brace-balanced type following a tag (nested types such as
 *   `{{a: string}|null}` would otherwise be cut at the first closing brace)
 */
function matchTypedTag(line, regex) {
  const match = line.match(regex);

  if (!match) {
    return null;
  }

  const start = match.index + match[0].length;
  let depth = 1;

  for (let i = start; i < line.length; i++) {
    if (line[i] === "{") {
      depth++;
    } else if (line[i] === "}") {
      depth--;

      if (depth === 0) {
        return {
          type: line.slice(start, i).trim(),
          rest: line.slice(i + 1).trim()
        };
      }
    }
  }

  return null;
}

function parseJSDoc(jsdoc) {
  const lines = jsdoc.split("\n");
  const params = [];
  const templates = [];
  let returnLine = null;
  let yieldLine = null;
  let classAnnotation = false;
  let classDescription = "";
  let description = "";
  let scope = "";
  let internal = false;
  let generator = false;

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();

    if (line.match(CLASS_REGEX)) {
      classAnnotation = true;
      continue; // Skip this line and continue with the next
    }

    if (line.match(CLASSDESC_REGEX)) {
      classDescription = line.match(CLASSDESC_REGEX)[1];
      continue; // Skip this line and continue with the next
    }

    // If the line matches any of the other regexes, break out of the loop
    if (
      line.match(SCOPE_REGEX) ||
      line.match(INTERNAL_REGEX) ||
      line.match(TEMPLATE_REGEX) ||
      line.match(PARAM_REGEX) ||
      line.match(RETURN_REGEX) ||
      line.match(YIELD_REGEX)
    ) {
      break;
    }

    // Append each line to the description, removing leading " * " if present, and adding a newline character
    description += line.replace(/^\s*\*/, "").trim() + "\n";
  }

  description = description.trim();

  for (const line of lines) {
    const templateMatch = line.match(TEMPLATE_REGEX);
    if (templateMatch) {
      const value = templateMatch[1].trim();
      let typeEnd = 0;
      let depth = 0;

      if (value.startsWith("{")) {
        for (let i = 0; i < value.length; i++) {
          if (value[i] === "{") {
            depth++;
          } else if (value[i] === "}") {
            depth--;

            if (depth === 0) {
              typeEnd = i + 1;
              break;
            }
          }
        }
      }

      templates.push({
        type: typeEnd ? value.slice(1, typeEnd - 1).trim() : "",
        name: value.slice(typeEnd).trim()
      });
    }

    const paramMatch = matchTypedTag(line, PARAM_REGEX);
    if (paramMatch && paramMatch.type && paramMatch.rest) {
      params.push({
        type: paramMatch.type,
        name: paramMatch.rest.split(/\s+/)[0]
      });
    }

    const returnMatch = matchTypedTag(line, RETURN_REGEX);
    if (returnMatch && returnMatch.type) {
      returnLine = { type: returnMatch.type, description: returnMatch.rest };
    }

    const yieldMatch = matchTypedTag(line, YIELD_REGEX);
    if (yieldMatch && yieldMatch.type) {
      yieldLine = { type: yieldMatch.type, description: yieldMatch.rest };
    }

    const scopeMatch = line.match(SCOPE_REGEX);
    if (scopeMatch) {
      scope = scopeMatch[1];
    }

    if (line.match(INTERNAL_REGEX)) {
      internal = true;
    }

    const generatorMatch = line.match(GENERATOR_REGEX);
    if (generatorMatch) {
      generator = true;
    }
  }

  return {
    description,
    scope,
    internal,
    templates,
    params,
    returnLine,
    yieldLine,
    generator
  };
}

function formatJSDoc(parsedJSDoc, indentation=0) {
  let maxTypeLength = 0;
  let indent = " ".repeat(indentation);

  const tagWidth = parsedJSDoc.templates.length ? 8 : 6;

  // Calculate the maximum type length from templates and params
  for (const param of [...parsedJSDoc.templates, ...parsedJSDoc.params]) {
    if (param.type.length > maxTypeLength) {
      maxTypeLength = param.type.length;
    }
  }

  // Check the return/yield type length if it exists
  if (parsedJSDoc.returnLine && parsedJSDoc.returnLine && parsedJSDoc.returnLine.type.length > maxTypeLength && parsedJSDoc.returnLine.description) {
    maxTypeLength = parsedJSDoc.returnLine.type.length;
  } else if (parsedJSDoc.yieldLine && parsedJSDoc.yieldLine && parsedJSDoc.yieldLine.type.length > maxTypeLength && parsedJSDoc.yieldLine.description) {
    maxTypeLength = parsedJSDoc.yieldLine.type.length;
  }

  let jsdoc = "/**\n"

  jsdoc += indent + "* " + parsedJSDoc.description.replace("\n", "\n" + indent + "*   ") + "\n";

  if (parsedJSDoc.scope) {
    jsdoc += indent + "* @" + parsedJSDoc.scope + "\n";
  }

  if (parsedJSDoc.internal) {
    jsdoc += indent + "* @internal\n";
  }

  for (const template of parsedJSDoc.templates) {
    const type = template.type ? `{${template.type}}` : "";
    const paddingType = " ".repeat(Math.max(0, maxTypeLength + 2 - type.length));
    jsdoc += indent + `* @template${type || maxTypeLength ? " " + type + paddingType : ""} ${template.name}`.trimEnd() + "\n";
  }

  if (parsedJSDoc.generator) {
    jsdoc += indent + "* @generator\n";
  }

  // Format params with padding based on maximum type length
  for (const param of parsedJSDoc.params) {
    const paddingType = " ".repeat(Math.max(0, maxTypeLength - param.type.length));
    jsdoc += indent + `* @param${" ".repeat(tagWidth - 5 + 1)}{${param.type}}${paddingType} ${param.name}\n`;
  }

  // Format return with padding based on maximum type length
  if (parsedJSDoc.returnLine) {
    const paddingType = " ".repeat(Math.max(0, maxTypeLength - parsedJSDoc.returnLine.type.length));
    let _return = `* @return${" ".repeat(tagWidth - 6 + 1)}{${parsedJSDoc.returnLine.type}}${paddingType} ${parsedJSDoc.returnLine.description}`.trimEnd();

    jsdoc += indent + _return + "\n";
  }

  // Format yield with padding based on maximum type length
  if (parsedJSDoc.yieldLine) {
    const paddingType = " ".repeat(Math.max(0, maxTypeLength - parsedJSDoc.yieldLine.type.length));
    let _yield = `* @yields${" ".repeat(tagWidth - 6 + 1)}{${parsedJSDoc.yieldLine.type}}${paddingType} ${parsedJSDoc.yieldLine.description}`.trimEnd();

    jsdoc += indent + _yield + "\n";
  }

  jsdoc += indent + "*/";

  return jsdoc;
}


export default {
  meta: {
    type: "layout",
    docs: {
      description: "enforce alignment for JSDoc",
      category: "Stylistic Issues",
      recommended: false,
    },
    fixable: "whitespace",
  },

  create: function(context) {
    return {
      Program: function(node) {
        const comments = context.sourceCode.getAllComments(node);

        comments
          .filter(comment => comment.type === "Block" && comment.value.startsWith("*"))
          .forEach(jsdocComment => {
            const lines = jsdocComment.value.split("\n");
            const jsdocString = `/*${jsdocComment.value}*/`;
            const parsedJSDoc = parseJSDoc(jsdocString);
            const indentation = lines.length > 2 ? lines[1].match(/^\s*/)[0].length : 0; // Capture indentation from the first line
            const formattedJSDoc = formatJSDoc(parsedJSDoc, indentation);

            if (jsdocString !== formattedJSDoc && parsedJSDoc.description && parsedJSDoc.scope) {
              context.report({
                node: jsdocComment,
                message: "JSDoc alignment issue",

                fix(fixer) {
                  return fixer.replaceText(jsdocComment, formattedJSDoc);
                },
              });
            }
          });
      },
    };
  },
};

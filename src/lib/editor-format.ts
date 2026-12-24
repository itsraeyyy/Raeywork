export type MarkdownAction =
  | "bold"
  | "italic"
  | "heading2"
  | "heading3"
  | "quote"
  | "bulletList"
  | "orderedList"
  | "inlineCode"
  | "codeBlock"
  | "link"
  | "image"
  | "hr";

export interface MarkdownEditResult {
  value: string;
  selectionStart: number;
  selectionEnd: number;
}

function wrapInline(
  value: string,
  start: number,
  end: number,
  before: string,
  after: string,
  placeholder: string,
): MarkdownEditResult {
  const selected = value.slice(start, end);

  if (
    selected &&
    start >= before.length &&
    value.slice(start - before.length, start) === before &&
    value.slice(end, end + after.length) === after
  ) {
    const innerStart = start - before.length;
    const innerEnd = end + after.length;
    return {
      value: value.slice(0, innerStart) + selected + value.slice(innerEnd),
      selectionStart: innerStart,
      selectionEnd: innerStart + selected.length,
    };
  }

  const text = selected || placeholder;
  const insertion = `${before}${text}${after}`;
  const selectionStart = start + before.length;
  return {
    value: value.slice(0, start) + insertion + value.slice(end),
    selectionStart,
    selectionEnd: selectionStart + text.length,
  };
}

function getLineBounds(value: string, start: number, end: number) {
  const lineStart = value.lastIndexOf("\n", start - 1) + 1;
  let effectiveEnd = end;
  if (end > start && value[end - 1] === "\n") effectiveEnd = end - 1;
  const nextBreak = value.indexOf("\n", effectiveEnd);
  const lineEnd = nextBreak === -1 ? value.length : nextBreak;
  return { lineStart, lineEnd };
}

function applyLinePrefix(
  value: string,
  start: number,
  end: number,
  options: {
    exact: RegExp;
    strip: RegExp;
    makePrefix: (index: number) => string;
  },
): MarkdownEditResult {
  const { lineStart, lineEnd } = getLineBounds(value, start, end);
  const block = value.slice(lineStart, lineEnd);
  const lines = block.split("\n");
  const alreadyApplied = lines.every((line) => options.exact.test(line));

  const nextLines = lines.map((line, index) => {
    const stripped = line.replace(options.strip, "$1");
    if (alreadyApplied) return stripped;
    const indent = stripped.match(/^\s*/)?.[0] ?? "";
    return `${indent}${options.makePrefix(index)}${stripped.slice(indent.length)}`;
  });

  const nextBlock = nextLines.join("\n");
  return {
    value: value.slice(0, lineStart) + nextBlock + value.slice(lineEnd),
    selectionStart: lineStart,
    selectionEnd: lineStart + nextBlock.length,
  };
}

function clampSelection(value: string, rawStart: number, rawEnd: number) {
  const start = Math.max(0, Math.min(rawStart, value.length));
  const end = Math.max(start, Math.min(rawEnd, value.length));
  return { start, end };
}

function imageAltText(alt: string): string {
  const cleaned = alt
    .replace(/[\r\n]+/g, " ")
    .replace(/[[\]\\]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 140);
  return cleaned || "Image";
}

/**
 * Inserts an uploaded image as its own Markdown block at the selection,
 * reusing selected text as the alt text when present.
 */
export function insertMarkdownImage(
  value: string,
  rawStart: number,
  rawEnd: number,
  url: string,
  alt: string,
): MarkdownEditResult {
  const { start, end } = clampSelection(value, rawStart, rawEnd);
  const before = value.slice(0, start);
  const after = value.slice(end);
  const prefix =
    before.length === 0 || before.endsWith("\n\n")
      ? ""
      : before.endsWith("\n")
        ? "\n"
        : "\n\n";
  const suffix =
    after.length === 0
      ? "\n"
      : after.startsWith("\n\n")
        ? ""
        : after.startsWith("\n")
          ? "\n"
          : "\n\n";
  const insertion = `${prefix}![${imageAltText(alt)}](${url})${suffix}`;
  const cursor = start + insertion.length;
  return {
    value: before + insertion + after,
    selectionStart: cursor,
    selectionEnd: cursor,
  };
}

export function applyMarkdownAction(
  value: string,
  rawStart: number,
  rawEnd: number,
  action: MarkdownAction,
): MarkdownEditResult {
  const start = Math.max(0, Math.min(rawStart, value.length));
  const end = Math.max(start, Math.min(rawEnd, value.length));
  const selected = value.slice(start, end);

  switch (action) {
    case "bold":
      return wrapInline(value, start, end, "**", "**", "bold text");
    case "italic":
      return wrapInline(value, start, end, "_", "_", "italic text");
    case "inlineCode":
      return wrapInline(value, start, end, "`", "`", "code");

    case "heading2":
      return applyLinePrefix(value, start, end, {
        exact: /^#{2}\s+/,
        strip: /^(\s*)(?:#{1,6}\s+)?/,
        makePrefix: () => "## ",
      });
    case "heading3":
      return applyLinePrefix(value, start, end, {
        exact: /^#{3}\s+/,
        strip: /^(\s*)(?:#{1,6}\s+)?/,
        makePrefix: () => "### ",
      });
    case "bulletList":
      return applyLinePrefix(value, start, end, {
        exact: /^\s*[-*+]\s+/,
        strip: /^(\s*)(?:(?:[-*+]|\d+\.)\s+)?/,
        makePrefix: () => "- ",
      });
    case "orderedList":
      return applyLinePrefix(value, start, end, {
        exact: /^\s*\d+\.\s+/,
        strip: /^(\s*)(?:(?:[-*+]|\d+\.)\s+)?/,
        makePrefix: (index) => `${index + 1}. `,
      });
    case "quote":
      return applyLinePrefix(value, start, end, {
        exact: /^\s*>\s?/,
        strip: /^(\s*)(?:>\s?)?/,
        makePrefix: () => "> ",
      });

    case "link": {
      if (selected) {
        const insertion = `[${selected}](url)`;
        const urlStart = start + selected.length + 3;
        return {
          value: value.slice(0, start) + insertion + value.slice(end),
          selectionStart: urlStart,
          selectionEnd: urlStart + 3,
        };
      }
      const label = "link text";
      const insertion = `[${label}](url)`;
      return {
        value: value.slice(0, start) + insertion + value.slice(end),
        selectionStart: start + 1,
        selectionEnd: start + 1 + label.length,
      };
    }

    case "image": {
      if (selected) {
        const insertion = `![${selected}](https://)`;
        const urlStart = start + selected.length + 4;
        return {
          value: value.slice(0, start) + insertion + value.slice(end),
          selectionStart: urlStart,
          selectionEnd: urlStart + "https://".length,
        };
      }
      const label = "alt text";
      const insertion = `![${label}](https://)`;
      return {
        value: value.slice(0, start) + insertion + value.slice(end),
        selectionStart: start + 2,
        selectionEnd: start + 2 + label.length,
      };
    }

    case "hr": {
      const before = value.slice(0, start);
      const after = value.slice(end);
      const prefix =
        before.length === 0 || before.endsWith("\n\n")
          ? ""
          : before.endsWith("\n")
            ? "\n"
            : "\n\n";
      const suffix =
        after.length === 0
          ? "\n"
          : after.startsWith("\n\n")
            ? ""
            : after.startsWith("\n")
              ? "\n"
              : "\n\n";
      const insertion = `${prefix}---${suffix}`;
      const cursor = start + insertion.length;
      return {
        value: before + insertion + after,
        selectionStart: cursor,
        selectionEnd: cursor,
      };
    }

    case "codeBlock": {
      const before = value.slice(0, start);
      const after = value.slice(end);
      const code = selected || "// write your code here";
      const prefix =
        before.length === 0 || before.endsWith("\n\n")
          ? ""
          : before.endsWith("\n")
            ? "\n"
            : "\n\n";
      const suffix =
        after.length === 0
          ? "\n"
          : after.startsWith("\n\n")
            ? ""
            : after.startsWith("\n")
              ? "\n"
              : "\n\n";
      const block = `\`\`\`\n${code}\n\`\`\``;
      const codeStart = start + prefix.length + 4;
      return {
        value: before + prefix + block + suffix + after,
        selectionStart: codeStart,
        selectionEnd: codeStart + code.length,
      };
    }

    default:
      return { value, selectionStart: start, selectionEnd: end };
  }
}

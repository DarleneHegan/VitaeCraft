export interface TextSegment {
  text: string;
  bold: boolean;
}

/**
 * Parse inline `**bold**` markers into plain/bold segments.
 * Unclosed markers are preserved as plain text.
 */
export function parseBoldSegments(input: string): TextSegment[] {
  if (!input) return [];

  const segments: TextSegment[] = [];
  const regex = /\*\*([\s\S]+?)\*\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        text: input.slice(lastIndex, match.index),
        bold: false,
      });
    }

    segments.push({
      text: match[1],
      bold: true,
    });

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < input.length) {
    segments.push({
      text: input.slice(lastIndex),
      bold: false,
    });
  }

  return segments.length > 0 ? segments : [{ text: input, bold: false }];
}

/**
 * Toggle `**...**` markdown bold around the current selection or cursor.
 */
export function toggleBoldMarkup(
  value: string,
  selectionStart: number,
  selectionEnd: number
): { nextValue: string; nextStart: number; nextEnd: number } {
  const start = Math.max(0, Math.min(selectionStart, value.length));
  const end = Math.max(start, Math.min(selectionEnd, value.length));

  if (start === end) {
    if (value.slice(start - 2, start) === "**" && value.slice(end, end + 2) === "**") {
      return {
        nextValue: value.slice(0, start - 2) + value.slice(end + 2),
        nextStart: start - 2,
        nextEnd: start - 2,
      };
    }

    return {
      nextValue: value.slice(0, start) + "****" + value.slice(end),
      nextStart: start + 2,
      nextEnd: start + 2,
    };
  }

  const selected = value.slice(start, end);

  // Case 1: Selection itself includes `**...**`
  if (selected.startsWith("**") && selected.endsWith("**") && selected.length >= 4) {
    const inner = selected.slice(2, -2);
    return {
      nextValue: value.slice(0, start) + inner + value.slice(end),
      nextStart: start,
      nextEnd: start + inner.length,
    };
  }

  // Case 2: Selection is immediately wrapped by `**` on both sides
  if (value.slice(start - 2, start) === "**" && value.slice(end, end + 2) === "**") {
    return {
      nextValue: value.slice(0, start - 2) + selected + value.slice(end + 2),
      nextStart: start - 2,
      nextEnd: end - 2,
    };
  }

  // Case 3: Wrap selection, keeping outer whitespace outside `**...**`
  const leadingSpaces = selected.match(/^\s*/)?.[0] ?? "";
  const trailingSpaces = selected.match(/\s*$/)?.[0] ?? "";
  const core = selected.slice(
    leadingSpaces.length,
    selected.length - trailingSpaces.length
  );

  if (!core) {
    return {
      nextValue: value.slice(0, start) + "****" + value.slice(end),
      nextStart: start + 2,
      nextEnd: start + 2,
    };
  }

  const wrapped = `${leadingSpaces}**${core}**${trailingSpaces}`;
  return {
    nextValue: value.slice(0, start) + wrapped + value.slice(end),
    nextStart: start + leadingSpaces.length + 2,
    nextEnd: start + leadingSpaces.length + 2 + core.length,
  };
}

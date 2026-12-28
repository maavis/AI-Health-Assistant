export interface SafeTextSegment {
  readonly text: string;
  readonly bold: boolean;
}

export type SafeMessageBlock =
  | { readonly kind: "paragraph"; readonly segments: readonly SafeTextSegment[] }
  | {
      readonly kind: "list";
      readonly items: readonly (readonly SafeTextSegment[])[];
    };

/**
 * Splits a plain text line into safe bold/plain spans without any HTML parsing.
 */
export function parseInlineBoldSegments(line: string): SafeTextSegment[] {
  const segments: SafeTextSegment[] = [];
  const pattern = /\*\*([^*\n]+)\*\*/g;
  let lastIndex = 0;

  for (const match of line.matchAll(pattern)) {
    const matchIndex = match.index ?? 0;
    if (matchIndex > lastIndex) {
      segments.push({ text: line.slice(lastIndex, matchIndex), bold: false });
    }
    if (match[1]) {
      segments.push({ text: match[1], bold: true });
    }
    lastIndex = matchIndex + match[0].length;
  }

  if (lastIndex < line.length) {
    segments.push({ text: line.slice(lastIndex), bold: false });
  }

  return segments.length > 0 ? segments : [{ text: line, bold: false }];
}

/**
 * Converts safe plain/lightweight-markdown assistant text into structured
 * paragraph and bullet list blocks rendered via pure React nodes (no HTML injection).
 */
export function parseSafeMessageBlocks(content: string): SafeMessageBlock[] {
  const lines = content.split(/\r?\n/);
  const blocks: SafeMessageBlock[] = [];
  let currentList: SafeTextSegment[][] = [];

  const flushList = () => {
    if (currentList.length > 0) {
      blocks.push({ kind: "list", items: currentList });
      currentList = [];
    }
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushList();
      continue;
    }

    const bulletMatch = /^[-*•]\s+(.+)$/.exec(trimmed);
    if (bulletMatch && bulletMatch[1]) {
      currentList.push(parseInlineBoldSegments(bulletMatch[1]));
      continue;
    }

    flushList();
    blocks.push({
      kind: "paragraph",
      segments: parseInlineBoldSegments(trimmed),
    });
  }

  flushList();
  return blocks;
}

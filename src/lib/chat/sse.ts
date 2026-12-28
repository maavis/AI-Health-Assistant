import type { ChatStreamEvent } from "@/types/chat";

function parseSseBlock(block: string): ChatStreamEvent | null {
  const lines = block.split(/\r?\n/);
  const dataLines: string[] = [];

  for (const line of lines) {
    if (line.startsWith("data:")) {
      dataLines.push(line.slice(5).trimStart());
    }
  }

  if (dataLines.length === 0) {
    return null;
  }

  const rawJson = dataLines.join("\n").trim();
  if (!rawJson) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "type" in parsed &&
      typeof (parsed as { type: unknown }).type === "string"
    ) {
      return parsed as ChatStreamEvent;
    }
  } catch {
    // Ignore malformed SSE frames safely.
  }

  return null;
}

/**
 * Incrementally parses Server-Sent Events from a Fetch ReadableStream,
 * preserving multi-byte UTF-8 characters across chunk boundaries.
 */
export async function consumeChatSseStream(
  reader: ReadableStreamDefaultReader<Uint8Array>,
  onEvent: (event: ChatStreamEvent) => void,
): Promise<void> {
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();

    if (value) {
      buffer += decoder.decode(value, { stream: true });
      const blocks = buffer.split(/\r?\n\r?\n/);
      buffer = blocks.pop() ?? "";

      for (const block of blocks) {
        const event = parseSseBlock(block);
        if (event) {
          onEvent(event);
        }
      }
    }

    if (done) {
      buffer += decoder.decode();
      if (buffer.trim().length > 0) {
        const finalEvent = parseSseBlock(buffer);
        if (finalEvent) {
          onEvent(finalEvent);
        }
      }
      break;
    }
  }
}

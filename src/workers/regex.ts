self.onmessage = (
  event: MessageEvent<{ pattern: string; flags: string; text: string }>,
) => {
  try {
    const { pattern, flags, text } = event.data;
    const expression = new RegExp(
      pattern,
      flags.includes("g") ? flags : flags + "g",
    );
    const matches = [];
    for (const match of text.matchAll(expression)) {
      matches.push({
        index: match.index,
        match: match[0],
        groups: match.slice(1),
      });
      if (matches.length >= 100) break;
    }
    self.postMessage({ matches });
  } catch (error) {
    self.postMessage({
      error: error instanceof Error ? error.message : String(error),
    });
  }
};

// Match the server's length check before committing the original input to history.
export function normalizeCommunityQuery(value: string) {
  return value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u200B-\u200D\uFEFF\u2060]/g, '')
    .replace(/([a-z])['‘’](?=[a-z])/g, '$1')
    .replace(/[\p{Extended_Pictographic}\p{Emoji_Presentation}\uFE0F#★☆✓✔]+/gu, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

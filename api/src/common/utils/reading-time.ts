// Very small, dependency-free reading time estimate.
// Strips basic HTML tags before counting words, and uses a slower
// words-per-minute rate for poetry since it's read more deliberately.
const WORDS_PER_MINUTE = { default: 220, poetry: 120 };

export function estimateReadingTime(html: string, type?: string): number {
  const text = (html || '').replace(/<[^>]*>/g, ' ');
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const wpm = type === 'poetry' ? WORDS_PER_MINUTE.poetry : WORDS_PER_MINUTE.default;
  return Math.max(1, Math.ceil(words / wpm));
}

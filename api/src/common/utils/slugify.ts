import slugify from 'slugify';

/**
 * Turns a title into a clean, URL-safe slug.
 * "The Last Resort" -> "the-last-resort"
 */
export function toSlug(input: string): string {
  return slugify(input, {
    lower: true,
    strict: true, // strips anything that isn't a letter/number/dash
    trim: true,
  });
}

/**
 * Appends -2, -3, ... to a base slug until `exists` returns false.
 * `exists` should check uniqueness within the right scope (e.g. all posts,
 * or all series) and optionally exclude the current record's own id when editing.
 */
export async function uniqueSlug(
  base: string,
  exists: (candidate: string) => Promise<boolean>,
): Promise<string> {
  let candidate = base || 'untitled';
  let suffix = 1;
  while (await exists(candidate)) {
    suffix += 1;
    candidate = `${base}-${suffix}`;
  }
  return candidate;
}

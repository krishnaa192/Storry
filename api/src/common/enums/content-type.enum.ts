// The set of writing types the platform supports today.
// Adding a new type later (e.g. INTERVIEW, LETTER, JOURNAL) only needs a new
// value here + a label in the frontend - no schema rebuild, since Post.type
// is stored as a plain string column.
export enum ContentType {
  STORY = 'story',
  POETRY = 'poetry',
  THOUGHT = 'thought',
  ESSAY = 'essay',
  QUOTE = 'quote',
}

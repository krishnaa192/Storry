const SPINE_COLORS = ['#4b5d45', '#a9812f', '#2a2721', '#37452f', '#8a8377'];

export function colorForCategory(categoryName: string | null | undefined, fallbackIndex = 0): string {
  if (!categoryName) return SPINE_COLORS[fallbackIndex % SPINE_COLORS.length];
  let hash = 0;
  for (const ch of categoryName) hash = (hash * 31 + ch.charCodeAt(0)) % SPINE_COLORS.length;
  return SPINE_COLORS[hash];
}
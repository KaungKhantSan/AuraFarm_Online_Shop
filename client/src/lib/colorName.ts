interface RGB {
  r: number;
  g: number;
  b: number;
}

const NAMED_COLORS: Array<{ name: string; rgb: RGB }> = [
  ["Black", "#000000"],
  ["Charcoal", "#36454F"],
  ["Dark Gray", "#4B4B4B"],
  ["Gray", "#808080"],
  ["Silver", "#C0C0C0"],
  ["Light Gray", "#D3D3D3"],
  ["White", "#FFFFFF"],
  ["Ivory", "#FFFFF0"],
  ["Cream", "#FFFDD0"],
  ["Beige", "#F5F5DC"],
  ["Sand", "#E1C699"],
  ["Tan", "#D2B48C"],
  ["Khaki", "#C3B091"],
  ["Taupe", "#8B8589"],
  ["Brown", "#8B4513"],
  ["Chocolate", "#5C3317"],
  ["Coffee", "#6F4E37"],
  ["Maroon", "#800000"],
  ["Burgundy", "#800020"],
  ["Red", "#FF0000"],
  ["Crimson", "#DC143C"],
  ["Coral", "#FF7F50"],
  ["Salmon", "#FA8072"],
  ["Tomato", "#FF6347"],
  ["Orange", "#FFA500"],
  ["Tangerine", "#F28500"],
  ["Rust", "#B7410E"],
  ["Gold", "#FFD700"],
  ["Yellow", "#FFFF00"],
  ["Mustard", "#FFDB58"],
  ["Lime", "#C0FF00"],
  ["Olive", "#808000"],
  ["Green", "#008000"],
  ["Emerald", "#50C878"],
  ["Mint", "#98FF98"],
  ["Forest Green", "#228B22"],
  ["Sage", "#9CAF88"],
  ["Teal", "#008080"],
  ["Turquoise", "#40E0D0"],
  ["Cyan", "#00FFFF"],
  ["Sky Blue", "#87CEEB"],
  ["Light Blue", "#ADD8E6"],
  ["Denim", "#1560BD"],
  ["Blue", "#0000FF"],
  ["Royal Blue", "#4169E1"],
  ["Navy", "#000080"],
  ["Indigo", "#4B0082"],
  ["Slate", "#708090"],
  ["Purple", "#800080"],
  ["Violet", "#8F00FF"],
  ["Lavender", "#E6E6FA"],
  ["Magenta", "#FF00FF"],
  ["Pink", "#FFC0CB"],
  ["Hot Pink", "#FF69B4"],
  ["Rose", "#FF007F"],
  ["Peach", "#FFDAB9"],
  ["Apricot", "#FBCEB1"],
  ["Plum", "#DDA0DD"],
  ["Mauve", "#E0B0FF"],
  ["Lilac", "#C8A2C8"],
].map(([name, hex]) => ({ name, rgb: parseHex(hex!)! }));

function parseHex(value: string): RGB | null {
  const hex = value.trim().replace(/^#/, "");
  if (!/^[0-9a-f]+$/i.test(hex)) return null;

  if (hex.length === 3 || hex.length === 4) {
    const r = parseInt(hex[0]! + hex[0], 16);
    const g = parseInt(hex[1]! + hex[1], 16);
    const b = parseInt(hex[2]! + hex[2], 16);
    return { r, g, b };
  }

  if (hex.length === 6 || hex.length === 8) {
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    return { r, g, b };
  }

  return null;
}

function parseRgb(value: string): RGB | null {
  const match = value
    .trim()
    .match(
      /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*[\d.]+)?\s*\)$/i,
    );
  if (!match) return null;

  const [, r, g, b] = match;
  return {
    r: Math.min(255, Number(r)),
    g: Math.min(255, Number(g)),
    b: Math.min(255, Number(b)),
  };
}

function parseColor(value: string): RGB | null {
  return parseHex(value) ?? parseRgb(value);
}

// Weighted RGB distance (redmean) gives closer perceptual matches than plain
// Euclidean distance while avoiding an extra color-conversion dependency.
function colorDistance(a: RGB, b: RGB): number {
  const rmean = (a.r + b.r) / 2;
  const dr = a.r - b.r;
  const dg = a.g - b.g;
  const db = a.b - b.b;

  return (
    (2 + rmean / 256) * dr * dr +
    4 * dg * dg +
    (2 + (255 - rmean) / 256) * db * db
  );
}

function toTitleCase(value: string): string {
  return value
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

/**
 * Converts a stored hex/rgb color value into a customer-readable name.
 * Already-named values (e.g. "sky blue") are returned in title case.
 */
export function getColorName(color: string): string {
  const rgb = parseColor(color);
  if (!rgb) return color.trim() ? toTitleCase(color) : "Unknown";

  let closest = NAMED_COLORS[0]!;
  let closestDistance = Number.POSITIVE_INFINITY;

  for (const candidate of NAMED_COLORS) {
    const distance = colorDistance(rgb, candidate.rgb);
    if (distance < closestDistance) {
      closest = candidate;
      closestDistance = distance;
    }
  }

  return closest.name;
}

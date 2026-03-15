const NEUTRALS = new Set(["black", "white", "gray", "grey", "beige", "cream", "ivory", "nude", "tan", "brown"]);

const COMPLEMENTARY_PAIRS: [string, string][] = [
  ["red", "green"],
  ["blue", "orange"],
  ["yellow", "purple"],
  ["pink", "olive"],
  ["teal", "coral"],
  ["cyan", "red"],
  ["magenta", "green"],
  ["indigo", "yellow"],
  ["maroon", "teal"],
];

const ANALOGOUS_GROUPS: string[][] = [
  ["red", "orange", "pink", "coral", "maroon", "rose"],
  ["orange", "yellow", "gold", "amber"],
  ["yellow", "green", "lime", "olive"],
  ["green", "teal", "cyan", "emerald"],
  ["blue", "cyan", "teal", "navy", "indigo", "cobalt"],
  ["purple", "indigo", "violet", "magenta", "lavender", "pink"],
  ["pink", "rose", "blush", "fuchsia", "magenta"],
];

function normalize(color: string): string {
  return color.toLowerCase().trim();
}

function isNeutral(color: string): boolean {
  return NEUTRALS.has(normalize(color));
}

function isComplementary(a: string, b: string): boolean {
  const na = normalize(a);
  const nb = normalize(b);
  for (const [x, y] of COMPLEMENTARY_PAIRS) {
    if ((na.includes(x) && nb.includes(y)) || (na.includes(y) && nb.includes(x))) {
      return true;
    }
  }
  return false;
}

function isAnalogous(a: string, b: string): boolean {
  const na = normalize(a);
  const nb = normalize(b);
  for (const group of ANALOGOUS_GROUPS) {
    const aInGroup = group.some((c) => na.includes(c));
    const bInGroup = group.some((c) => nb.includes(c));
    if (aInGroup && bInGroup && na !== nb) {
      return true;
    }
  }
  return false;
}

export interface MatchResult {
  isMatching: boolean;
  harmonyType: string;
  reason: string;
}

export function matchColors(topColor: string, bottomColor: string): MatchResult {
  const top = normalize(topColor);
  const bottom = normalize(bottomColor);

  if (top === bottom) {
    const isNeu = isNeutral(top);
    if (isNeu) {
      return {
        isMatching: true,
        harmonyType: "Monochromatic Neutral",
        reason: `${topColor} on ${bottomColor} — a clean, effortless neutral-on-neutral combo! Add a coloured accessory to lift the look.`,
      };
    }
    return {
      isMatching: true,
      harmonyType: "Monochromatic",
      reason: `Tonal dressing! ${topColor} on ${bottomColor} creates a sleek, coordinated look. Make sure the shades differ slightly so it reads intentional.`,
    };
  }

  if (isNeutral(top) && isNeutral(bottom)) {
    return {
      isMatching: true,
      harmonyType: "Neutral Harmony",
      reason: `${topColor} and ${bottomColor} are both neutrals — a foolproof classic. Add a pop of colour in your bag or shoes!`,
    };
  }

  if (isNeutral(top) || isNeutral(bottom)) {
    const colorPiece = isNeutral(top) ? bottomColor : topColor;
    const neutralPiece = isNeutral(top) ? topColor : bottomColor;
    return {
      isMatching: true,
      harmonyType: "Neutral + Color",
      reason: `${neutralPiece} lets ${colorPiece} shine! Neutral + colour is always a winner. You can't go wrong here.`,
    };
  }

  if (isComplementary(top, bottom)) {
    return {
      isMatching: true,
      harmonyType: "Complementary",
      reason: `${topColor} and ${bottomColor} are opposite on the colour wheel — bold, eye-catching contrast! Keep accessories minimal and let the outfit do the talking.`,
    };
  }

  if (isAnalogous(top, bottom)) {
    return {
      isMatching: true,
      harmonyType: "Analogous",
      reason: `${topColor} and ${bottomColor} sit next to each other on the colour wheel — harmonious and serene. A very wearable, put-together look!`,
    };
  }

  return {
    isMatching: false,
    harmonyType: "Discordant",
    reason: `${topColor} and ${bottomColor} clash. Try pairing your ${topColor} top with a neutral bottom (black, white, beige) or look for a colour closer to ${topColor} on the wheel.`,
  };
}

export function getWeatherSuggestion(tempF: number): {
  category: "cold" | "mild" | "warm";
  suggestion: string;
  suggestedColors: string[];
} {
  if (tempF < 50) {
    return {
      category: "cold",
      suggestion: "Bundle up! Go for layered clothing and darker, warmer colours.",
      suggestedColors: ["navy", "black", "burgundy", "charcoal", "deep purple", "forest green"],
    };
  } else if (tempF <= 70) {
    return {
      category: "mild",
      suggestion: "Perfect weather for a casual outfit. Mid-tones and any style work great!",
      suggestedColors: ["blue", "gray", "olive", "terracotta", "mauve", "dusty rose"],
    };
  } else {
    return {
      category: "warm",
      suggestion: "It's warm — go light! Choose breathable fabrics and bright or pastel colours.",
      suggestedColors: ["white", "cream", "light pink", "sky blue", "lavender", "mint", "yellow"],
    };
  }
}

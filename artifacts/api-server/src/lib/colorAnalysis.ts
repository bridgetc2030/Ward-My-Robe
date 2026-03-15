import https from "https";
import http from "http";

interface RGB {
  r: number;
  g: number;
  b: number;
}

interface HSL {
  h: number;
  s: number;
  l: number;
}

function rgbToHsl(r: number, g: number, b: number): HSL {
  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return { h: h * 360, s: s * 100, l: l * 100 };
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map((x) => {
        const hex = Math.round(x).toString(16);
        return hex.length === 1 ? "0" + hex : hex;
      })
      .join("")
  );
}

export function hexToColorName(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const hsl = rgbToHsl(r, g, b);

  if (hsl.s < 15) {
    if (hsl.l < 20) return "Black";
    if (hsl.l < 40) return "Dark Gray";
    if (hsl.l < 60) return "Gray";
    if (hsl.l < 80) return "Light Gray";
    return "White";
  }

  const hue = hsl.h;
  let name = "";

  if (hue < 15 || hue >= 345) name = "Red";
  else if (hue < 45) name = "Orange";
  else if (hue < 75) name = "Yellow";
  else if (hue < 150) name = "Green";
  else if (hue < 195) name = "Cyan";
  else if (hue < 255) name = "Blue";
  else if (hue < 285) name = "Indigo";
  else if (hue < 315) name = "Purple";
  else if (hue < 345) name = "Pink";
  else name = "Red";

  if (hsl.l < 30) name = "Dark " + name;
  else if (hsl.l > 70) name = "Light " + name;

  return name;
}

function hueDiff(h1: number, h2: number): number {
  let diff = Math.abs(h1 - h2);
  if (diff > 180) diff = 360 - diff;
  return diff;
}

export interface ColorAnalysis {
  shirtColor: string;
  pantsColor: string;
  matchScore: number;
  isMatching: boolean;
  advice: string;
  harmonyType: string;
}

export function analyzeColorHarmony(shirtHex: string, pantsHex: string): ColorAnalysis {
  const sr = parseInt(shirtHex.slice(1, 3), 16);
  const sg = parseInt(shirtHex.slice(3, 5), 16);
  const sb = parseInt(shirtHex.slice(5, 7), 16);
  const pr = parseInt(pantsHex.slice(1, 3), 16);
  const pg = parseInt(pantsHex.slice(3, 5), 16);
  const pb = parseInt(pantsHex.slice(5, 7), 16);

  const shirtHsl = rgbToHsl(sr, sg, sb);
  const pantsHsl = rgbToHsl(pr, pg, pb);

  const hDiff = hueDiff(shirtHsl.h, pantsHsl.h);
  const shirtName = hexToColorName(shirtHex);
  const pantsName = hexToColorName(pantsHex);

  let harmonyType = "";
  let matchScore = 0;
  let advice = "";

  const isNeutral = (hsl: HSL) => hsl.s < 15 || hsl.l < 10 || hsl.l > 90;
  const shirtNeutral = isNeutral(shirtHsl);
  const pantsNeutral = isNeutral(pantsHsl);

  if (shirtNeutral && pantsNeutral) {
    harmonyType = "Neutral Harmony";
    matchScore = 85 + Math.random() * 10;
    advice = `Both pieces are neutral tones — a classic combo! Add a bold accessory to bring the outfit to life.`;
  } else if (shirtNeutral || pantsNeutral) {
    harmonyType = "Neutral + Color";
    matchScore = 80 + Math.random() * 15;
    const colorPiece = shirtNeutral ? pantsName : shirtName;
    const neutralPiece = shirtNeutral ? shirtName : pantsName;
    advice = `Neutral ${neutralPiece} pairs beautifully with ${colorPiece}! This is a foolproof combo. Try metallic accessories to elevate the look.`;
  } else if (hDiff < 30) {
    harmonyType = "Analogous";
    matchScore = 78 + Math.random() * 15;
    advice = `Analogous colors — ${shirtName} and ${pantsName} are close on the color wheel creating a serene, harmonious look. Add a contrasting accessory to make it pop!`;
  } else if (hDiff >= 150 && hDiff <= 210) {
    harmonyType = "Complementary";
    matchScore = 82 + Math.random() * 15;
    advice = `Complementary colors! ${shirtName} and ${pantsName} are opposites on the wheel — bold and eye-catching. Keep accessories minimal so the outfit speaks for itself.`;
  } else if (Math.abs(hDiff - 120) < 30) {
    harmonyType = "Triadic";
    matchScore = 75 + Math.random() * 15;
    advice = `Triadic harmony between ${shirtName} and ${pantsName}. This is a vibrant, artistic look! Balance it with a neutral bag or shoes.`;
  } else if (Math.abs(hDiff - 60) < 20 || Math.abs(hDiff - 300) < 20) {
    harmonyType = "Split-Complementary";
    matchScore = 70 + Math.random() * 15;
    advice = `Split-complementary pair — ${shirtName} and ${pantsName} create a dynamic look with less tension than full complementary. Great choice!`;
  } else if (hDiff > 30 && hDiff < 60) {
    harmonyType = "Near-Analogous";
    matchScore = 65 + Math.random() * 15;
    advice = `${shirtName} and ${pantsName} are close but not quite analogous. Try adding a belt or shoes in a neutral tone to bridge the gap.`;
  } else {
    harmonyType = "Discordant";
    matchScore = 35 + Math.random() * 25;

    let betterMatch = "";
    if (shirtHsl.h < 60 || shirtHsl.h > 300) {
      betterMatch = "Navy, Black, White, or Beige pants";
    } else if (shirtHsl.h < 150) {
      betterMatch = "White, Cream, or Tan pants";
    } else if (shirtHsl.h < 240) {
      betterMatch = "Gray, Beige, or White pants";
    } else {
      betterMatch = "Black, White, or Neutral pants";
    }

    advice = `${shirtName} and ${pantsName} clash on the color wheel. For your ${shirtName} shirt, try ${betterMatch} instead!`;
  }

  const lightnessDiff = Math.abs(shirtHsl.l - pantsHsl.l);
  if (lightnessDiff < 15 && matchScore > 50) {
    matchScore -= 10;
    advice += ` Also, both items have similar brightness — consider pairing a lighter piece with a darker one for better contrast.`;
  }

  matchScore = Math.min(100, Math.max(0, matchScore));
  const isMatching = matchScore >= 60;

  return {
    shirtColor: shirtHex,
    pantsColor: pantsHex,
    matchScore: Math.round(matchScore),
    isMatching,
    advice,
    harmonyType,
  };
}

async function fetchImageBuffer(url: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith("https") ? https : http;
    const request = protocol.get(url, { timeout: 10000 }, (res) => {
      if (res.statusCode !== 200) {
        reject(new Error(`HTTP ${res.statusCode}`));
        return;
      }
      const chunks: Buffer[] = [];
      res.on("data", (chunk: Buffer) => chunks.push(chunk));
      res.on("end", () => resolve(Buffer.concat(chunks)));
      res.on("error", reject);
    });
    request.on("error", reject);
    request.on("timeout", () => {
      request.destroy();
      reject(new Error("Request timed out"));
    });
  });
}

function extractDominantColorFromBuffer(buffer: Buffer): RGB {
  const buckets: Record<string, { r: number; g: number; b: number; count: number }> = {};

  let i = 0;
  let pixelCount = 0;
  const maxPixels = 5000;

  while (i < buffer.length - 3 && pixelCount < maxPixels) {
    const r = buffer[i];
    const g = buffer[i + 1];
    const b = buffer[i + 2];

    if (r !== undefined && g !== undefined && b !== undefined) {
      const bucketR = Math.round(r / 32) * 32;
      const bucketG = Math.round(g / 32) * 32;
      const bucketB = Math.round(b / 32) * 32;
      const key = `${bucketR}-${bucketG}-${bucketB}`;

      if (!buckets[key]) {
        buckets[key] = { r: bucketR, g: bucketG, b: bucketB, count: 0 };
      }
      buckets[key]!.count++;
      pixelCount++;
    }

    i += Math.max(3, Math.floor(buffer.length / (maxPixels * 3)) * 3);
  }

  const sorted = Object.values(buckets).sort((a, b) => b.count - a.count);
  const dominant = sorted[0] ?? { r: 128, g: 128, b: 128 };

  return { r: dominant.r, g: dominant.g, b: dominant.b };
}

export async function extractDominantColor(imageUrl: string): Promise<string> {
  try {
    const buffer = await fetchImageBuffer(imageUrl);
    const rgb = extractDominantColorFromBuffer(buffer);
    return rgbToHex(rgb.r, rgb.g, rgb.b);
  } catch {
    throw new Error(`Could not analyze image at ${imageUrl}. Please check the URL is a valid, accessible image.`);
  }
}

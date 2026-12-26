export const luminance = (hex: string) => [1, 3, 5].reduce((sum, start, index) => {
  const value = parseInt(hex.slice(start, start + 2), 16) / 255;
  return sum + [0.2126, 0.7152, 0.0722][index] * (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
}, 0);

/** Picks dark or light text for a #RRGGBB background, so host-chosen colours stay readable. */
export function readableOn(hex: string, dark = '#1c1016', light = '#ffffff'): string {
  return luminance(hex) > 0.25 ? dark : light;
}

/** WCAG contrast ratio, 1 (same) to 21. */
export function contrast(a: string, b: string): number {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}

/** The preferred colour when it can be read on the background, otherwise plain dark or light. */
export function legible(preferred: string, background: string): string {
  return contrast(preferred, background) >= 4 ? preferred : readableOn(background);
}

/** Blends two #RRGGBB colours; amount is how much of the second to use (0 to 1). */
export function mix(from: string, to: string, amount: number): string {
  const channel = (hex: string, start: number) => parseInt(hex.slice(start, start + 2), 16);
  return `#${[1, 3, 5].map((start) => Math.round(channel(from, start) * (1 - amount) + channel(to, start) * amount).toString(16).padStart(2, '0')).join('')}`;
}

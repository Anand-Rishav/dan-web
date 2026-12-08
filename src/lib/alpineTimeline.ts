// One timeline drives both the light masks and their ascending notes.
export const descentId = "alpine-descent";
export const lightStart = 0.41;
export const lightStagger = 0.065;

// Mask centers and radii are percentages of the original lodge artwork.
export const lodgeWindows = [
  { x: 56.9, y: 61, rx: 5.7, ry: 21, hz: 220 },
  { x: 49.5, y: 63, rx: 4.1, ry: 13, hz: 293.66 },
  { x: 64.3, y: 63, rx: 4.1, ry: 13, hz: 369.99 },
  { x: 84.8, y: 62, rx: 2.1, ry: 6, hz: 440 },
  { x: 92.7, y: 53, rx: 2.3, ry: 6, hz: 493.88 },
  { x: 96.8, y: 62, rx: 2.1, ry: 6, hz: 587.33 },
] as const;

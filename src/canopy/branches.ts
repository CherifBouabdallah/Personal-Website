/**
 * The tree: a few boughs reaching in from the edges of the screen, each with
 * twigs of paired leaflets. Everything is one kind of mark (an oriented, soft
 * stroke), so the whole canopy draws in a single call.
 *
 * Units: the screen is 1 tall and `aspect` wide, y down.
 */
export const FLOATS_PER_MARK = 13;

interface Bough {
  /** Where it enters: x from the left (or from the right, if `right`), y from the top. */
  x: number;
  y: number;
  right?: boolean;
  /** Direction in degrees: 0 points right, 90 down. */
  angle: number;
  /** How much it curves over its length, in degrees. */
  bend: number;
  length: number;
  leaf: number;
  twigs: number;
  /** Penumbra: the further from the ground, the softer the shadow. */
  soft: number;
  opacity: number;
}

const BOUGHS: Bough[] = [
  // Close and crisp, framing the headline and just crossing it
  { x: 0.1, y: -0.16, right: true, angle: 128, bend: -34, length: 0.86, leaf: 0.07, twigs: 9, soft: 0.004, opacity: 0.95 },
  { x: 0.5, y: -0.17, right: true, angle: 152, bend: 14, length: 0.5, leaf: 0.056, twigs: 6, soft: 0.006, opacity: 0.8 },
  { x: -0.05, y: -0.06, angle: 38, bend: -16, length: 0.5, leaf: 0.064, twigs: 6, soft: 0.0055, opacity: 0.9 },
  // Further away, blurrier
  { x: -0.1, y: 0.52, angle: 8, bend: 30, length: 0.46, leaf: 0.09, twigs: 5, soft: 0.02, opacity: 0.6 },
  { x: -0.06, y: 0.98, right: true, angle: 206, bend: 24, length: 0.6, leaf: 0.12, twigs: 5, soft: 0.034, opacity: 0.65 },
  // High up: just moving shade
  { x: 0.34, y: -0.24, angle: 58, bend: -26, length: 0.66, leaf: 0.13, twigs: 5, soft: 0.06, opacity: 0.5 },
];

/** Small deterministic random, so the tree is the same one on every visit. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

export function growBranches(aspect: number): Float32Array<ArrayBuffer> {
  const marks: number[] = [];
  const narrow = aspect < 0.9;
  const scale = narrow ? 0.62 : 1;

  BOUGHS.forEach((bough, index) => {
    const random = seeded(index * 977 + 71);
    const rootX = bough.right ? aspect - bough.x * Math.min(aspect, 1.6) : bough.x * Math.min(aspect, 1.6);
    const phase = random() * 6.28;
    const length = bough.length * scale;
    const leaf = bough.leaf * (narrow ? 0.72 : 1);

    // angle, length, width, how far along the bough (0-1), leaf or stem
    const mark = (x: number, y: number, angle: number, len: number, width: number, along: number, stem: boolean) =>
      marks.push(rootX, bough.y, x, y, angle, len, width, along, phase, random() * 6.28, bough.soft, bough.opacity * (stem ? 0.9 : 0.82 + random() * 0.18), stem ? 1 : 0);

    const walk = (x: number, y: number, angle: number, bend: number, total: number, steps: number, visit: (x: number, y: number, angle: number, t: number) => void) => {
      const step = total / steps;
      for (let i = 0; i < steps; i++) {
        const t = (i + 1) / steps;
        const heading = angle + bend * t;
        visit(x, y, heading, t);
        x += Math.cos(heading) * step;
        y += Math.sin(heading) * step;
      }
    };

    const rad = Math.PI / 180;
    const segments = 22;
    const twigEvery = Math.max(1, Math.floor(segments / (bough.twigs + 1)));

    walk(0, 0, bough.angle * rad, bough.bend * rad, length, segments, (x, y, heading, t) => {
      const i = Math.round(t * segments);
      mark(x, y, heading, (length / segments) * 1.25, 0.0085 * (1.15 - t), t, true);
      if (i % twigEvery !== 0 && i !== segments) return;

      // Twigs alternate sides, get shorter toward the tip, and the last one leads on.
      const side = (i / twigEvery) % 2 === 0 ? 1 : -1;
      const lead = i === segments;
      const twigAngle = heading + (lead ? 0 : side * (0.6 + random() * 0.35));
      const twigLength = leaf * (lead ? 3.4 : 4.6 - 1.6 * t) * (0.85 + random() * 0.3);
      const pairs = Math.round(5 + random() * 2);

      walk(x, y, twigAngle, side * -0.35, twigLength, pairs, (tx, ty, twigHeading, u) => {
        const along = t * 0.8 + u * 0.35;
        mark(tx, ty, twigHeading, (twigLength / pairs) * 1.2, 0.0035, along, true);
        const size = leaf * (0.75 + 0.45 * Math.sin(u * Math.PI)) * (0.85 + random() * 0.3);
        for (const s of [1, -1]) {
          mark(tx, ty, twigHeading + s * (0.85 + random() * 0.25), size, size * 0.36, along, false);
        }
        if (u === 1) mark(tx, ty, twigHeading, size * 1.1, size * 0.38, along, false);
      });
    });
  });

  return new Float32Array(marks);
}

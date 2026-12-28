/**
 * The air between the branches: a coarse grid the cursor stirs. Each point is a
 * damped spring that gets pushed along the cursor's movement and swings back, so
 * leaves (which just follow the air around them) can't jump: neighbours move
 * together, nothing has a side to flip to, and speed and reach are capped.
 */
export const COLUMNS = 48;
export const ROWS = 30;

const REACH = 0.17; // radius of the draught, in screen heights
const PUSH = 26;
const STIFFNESS = 20; // swings back in about a second and a half...
const DAMPING = 4.2; // ...with one soft overshoot
const MAX_SPEED = 1.5;
const MAX_BEND = 0.5;
/** A flick of the mouse is still only a breeze. */
const MAX_DRAUGHT = 1.1;

export function createAir() {
  const bend = new Float32Array(COLUMNS * ROWS * 2);
  const speed = new Float32Array(COLUMNS * ROWS * 2);

  return {
    /** x, y pairs per grid point, for the shader. */
    bend,
    /** Cursor position and velocity in screen heights (per second); y down. */
    step(dt: number, aspect: number, x: number, y: number, vx: number, vy: number) {
      const draught = Math.hypot(vx, vy);
      const limit = draught > MAX_DRAUGHT ? MAX_DRAUGHT / draught : 1;
      const pushX = vx * limit * PUSH;
      const pushY = vy * limit * PUSH;

      for (let row = 0, i = 0; row < ROWS; row++) {
        const dy = row / (ROWS - 1) - y;
        for (let column = 0; column < COLUMNS; column++, i += 2) {
          const dx = (column / (COLUMNS - 1)) * aspect - x;
          const near = Math.exp(-(dx * dx + dy * dy) / (REACH * REACH));
          let sx = speed[i] + (pushX * near - STIFFNESS * bend[i] - DAMPING * speed[i]) * dt;
          let sy = speed[i + 1] + (pushY * near - STIFFNESS * bend[i + 1] - DAMPING * speed[i + 1]) * dt;
          const pace = Math.hypot(sx, sy);
          if (pace > MAX_SPEED) {
            sx *= MAX_SPEED / pace;
            sy *= MAX_SPEED / pace;
          }
          let bx = bend[i] + sx * dt;
          let by = bend[i + 1] + sy * dt;
          const reach = Math.hypot(bx, by);
          if (reach > MAX_BEND) {
            // Ease into the limit instead of hitting it.
            bx *= MAX_BEND / reach;
            by *= MAX_BEND / reach;
            sx *= 0.8;
            sy *= 0.8;
          }
          speed[i] = sx;
          speed[i + 1] = sy;
          bend[i] = bx;
          bend[i + 1] = by;
        }
      }
    },
  };
}

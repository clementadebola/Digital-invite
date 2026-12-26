const COLS = 60, ROWS = 84, STEP = 1 / 60;
const random = (seed: number) => { const value = Math.sin(seed * 127.1) * 43758.5453; return value - Math.floor(value); };
const smooth = (from: number, to: number, value: number) => { const t = Math.min(1, Math.max(0, (value - from) / (to - from))); return t * t * (3 - 2 * t); };

/**
 * Two hanging cloths that meet in the middle, as points joined by threads. One unit is the width of the screen.
 * Every step is the same length, so the same steps always give the same picture.
 */
export class Veil {
  private x = new Float32Array(COLS * ROWS); private y = new Float32Array(COLS * ROWS);
  private oldX = new Float32Array(COLS * ROWS); private oldY = new Float32Array(COLS * ROWS);
  private gapX = 1.04 / (COLS - 1); private gapY: number;

  constructor(height: number) {
    this.gapY = (height * 1.03) / (ROWS - 1);
    for (let row = 0; row < ROWS; row++) for (let col = 0; col < COLS; col++) {
      const i = row * COLS + col;
      this.x[i] = this.oldX[i] = this.home(col); this.y[i] = this.oldY[i] = row * this.gapY - 0.01;
    }
  }
  private home(col: number) { return col * this.gapX - 0.02; }

  /** Drags the cloth near a finger along with it. */
  pull([fromX, fromY]: [number, number], [toX, toY]: [number, number]) {
    for (let i = COLS; i < COLS * ROWS; i++) {
      const near = Math.exp(-(((this.x[i] - fromX) ** 2 + ((this.y[i] - fromY) * 0.55) ** 2) / 0.022));
      if (near < 0.02) continue;
      this.x[i] += (toX - fromX) * near; this.y[i] += (toY - fromY) * near * 0.4;
    }
  }

  /** Moves on by a sixtieth of a second. `parting` is how long ago the curtain began to be drawn aside. */
  step(parting: number | null = null) {
    const { x, y, oldX, oldY, gapX, gapY } = this;
    const draw = parting === null ? 0 : smooth(0, 0.45, parting);
    for (let row = 1; row < ROWS; row++) {
      const drawn = draw * smooth(0.02, 0.5, row / ROWS) * 0.085;
      for (let col = 0; col < COLS; col++) {
        const i = row * COLS + col, vx = (x[i] - oldX[i]) * 0.968, vy = (y[i] - oldY[i]) * 0.968, home = this.home(col);
        oldX[i] = x[i]; oldY[i] = y[i];
        x[i] += vx + (home - x[i]) * 0.0007; y[i] += vy + 2.6 * STEP * STEP;
        if (drawn) x[i] += ((col < COLS / 2 ? home * 0.2 - 0.01 : 1.01 - (1 - home) * 0.2) - x[i]) * drawn;
      }
    }
    for (let pass = 0; pass < 4; pass++) {
      for (let row = 1; row < ROWS; row++) for (let col = 0; col < COLS; col++) {
        const i = row * COLS + col, up = i - COLS, dx = x[i] - x[up], dy = y[i] - y[up], long = Math.hypot(dx, dy) || 1e-6, off = (long - gapY) / long, share = row === 1 ? 1 : 0.5;
        x[i] -= dx * off * share; y[i] -= dy * off * share;
        if (row > 1) { x[up] += dx * off * 0.5; y[up] += dy * off * 0.5; }
      }
      // Cloth can bunch up, but only stretch a little. The middle seam is open.
      for (let row = 1; row < ROWS; row++) for (let col = 1; col < COLS; col++) {
        if (col === COLS / 2) continue;
        const i = row * COLS + col, dx = x[i] - x[i - 1], long = Math.abs(dx);
        if (long <= gapX * 1.1) continue;
        const off = ((long - gapX * 1.1) / long) * 0.3 * dx; x[i] -= off; x[i - 1] += off;
      }
    }
  }

  draw(canvas: HTMLCanvasElement, tint: string, time: number) {
    const scale = Math.min(typeof devicePixelRatio === 'number' ? devicePixelRatio : 1, 2), width = Math.round(canvas.clientWidth * scale), height = Math.round(canvas.clientHeight * scale);
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    const paint = canvas.getContext('2d');
    if (!paint) return;
    const { x, y } = this, dot = Math.max(width / 390, 0.35);
    paint.globalCompositeOperation = 'source-over'; paint.clearRect(0, 0, width, height);
    // Light adds up, so the cloth shines where it bunches.
    paint.globalCompositeOperation = 'lighter'; paint.fillStyle = paint.strokeStyle = tint;
    paint.globalAlpha = 0.14; paint.lineWidth = dot * 1.1; paint.beginPath();
    for (let col = 0; col < COLS; col++) for (let row = 0; row < ROWS; row++) { const i = row * COLS + col; if (row) paint.lineTo(x[i] * width, y[i] * width); else paint.moveTo(x[i] * width, y[i] * width); }
    paint.stroke();
    for (let level = 0; level < 4; level++) {
      paint.globalAlpha = [0.42, 0.62, 0.85, 1][level]; paint.beginPath();
      for (let i = 0; i < COLS * ROWS; i++) {
        const luck = random(i + 1), bright = luck > 0.985 ? 3 : luck > 0.9 ? 2 : luck > 0.5 ? 1 : 0;
        const now = bright > 1 && Math.sin(time * (1.4 + luck * 2) + luck * 900) < -0.2 ? 1 : bright;
        if (now !== level) continue;
        const size = dot * [1.1, 1.35, 1.9, 2.8][level]; paint.rect(x[i] * width - size / 2, y[i] * width - size / 2, size, size);
      }
      paint.fill();
    }
  }
}

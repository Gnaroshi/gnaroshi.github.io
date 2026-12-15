// Low-resolution layered skyline. Repaint only on resize, weather change or pointer input.
export function sky(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  let palette = 1,
    offset = 0,
    frame = 0;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const colors = [
    ["#2c82dc", "#81d4fb", "#ffe1b1", "#fff6df", "#99cef0", "#7098ce", "#466cb4", "#254977", "#172d59"],
    ["#43227b", "#dc5fa0", "#ffad64", "#fff3ad", "#ff9e89", "#ac5789", "#713d80", "#412962", "#221c47"],
    ["#10113e", "#313397", "#c173b0", "#dbedff", "#6865ae", "#4c4088", "#302862", "#201944", "#12112b"],
  ];
  function draw() {
    frame = 0;
    const w = canvas.width,
      h = canvas.height;
    const c = colors[palette];
    let seed = 79891;
    const random = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296;
    const rect = (color: string, x: number, y: number, a: number, b: number) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.floor(x), Math.floor(y), Math.ceil(a), Math.ceil(b));
    };
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.8);
    sky.addColorStop(0, c[0]);
    sky.addColorStop(0.6, c[1]);
    sky.addColorStop(1, c[2]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    const dusk = palette === 1;
    for (let n = 0; n < w * 0.4; n++) {
      const x = w * random(),
        y = random() * h * 0.46;
      if (palette !== 0) {
        rect(c[3], x, y, 1, 1);
        if (n % 22 === 0) {
          rect(c[3], x - 1, y, 3, 1);
          rect(c[3], x, y - 2, 1, 5);
        }
      }
    }
    const radius = Math.min(h * 0.115, w * 0.096),
      cy = h * (dusk ? 0.47 : 0.24);
    for (let y = -radius; y <= radius; y++) {
      const b = Math.sqrt(radius ** 2 - y ** 2);
      if (!dusk || y < 8 || Math.floor(y) % 5 !== 0) rect(c[3], w * 0.808 - b, cy + y, 2 * b, 1);
    }
    for (let i = 0; i < 21; i++) {
      const x = random() * (w + 60) - 38 + offset * 3,
        y = h * (0.15 + random() * 0.5),
        size = random() * 7 + 3;
      for (let j = 0; j < 24; j++) {
        const span = size * random();
        rect(j < 20 ? c[4] : c[2], x + random() * size * 6, y - span * 0.7, span * 4, Math.ceil(span * 0.63));
      }
    }
    for (let l = 0; l < 3; l++) {
      for (let x = -12; x < w + 12; x++) {
        const top =
          h * (0.63 + l * 0.09 + 0.06 * Math.sin(x * 0.033 + l) + 0.02 * Math.sin(x * 0.12) + random() * 0.013);
        rect(c[5 + l], x + offset * 4 * l, top, 1, h);
      }
    }
    // Backlit apartment blocks, rooftop water tanks, aerials and individually lit windows.
    for (let l = 0; l < 3; l++) {
      let x = -25 + offset * (l + 1) * 5;
      while (x < w + 24) {
        const span = Math.round(6 + random() * 12 + l * 5),
          y = Math.floor(h * (0.82 + 0.07 * l - random() * 0.2));
        rect(c[6 + l], x, y, span, h);
        rect(c[7 + Math.min(l, 1)], x, y, span * 0.33, h);
        rect(c[6 + l], x + 3, y - 3, span * 0.48, 4);
        if (random() > 0.55) {
          rect(c[7], x + 5, y - 8, 1, 7);
          rect(c[3], x + 5, y - 8, 1, 1);
        }
        for (let b = y + 3; b < h; b += 4)
          for (let a = x + 2; a < x + span - 2; a += 4) {
            const lit = random() > 0.69;
            if (lit || random() < 0.48) rect(lit ? c[3] : c[5], a, b, 2, 1);
          }
        x += span + 1;
      }
    }
    const tower = w * 0.875 + offset * 12;
    rect(c[8], tower - 3, h * 0.51, 6, h * 0.32);
    rect(c[8], tower, h * 0.34, 1, h * 0.3);
    for (let j = 0; j < 3; j++) {
      rect(c[8], tower - 6 + j, h * 0.505 + j * 4, 13 - j * 2, 4);
      rect(c[3], tower - 4, h * 0.505 + j * 4 + 1, 9, 1);
    }
    rect("#ff694e", tower - 1, h * 0.34, 3, 2);
    for (const f of [0, 1, 2]) {
      const from = -0.08 * w + offset * 17,
        to = w * 1.03 + offset * 17;
      ctx.strokeStyle = c[8];
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(from, h * 0.44 + f * 4);
      ctx.quadraticCurveTo(0.31 * w, h * 1.02 + f * 5, to, h * 0.57 + f * 3);
      ctx.stroke();
    }
    const pole = w * 0.154 + offset * 16;
    rect(c[8], pole, h * 0.46, 3, h * 0.5);
    for (const y of [h * 0.5, h * 0.54]) {
      rect(c[8], pole - 10, y, 22, 2);
      for (let j = 0; j < 4; j++) rect(c[8], pole - 8 + j * 5, y - 3, 2, 4);
    }
  }
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(draw);
  };
  new ResizeObserver(() => {
    canvas.width = Math.round(canvas.clientWidth / 3);
    canvas.height = Math.round(canvas.clientHeight / 3);
    schedule();
  }).observe(canvas);
  canvas.parentElement!.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || motion.matches) return;
    const next = Math.round((20 * e.clientX) / innerWidth) / 20 - 0.5;
    if (next !== offset) {
      offset = next;
      schedule();
    }
  });
  return (n: number) => {
    palette = n;
    schedule();
  };
}

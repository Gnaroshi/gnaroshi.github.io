export function negative(root: HTMLElement) {
  const controls = root.querySelectorAll<HTMLAnchorElement>("[data-focus]");
  const labels = root.querySelectorAll("article");
  const output = root.querySelector("output")!;
  const canvas = root.querySelector("canvas")!;
  const poster = root.querySelector<HTMLImageElement>(".exposure img")!;
  const range = root.querySelector("input")!;
  const ctx = canvas.getContext("2d", { alpha: false });
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const count = innerWidth < 760 ? 11200 : 22400;
  type Particles = { x: Float32Array; y: Float32Array; colors: string[] };
  const samples = new Map<number, Particles>();
  let current = 0,
    frame = 0,
    started = 0,
    lastMove = -1e4,
    mx = -500,
    my = -500;
  const x = new Float32Array(count),
    y = new Float32Array(count);
  const originX = new Float32Array(count),
    originY = new Float32Array(count);
  const jitterX = new Float32Array(count),
    jitterY = new Float32Array(count);
  let target: Particles | undefined;
  let lastDraw = 0;
  for (let i = 0; i < count; i++) {
    const r = Math.random() ** 4;
    jitterX[i] = r * Math.cos(i * 2.4);
    jitterY[i] = r * Math.sin(i * 2.4);
    x[i] = jitterX[i] * 1.4;
    y[i] = jitterY[i] * 1.4;
  }
  async function sample(index: number) {
    if (samples.has(index)) return samples.get(index)!;
    const source = document.createElement("canvas");
    const size = (source.width = source.height = 256);
    const pen = source.getContext("2d")!;
    const img = controls[index].querySelector("img")!;
    await img.decode();
    pen.imageSmoothingEnabled = false;
    pen.drawImage(img, 0, 0, size, size);
    const pixels = pen.getImageData(0, 0, size, size).data;
    const points: number[] = [];
    for (let n = 0; n < pixels.length; n += 4)
      if (pixels[n + 3] > 120 && Math.max(pixels[n], pixels[n + 1], pixels[n + 2]) > 57) points.push(n);
    if (!points.length) throw Error("No image samples");
    const p: Particles = { x: new Float32Array(count), y: new Float32Array(count), colors: [] };
    for (let i = 0; i < count; i++) {
      const n = points[Math.floor(Math.random() * points.length)];
      p.x[i] = (((n / 4) % size) + Math.random()) / size - 0.5;
      p.y[i] = (Math.floor(n / 4 / size) + Math.random()) / size - 0.5;
      const r = pixels[n],
        g = pixels[n + 1],
        b = pixels[n + 2];
      p.colors.push(
        i % 23 === 0
          ? "#fcffed"
          : r > g * 1.4
            ? r > 198
              ? "#ff7724"
              : "#fe491d"
            : b > r * 1.24
              ? g > 188
                ? "#59ffef"
                : g > 95
                  ? "#10c6c4"
                  : "#2e7780"
              : r > 186
                ? "#fff5cf"
                : r > 103
                  ? "#e7de8c"
                  : "#537077",
      );
    }
    samples.set(index, p);
    return p;
  }
  function request() {
    if (ctx && !frame && target && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    frame = 0;
    if (!target || !ctx) return;
    if (!motion.matches && now - lastDraw < 1000 / 60 - 1) {
      request();
      return;
    }
    lastDraw = now;
    const w = canvas.width,
      h = canvas.height;
    const size = Math.min(w, h) * (current === 0 ? 1.01 : 0.84);
    const progress = motion.matches ? 1 : Math.min(1, Math.max(0, (now - started) / 820));
    const t = 1 - (1 - progress) ** 4;
    const dispersion = +range.value / 100;
    const scatter = dispersion * 0.43 + Math.sin(progress * Math.PI) * 0.3;
    const push = motion.matches ? 0 : Math.max(0, 1 - (now - lastMove) / 600);
    const radius = size * 0.18,
      point = size / (count < 15000 ? 167 : 217);
    ctx.fillStyle = "#08080a";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < count; i++) {
      x[i] = originX[i] * (1 - t) + target.x[i] * t;
      y[i] = originY[i] * (1 - t) + target.y[i] * t;
      let u = w * 0.5 + (x[i] + scatter * jitterX[i]) * size;
      let v = h * 0.5 + (y[i] + scatter * jitterY[i]) * size;
      const dx = u - mx,
        dy = v - my;
      if (push && dx * dx + dy * dy < radius * radius) {
        const k = (1 - Math.sqrt(dx * dx + dy * dy) / radius) * push;
        u += k * (dx * 2 - dy);
        v += k * (dy * 2 + dx);
      }
      ctx.fillStyle = target.colors[i];
      const a = i % 17 ? point : point * 1.7;
      ctx.fillRect(u, v, a, a);
    }
    poster.hidden = true;
    canvas.hidden = false;
    if (progress < 1 || push > 0) request();
  }
  async function select(n: number) {
    const i = (current = (n + controls.length) % controls.length);
    labels.forEach((a, j) => (a.hidden = i !== j));
    controls.forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
    output.textContent = "0" + (i + 1) + " / 06";
    poster.src = controls[i].querySelector("img")!.src;
    if (!ctx) return;
    try {
      const particles = await sample(i);
      if (current !== i) return;
      originX.set(x);
      originY.set(y);
      target = particles;
      started = performance.now();
      request();
    } catch {
      if (current === i) {
        target = undefined;
        canvas.hidden = true;
        poster.hidden = false;
      }
    }
  }
  new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio, 1.35);
    canvas.width = Math.max(1, canvas.parentElement!.clientWidth * ratio);
    canvas.height = Math.max(1, canvas.parentElement!.clientHeight * ratio);
    request();
  }).observe(canvas.parentElement!);
  root.addEventListener(
    "pointermove",
    (e) => {
      if (motion.matches || e.pointerType !== "mouse") return;
      const r = canvas.getBoundingClientRect();
      if (e.clientX < r.left || e.clientY < r.top || e.clientY > r.bottom || !r.width) return;
      mx = ((e.clientX - r.left) * canvas.width) / r.width;
      my = ((e.clientY - r.top) * canvas.height) / r.height;
      lastMove = performance.now();
      request();
    },
    { passive: true },
  );
  controls.forEach((a, i) => {
    a.setAttribute("role", "button");
    a.onclick = (e) => {
      e.preventDefault();
      select(i);
    };
    a.onkeydown = (e) => {
      if (e.key === " ") {
        e.preventDefault();
        select(i);
      }
    };
  });
  canvas.parentElement!.addEventListener("pointerdown", (event) => {
    if (motion.matches) return;
    const bounds = canvas.getBoundingClientRect();
    mx = ((event.clientX - bounds.left) * canvas.width) / bounds.width;
    my = ((event.clientY - bounds.top) * canvas.height) / bounds.height;
    lastMove = performance.now();
    request();
  });
  root
    .querySelectorAll<HTMLButtonElement>(".pager button")
    .forEach((b, i) => (b.onclick = () => select(current + (i ? 1 : -1))));
  document.addEventListener("visibilitychange", request);
  range.oninput = request;
  select(0);
}

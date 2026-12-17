// Build-only concept models. No dimensions, traces or values represent a research run.
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

function draw(kind, step) {
  const scene = new T.Group();
  const paint = (color, metalness = 0.18) =>
    new T.MeshStandardMaterial({ color, metalness, roughness: 0.44 });
  const dark = paint(0x283238),
    silver = paint(0xb7c9ca, 0.48),
    rubber = paint(0x161c24);
  const teal = paint(0x148b80),
    cream = paint(0xf7efda),
    orange = paint(0xfc6326),
    yellow = paint(0xffba48);
  const purple = paint(0x8786df),
    led = new T.MeshBasicMaterial({ color: 0x77ffdd });
  function part(mat, g, x, y, z) {
    const m = new T.Mesh(g, mat);
    scene.add(m);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    return m;
  }
  const box = (mat, x, y, z, w, h, d, r = 0.026) => part(mat, new RoundedBoxGeometry(w, h, d, 2, r), x, y, z);
  const disc = (mat, x, y, z, r, h) => part(mat, new T.CylinderGeometry(r, r, h, 48), x, y, z);
  const ring = (mat, x, y, z, r, t) => part(mat, new T.TorusGeometry(r, t, 12, 64), x, y, z);
  const lead = (mat, r, points) =>
    part(
      mat,
      new T.TubeGeometry(new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p))), 32, r, 10, false),
      0,
      0,
      0,
    );
  if (kind === "adapters") {
    // One observation source, interchangeable conversion paths.
    box(rubber, 0, 0, 0, 6.66, 0.22, 2.74, 0.11);
    box(teal, 0, 0.15, 0, 6.74, 0.19, 2.8, 0.1);
    for (const x of [-3.08, 3.08])
      for (const z of [-1.13, 1.13]) {
        disc(silver, x, 0.28, z, 0.108, 0.078);
        box(dark, x, 0.32, z, 0.105, 0.01, 0.026);
      }
    box(dark, -2.09, 0.37, 0, 1.51, 0.25, 1.57);
    box(cream, -2.09, 0.99, -0.22, 1.54, 1.29, 0.94, 0.14);
    box(orange, -2.09, 1.61, -0.2, 1.41, 0.16, 0.82, 0.07);
    for (const [r, z, c] of [
      [0.59, 0.33, dark],
      [0.52, 0.49, silver],
      [0.47, 0.67, rubber],
      [0.34, 0.82, teal],
      [0.23, 0.9, dark],
    ])
      disc(c, -2.09, 1.02, z, r, 0.2).rotation.x = Math.PI / 2;
    disc(led, -2.18, 1.11, 1, 0.065, 0.03).rotation.x = Math.PI / 2;
    for (const i of [0, 1]) {
      const active = i === step;
      const x = i * 1.74 + 0.33,
        y = active ? 0 : 0.38,
        c = i === 0 ? orange : purple;
      const z = i ? -1.01 : 1.01;
      lead(active ? led : silver, active ? 0.052 : 0.029, [
        [-1.55, 0.31, z * 0.5],
        [-1.08, 0.31, z],
        [x - 0.25, 0.31, z],
        [x, 0.31, z * 0.65],
      ]);
      box(rubber, x, 0.375, 0, 1.45, 0.24, 1.31);
      box(active ? led : silver, x, 0.48, 0, 1.34, 0.066, 1.21);
      for (let k = 0; k < 6; k++) box(yellow, x - 0.45 + 0.18 * k, y + 0.44, 0, 0.1, 0.47, 0.45);
      box(c, x, y + 1.22, 0, 1.25, 1.31, 0.93, 0.1);
      box(dark, x, y + 1.22, 0.456, 1, 0.86, 0.088, 0.048);
      for (let a = 0; a <= i; a++)
        box(active ? led : cream, x + 0.25 * (a - 0.5 * i), y + 1.25, 0.51, 0.14, 0.43, 0.031);
      for (let k = 0; k < 5; k++) box(dark, x + 0.16 * (k - 2), y + 1.878, 0, 0.076, 0.026, 0.45);
    }
    scene.rotation.y = -0.31;
  } else if (kind === "contact") {
    const h = [0, 0, 0.47][step],
      span = step === 0 ? 0.94 : 0.661;
    box(dark, 0, -0.18, 0, 6.65, 0.28, 2.93, 0.12);
    box(silver, 0, -0.03, 0, 6.58, 0.12, 2.9);
    for (let i = -15; i <= 15; i++) box(dark, 0.2 * i, 0.042, 1.3, 0.026, 0.022, i % 5 === 0 ? 0.24 : 0.11);
    for (const s of [-1, 1]) {
      box(teal, 2.67 * s, 0.11, 0, 0.102, 0.15, 2.14);
      for (let i = 0; i < 4; i++) disc(dark, 2.2 * s, 0.042, -0.95 + i * 0.56, 0.102, 0.04);
    }
    ring(orange, 0, 0.063, 0, 1.18, 0.023).rotation.x = Math.PI / 2;
    box(orange, 0, h + 0.58, 0, 1.12, 1.1, 1.12, 0.08);
    box(cream, 0, h + 0.58, 0.562, 0.41, 0.41, 0.012).rotation.z = Math.PI / 4;
    box(orange, 0, h + 0.58, 0.57, 0.2, 0.2, 0.014).rotation.z = Math.PI / 4;
    disc(dark, 0, h + 2.11, 0, 0.46, 0.28);
    disc(orange, 0, h + 2.29, 0, 0.54, 0.16);
    box(dark, 0, h + 1.76, 0, 2.61, 0.53, 0.98, 0.09);
    box(teal, 0, h + 1.79, 0.486, 1.14, 0.3, 0.066);
    for (let i = -1; i < 2; i++) box(led, i * 0.24, h + 1.79, 0.526, 0.13, 0.107, 0.028);
    for (const s of [-1, 1]) {
      box(cream, s * span, h + 1.12, 0, 0.28, 0.9, 0.65);
      box(silver, s * span, h + 1.5, 0, 0.48, 0.25, 0.86);
      box(rubber, s * span, h + 0.69, 0, 0.202, 0.56, 0.72);
      for (let j = 0; j < 3; j++) box(silver, s * span, h + 0.57 + j * 0.108, 0.364, 0.14, 0.04, 0.02);
      disc(yellow, s * 1.08, h + 1.77, 0.502, 0.1, 0.052).rotation.x = Math.PI / 2;
    }
    scene.rotation.y = -0.29;
  } else {
    // The same open notebook, changing the place under the lens rather than inventing evidence.
    for (const s of [-1, 1]) {
      box(teal, s * 1.53, 0, 0, 3.11, 0.2, 3.82, 0.085);
      for (let k = 0; k < 3; k++) box(cream, s * 1.48, 0.14 + 0.107 * k, 0, 2.86, 0.086, 3.55);
      for (let k = 0; k < 6; k++) box(silver, s * 0.19, 0.423, -1.4 + k * 0.57, 0.22, 0.04, 0.095);
    }
    for (let k = 0; k < 6; k++) ring(dark, 0, 0.45, -1.4 + k * 0.57, 0.223, 0.036);
    box(orange, -1.72, 0.42, -1.32, 1.76, 0.035, 0.19);
    for (let k = 0; k < 8; k++)
      box(k === 2 ? teal : dark, -1.5, 0.421, -0.88 + k * 0.307, k % 3 === 0 ? 1.84 : 2.18, 0.035, 0.093);
    for (let k = 0; k < 3; k++) box(dark, 1.53, 0.421, 0.69 + k * 0.31, k === 2 ? 1.7 : 2.23, 0.035, 0.085);
    box(teal, 1.55, 0.425, -0.49, 2.21, 0.038, 1.5);
    for (const x of [1.1, 1.9]) {
      disc(cream, x, 0.467, -0.54, 0.28, 0.05);
      box(dark, x, 0.51, -0.54, 0.18, 0.04, 0.18);
    }
    for (let k = 0; k < 3; k++) box([orange, purple, yellow][k], 3, 0.19, -1.1 + k * 0.59, 0.65, 0.086, 0.43);
    const x = step ? 1.52 : -1.53,
      z = step ? -0.51 : -0.28;
    ring(dark, x, 0.81, z, 0.91, 0.104).rotation.x = Math.PI / 2;
    ring(yellow, x, 0.9, z, 0.91, 0.054).rotation.x = Math.PI / 2;
    lead(orange, 0.135, [
      [x + 0.65, 0.8, z + 0.65],
      [x + 1.07, 0.8, z + 1.07],
      [x + 1.62, 0.8, z + 1.62],
    ]);
    part(orange, new T.SphereGeometry(0.135, 18, 12), x + 1.62, 0.8, z + 1.62);
    scene.rotation.y = 0.23;
  }
  return scene;
}

export function diagrams(renderer, scene, camera) {
  const result = {};
  renderer.setSize(1120, 560);
  for (const kind of ["adapters", "contact", "source"]) {
    const note = kind === "source",
      center = note ? 0.14 : 1;
    camera.position.set(0, center + (note ? 12 : kind === "contact" ? 3.65 : 5.65), 10);
    camera.lookAt(0, center, 0);
    Object.assign(camera, { left: -4.3, right: 4.3, bottom: -2.15, top: 2.15, zoom: note ? 0.94 : 1 });
    camera.updateProjectionMatrix();
    for (let index = 0; index < (kind === "contact" ? 3 : 2); index++) {
      const model = draw(kind, index);
      scene.add(model);
      renderer.render(scene, camera);
      result[kind + "-" + index] = renderer.domElement.toDataURL("image/webp", 0.94).split(",")[1];
      scene.remove(model);
      model.traverse((m) => {
        m.geometry?.dispose();
        m.material?.dispose();
      });
    }
  }
  return result;
}

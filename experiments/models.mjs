// Build-only turntable. These meshes never ship to the reader.
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

function enamel(color, metalness = 0.16) {
  return new T.MeshStandardMaterial({ color, metalness, roughness: 0.49 });
}
const ivory = enamel(0xe9e2cf),
  ink = enamel(0x20252a, 0.4),
  gray = enamel(0x565e63, 0.4),
  steel = enamel(0xbac7cc, 0.55),
  orange = enamel(0xed531c),
  mint = enamel(0x269f95),
  gold = enamel(0xffa434, 0.37),
  violet = enamel(0x8584d6),
  glow = new T.MeshBasicMaterial({ color: 0x65fcd4 });
const materials = [orange, mint, gold, violet];

function build(kind, mark) {
  const model = new T.Group();
  const part = (geometry, mat, x, y, z) => {
    const m = new T.Mesh(geometry, mat);
    model.add(m);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    return m;
  };
  const box = (m, x, y, z, w, h, d, r = 0.045) => part(new RoundedBoxGeometry(w, h, d, 2, r), m, x, y, z);
  const disc = (m, x, y, z, r, h, top = r) => part(new T.CylinderGeometry(top, r, h, 40), m, x, y, z);
  const dial = (m, x, y, z, r, h) => {
    const item = disc(m, x, y, z, r, h);
    item.rotation.x = Math.PI / 2;
    return item;
  };
  const wire = (m, r, ...pts) =>
    part(
      new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), 32, r, 8, false),
      m,
      0,
      0,
      0,
    );
  const sheet = (x, y, z) => {
    box(ivory, x, y, z, 1.65, 1.8, 0.065);
    box(orange, x - 0.28, y + 0.55, z + 0.04, 0.69, 0.14, 0.025);
    for (let i = 0; i < 5; i++)
      box(gray, x - 0.12 * (i % 2), y + 0.27 - 0.18 * i, z + 0.04, 1.27 - 0.24 * (i % 2), 0.054, 0.02);
  };
  switch (kind) {
    case "badge":
      box(ink, 0, 0, 0, 2.84, 1.85, 0.23, 0.19);
      box(ivory, 0, 0, 0.07, 2.86, 1.82, 0.19, 0.16);
      box(orange, 0, 0.74, 0.16, 2.63, 0.23, 0.035);
      box(ink, -0.71, -0.02, 0.18, 1.04, 1.04, 0.055, 0.08);
      part(new T.PlaneGeometry(0.94, 0.94), new T.MeshBasicMaterial({ map: mark }), -0.71, -0.02, 0.21);
      box(ink, 0.49, 0.33, 0.17, 1.19, 0.16, 0.05);
      box(mint, 0.33, 0.08, 0.17, 0.87, 0.085, 0.05);
      for (let i = 0; i < 15; i++) box(ink, -0.08 + i * 0.087, -0.37, 0.17, i % 4 ? 0.038 : 0.07, 0.38, 0.04);
      box(steel, 0, 0.98, 0, 0.55, 0.64, 0.34);
      dial(ink, 0, 0.82, 0.186, 0.099, 0.06);
      box(orange, 0, 1.45, 0, 0.39, 0.52, 0.17);
      box(ink, 0, 1.31, 0, 0.56, 0.13, 0.33);
      for (let i = 0; i < 3; i++) box(materials[i], -0.4 + i * 0.4, 0, -0.12, 0.29, 0.46, 0.025);
      model.rotation.z = -0.17;
      break;
    case "papers":
      for (let i = 0; i < 3; i++) {
        const pivot = new T.Group();
        const start = model.children.length;
        box([mint, ink, orange][i], 0, 0, 0, 1.95, 2.38, 0.18);
        sheet(0, -0.04, 0.106);
        box(steel, 0.76, -0.77, 0.15, 0.13, 0.43, 0.08);
        pivot.add(...model.children.slice(start));
        model.add(pivot);
        pivot.rotation.x = -1.25;
        pivot.rotation.y = -0.22 * i;
        pivot.position.y = 0.25 * i;
      }
      box(ink, 1.24, 0.13, 0, 0.18, 0.16, 2.32);
      box(gold, 1.24, 0.13, -1, 0.2, 0.18, 0.48);
      dial(steel, 1.24, 0.13, 1.16, 0.075, 0.24);
      break;
    case "cap":
      disc(ink, 0, -0.17, 0, 0.8, 0.65, 1);
      disc(mint, 0, -0.43, 0, 0.83, 0.18, 0.85);
      box(ink, 0, 0.2, 0, 2.3, 0.15, 2.3).rotation.y = 0.47;
      disc(gold, 0, 0.285, 0, 0.12, 0.08);
      wire(gold, 0.035, [0, 0.32, 0], [0.87, 0.32, -0.35], [1.09, 0.28, -0.42], [1.19, -0.4, -0.39]);
      disc(gold, 1.19, -0.64, -0.39, 0.16, 0.49, 0.067);
      break;
    case "award":
      box(ink, 0, -1, 0, 1.42, 0.48, 1.16, 0.095);
      box(gold, 0, -1, 0.58, 0.82, 0.25, 0.04);
      disc(orange, 0, -0.7, 0, 0.48, 0.16);
      disc(gold, 0, -0.39, 0, 0.14, 0.62);
      disc(gold, 0, 0.29, 0, 0.25, 0.95, 0.81);
      disc(ink, 0, 0.82, 0, 0.738, 0.022);
      disc(gold, 0, 0.77, 0, 0.85, 0.075);
      for (const s of [-1, 1])
        wire(gold, 0.093, [s * 0.57, 0.58, 0], [s * 1, 0.59, 0], [s * 0.94, 0.1, 0], [s * 0.4, -0.12, 0]);
      break;
    case "camera":
      box(ink, 0, 0, 0, 2.95, 1.42, 1.29, 0.21);
      box(ivory, 0, 0.07, 0.12, 3, 1.21, 1.17, 0.18);
      box(orange, -1.18, 0, 0.32, 0.58, 1.41, 0.97, 0.14);
      box(gray, 0.19, 0.71, 0, 1.1, 0.39, 0.79);
      box(ink, 0.19, 0.76, 0.36, 0.76, 0.28, 0.18);
      disc(orange, -0.91, 0.75, 0, 0.23, 0.18);
      for (const [z, r, m] of [
        [0.7, 0.72, ink],
        [0.88, 0.68, steel],
        [1, 0.66, ink],
        [1.15, 0.6, gray],
        [1.2, 0.54, ink],
        [1.23, 0.36, mint],
        [1.24, 0.28, ink],
      ])
        dial(m, 0.25, -0.02, z, r, 0.18);
      dial(glow, 0.15, 0.085, 1.34, 0.073, 0.032);
      dial(mint, 1.12, 0.39, 0.74, 0.097, 0.1);
      break;
    case "chip":
      box(mint, 0, 0, 0, 2.46, 0.18, 2.46);
      box(ink, 0, 0.23, 0, 1.62, 0.34, 1.62);
      box(steel, 0, 0.42, 0, 1.32, 0.08, 1.32);
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j <= 1; j++)
          box(i === j ? orange : gray, 0.39 * i, 0.51, 0.39 * j, 0.34, 0.13, 0.34);
      for (let i = -4; i <= 4; i++)
        for (const s of [-1, 1]) {
          box(gold, 0.197 * i, 0.13, s, 0.112, 0.105, 0.38);
          box(gold, s, 0.13, 0.197 * i, 0.38, 0.105, 0.112);
        }
      model.rotation.x = 0.32;
      break;
    case "books":
      for (let i = 0; i < 3; i++) {
        const y = i * 0.48;
        const color = [orange, violet, mint][i];
        box(color, 0, y, 0, 2.28, 0.48, 1.58, 0.13);
        box(ivory, 0.08, y, 0.056, 2.2, 0.31, 1.6);
        box(color, -1.06, y, 0, 0.32, 0.48, 1.58);
        box(ink, -1.12, y, -0.5, 0.22, 0.49, 0.12);
        box(color, i === 1 ? 0.67 : 0.21, y + 0.13, 0.84, 0.24, 0.04, 0.47);
      }
      break;
    case "terminal":
      box(ink, 0, 0.15, 0.05, 2.53, 2.13, 1.85, 0.17);
      box(ivory, 0, 0.24, 0.36, 2.65, 2.17, 1.52, 0.22);
      box(gray, 0, 0.32, 1.07, 2.33, 1.72, 0.26, 0.16);
      box(ink, 0, 0.32, 1.16, 2.19, 1.61, 0.24, 0.15);
      for (const s of [-1, 1])
        box(glow, -0.53, 0.49 + s * 0.136, 1.29, 0.44, 0.101, 0.024).rotation.z = -s * 0.62;
      box(glow, 0.13, 0.28, 1.29, 0.58, 0.103, 0.02);
      for (let i = 0; i < 8; i++) box(gray, -1.33, 0.39, 0.72 - i * 0.13, 0.025, 0.85, 0.063);
      box(orange, 0.87, -0.67, 1.137, 0.28, 0.115, 0.06);
      box(ivory, 0, -1, 0, 2.13, 0.48, 1.68);
      box(gray, 0, -1.05, 1.81, 2.65, 0.31, 1.02);
      for (let i = 0; i < 9; i++)
        for (let j = 0; j < 3; j++)
          box(i === 8 ? orange : ivory, (i - 4) * 0.27, -0.875, 1.54 + j * 0.28, 0.23, 0.18, 0.21);
      break;
    case "pendant-on":
    case "pendant-off": {
      const lit = kind === "pendant-on";
      const shell = new T.MeshStandardMaterial({
        color: 0xf56520,
        metalness: 0.19,
        roughness: 0.32,
      });
      const reflector = lit ? new T.MeshBasicMaterial({ color: 0xffca61 }) : gray;
      const glass = lit ? new T.MeshBasicMaterial({ color: 0xfff9cc }) : ivory;
      // Spun enamel with a rolled lip, a brass socket and a frosted globe.
      const profile = [
        [1.72, -0.45],
        [1.77, -0.42],
        [1.77, -0.35],
        [1.63, -0.29],
        [1.14, 0.21],
        [0.96, 0.53],
        [0.78, 0.73],
        [0.58, 0.81],
        [0.4, 0.82],
      ].map(([r, y]) => new T.Vector2(r, y));
      part(new T.LatheGeometry(profile, 72), shell, 0, 0, 0);
      disc(ink, 0, -0.465, 0, 1.74, 0.09);
      disc(reflector, 0, -0.515, 0, 1.59, 0.06);
      disc(glass, 0, -0.55, 0, 1.23, 0.035);
      part(new T.SphereGeometry(0.63, 40, 24), glass, 0, -0.48, 0);
      disc(ink, 0, 1.1, 0, 0.49, 0.62);
      disc(gold, 0, 0.89, 0, 0.57, 0.12);
      for (const y of [1.06, 1.21, 1.36]) disc(gray, 0, y, 0, 0.51, 0.054);
      disc(steel, 0, 1.49, 0, 0.26, 0.18);
      for (let i = -3; i <= 3; i++) {
        const a = i * 0.28;
        const vent = box(ink, 0.99 * Math.sin(a), 0.48, 0.99 * Math.cos(a), 0.098, 0.29, 0.074);
        vent.rotation.set(-0.57, a, 0, "YXZ");
      }
      break;
    }
    case "typewriter":
      box(ink, 0, 0, 0, 3, 0.32, 2.27, 0.18);
      box(violet, 0, 0.28, 0, 3, 0.49, 2.24, 0.16);
      box(gray, 0, 0.58, -0.18, 2.96, 0.3, 0.77);
      box(ink, 0, 0.55, 0.54, 2.64, 0.18, 1.09);
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 9; i++)
          disc(i === 8 ? orange : ivory, (i - 4) * 0.28, 0.685 - j * 0.022, 0.15 + j * 0.29, 0.113, 0.21);
      box(ivory, 0, 0.679, 0.99, 1.35, 0.12, 0.15);
      disc(ink, 0, 0.93, -0.52, 0.225, 3.19).rotation.z = Math.PI / 2;
      sheet(0, 1.77, -0.64);
      box(violet, 0, 0.78, -0.17, 2.86, 0.38, 0.29);
      for (const s of [-1, 1]) disc(orange, s * 1.64, 0.93, -0.52, 0.16, 0.19).rotation.z = Math.PI / 2;
      break;
  }
  model.updateMatrixWorld();
  const bounds = new T.Box3().setFromObject(model);
  model.position.sub(bounds.getCenter(new T.Vector3()));
  return model;
}

export async function photograph(kinds) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  const size = 256;
  renderer.setSize(size, size);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-2, 2, 2, -2, 0.1, 35);
  const sun = new T.DirectionalLight(0xfff7df, 3.1);
  sun.position.set(-4, 10, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(512, 512);
  sun.shadow.normalBias = 0.018;
  const rim = new T.DirectionalLight(0xb6e2ff, 2.15);
  rim.position.set(4, 4, -4);
  scene.add(sun, rim, new T.HemisphereLight(0xffffff, 0xb3ad9b, 1.7));
  const mark = await new T.TextureLoader().loadAsync("/media/identity/gnaroshi-site-mark-64.png");
  mark.colorSpace = T.SRGBColorSpace;
  const sheet = document.createElement("canvas");
  sheet.width = sheet.height = size * 4;
  const ctx = sheet.getContext("2d");
  const result = {};
  for (const kind of kinds) {
    const model = build(kind, mark);
    scene.add(model);
    if (kind.startsWith("pendant-")) {
      camera.position.set(0, -2.45, 10);
      camera.lookAt(0, 0, 0);
      camera.zoom = 1.08;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
      result[kind] = renderer.domElement.toDataURL("image/webp", 0.96).split(",")[1];
      scene.remove(model);
      model.traverse((m) => m.geometry?.dispose());
      continue;
    }
    ctx.clearRect(0, 0, sheet.width, sheet.height);
    // Fit every angle with one scale so turning a model doesn't change its size.
    function look(i) {
      const angle = (i * Math.PI) / 8 - 0.49;
      camera.position.set(Math.sin(angle) * 10, kind === "badge" ? 2.1 : 4.7, Math.cos(angle) * 10);
      camera.lookAt(0, 0, 0);
      camera.updateMatrixWorld();
    }
    let radius = 0;
    model.updateMatrixWorld(true);
    const point = new T.Vector3();
    for (let i = 0; i < 16; i++) {
      look(i);
      model.traverse((m) => {
        if (!m.isMesh) return;
        const pos = m.geometry.attributes.position;
        const matrix = new T.Matrix4().multiplyMatrices(camera.matrixWorldInverse, m.matrixWorld);
        for (let v = 0; v < pos.count; v++) {
          point.fromBufferAttribute(pos, v).applyMatrix4(matrix);
          radius = Math.max(radius, Math.abs(point.x), Math.abs(point.y));
        }
      });
    }
    camera.zoom = 1.94 / radius;
    camera.updateProjectionMatrix();
    for (let i = 0; i < 16; i++) {
      look(i);
      renderer.render(scene, camera);
      ctx.drawImage(renderer.domElement, (i % 4) * size, Math.floor(i / 4) * size);
    }
    result[kind] = sheet.toDataURL("image/webp", 0.87).split(",")[1];
    scene.remove(model);
    model.traverse((m) => m.geometry?.dispose());
  }
  renderer.dispose();
  return result;
}

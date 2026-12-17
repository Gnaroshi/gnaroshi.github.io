import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export async function robot(host: HTMLElement, plates?: HTMLCanvasElement[]) {
  const urls: string[] = JSON.parse(host.dataset.icons || "[]");
  const textures = plates
    ? plates.map((plate) => new T.CanvasTexture(plate))
    : await Promise.all(urls.map((url) => new T.TextureLoader().loadAsync(url)));
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-5, 5, 4, -4, 0.1, 90);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const sun = new T.DirectionalLight(0xfff7df, 3.1);
  sun.position.set(3, 10, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(768, 768);
  renderer.shadowMap.autoUpdate = false;
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.1, far: 25 });
  sun.shadow.normalBias = 0.018;
  const rim = new T.DirectionalLight(0xb6e2ff, 2.15);
  rim.position.set(-4, 4, -4);
  scene.add(new T.HemisphereLight(0xffffff, 0xb3ad9b, 1.7), sun, rim);
  const paint = (color: number, metalness = 0.15, roughness = 0.55) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const orange = paint(0xf65007),
    amber = paint(0xff912e),
    black = paint(0x20252a, 0.43),
    gray = paint(0x525c63, 0.45),
    pale = paint(0xe0e3de),
    metal = paint(0xc6d1d4, 0.55),
    mint = paint(0x28cab4);
  const group = (parent: T.Object3D, x = 0, y = 0, z = 0) => {
    const g = new T.Group();
    parent.add(g);
    g.position.set(x, y, z);
    return g;
  };
  function mesh(parent: T.Object3D, geometry: T.BufferGeometry, material: T.Material, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(geometry, material);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  const box = (
    parent: T.Object3D,
    mat: T.Material,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    r = 0.04,
  ) => mesh(parent, r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d), mat, x, y, z);
  const cylinder = (
    parent: T.Object3D,
    mat: T.Material,
    r: number,
    length: number,
    x: number,
    y: number,
    z: number,
  ) => mesh(parent, new T.CylinderGeometry(r, r, length, 32), mat, x, y, z);
  function bolt(g: T.Object3D, x: number, y: number, z: number, r = 0.055) {
    mesh(g, new T.CylinderGeometry(r, r, 0.048, 6), metal, x, y, z).rotation.x = Math.PI / 2;
  }
  // Batch rigid parts per material; keep only joints and payloads movable.
  function batch(g: T.Group) {
    const batches = new Map<T.Material, T.BufferGeometry[]>();
    for (const child of [...g.children]) {
      if (!(child instanceof T.Mesh)) continue;
      child.updateMatrix();
      const geometry = child.geometry.index ? child.geometry.toNonIndexed() : child.geometry;
      geometry.applyMatrix4(child.matrix);
      if (!batches.has(child.material)) batches.set(child.material, []);
      batches.get(child.material)!.push(geometry);
      g.remove(child);
    }
    for (const [mat, parts] of batches) mesh(g, mergeGeometries(parts), mat);
  }
  const floor = mesh(
    scene,
    new T.PlaneGeometry(36, 36),
    new T.ShadowMaterial({ opacity: plates ? 0.095 : 0.19 }),
    0,
    -0.32,
    0,
  );
  floor.rotation.x = -Math.PI / 2;
  floor.castShadow = false;
  const stand = group(scene);
  box(stand, black, 6.7, 0.24, 3.85, 0, -0.18, 0, 0.1);
  box(stand, pale, 6.82, 0.28, 3.95, 0, 0.032, 0, 0.11);
  box(stand, gray, 6.38, 0.065, 1.56, 0, 0.19, 1.02);
  for (let n = 0; n < 34; n++) {
    const x = n * 0.179 - 2.96;
    cylinder(stand, metal, 0.076, 1.33, x, 0.227, 1.02).rotation.x = Math.PI / 2;
  }
  for (const z of [0.24, 1.8]) {
    box(stand, black, 6.42, 0.16, 0.11, 0, 0.24, z);
    box(stand, orange, 6.35, 0.04, 0.12, 0, 0.302, z);
  }
  for (let i = 0; i < 12; i++) box(stand, gray, 0.08, 0.06, 0.06, -3 + i * 0.18, 0.01, 1.975, 0);
  for (let i = 0; i < 4; i++)
    box(stand, i === 0 ? mint : black, 0.15, 0.07, 0.04, 2.4 + i * 0.2, 0.01, 1.98, 0);
  for (let i = 0; i < 6; i++) box(stand, gray, 0.12, 0.025, 1.12, -2.9 + i * 0.22, 0.178, -0.9, 0);
  const base = new T.Vector3(1.84, 1.16, -0.95);
  for (const [r, h, y, mat] of [
    [0.98, 0.13, 0.245, black],
    [0.8, 0.28, 0.44, orange],
    [0.76, 0.12, 0.64, gray],
    [0.69, 0.1, 0.73, black],
    [0.63, 0.35, 0.94, orange],
  ] as const) {
    cylinder(stand, mat, r, h, base.x, y, base.z);
  }
  batch(stand);
  const cases = [orange, mint, amber, plates ? paint(0xa69af6) : pale];
  const blocks = textures.map((texture, i) => {
    texture.colorSpace = T.SRGBColorSpace;
    texture.magFilter = T.NearestFilter;
    const g = group(scene, -2.34 + i * 1.55, 0.83, 1.02);
    const mat = cases[i];
    box(g, mat, 1.06, 1.06, 1.06, 0, 0, 0, 0.105);
    box(g, black, 0.91, 0.91, 0.035, 0, 0, 0.519, 0.03);
    const sticker = new T.MeshBasicMaterial({ map: texture });
    const size = plates ? 0.89 : 0.81;
    mesh(g, new T.PlaneGeometry(size, size), sticker, 0, 0, 0.54);
    box(g, black, 0.4, 0.03, 0.08, 0, 0.52, 0.26);
    batch(g);
    return g;
  });
  const arm = group(scene, base.x, base.y, base.z);
  function joint(g: T.Group, r: number) {
    for (const [mat, radius, d, z] of [
      [black, r, 1.08, 0],
      [orange, r * 0.92, 1.13, 0],
      [gray, r * 0.76, 1.18, 0],
      [pale, r * 0.62, 1.22, 0],
      [black, r * 0.4, 1.24, 0],
      [orange, r * 0.28, 1.26, 0],
    ] as const) {
      cylinder(g, mat, radius, d * r, 0, 0, z).rotation.x = Math.PI / 2;
    }
    for (let i = 0; i < 6; i++)
      bolt(g, Math.sin((i * Math.PI) / 3) * r * 0.68, Math.cos((i * Math.PI) / 3) * r * 0.68, 0.61 * r, 0.03);
  }
  const length = 2.94;
  const first = group(arm),
    second = group(arm);
  [first, second].forEach((g, i) => {
    const w = i ? 0.56 : 0.76;
    joint(g, i ? 0.51 : 0.62);
    box(g, orange, length - 0.08, w, 0.49, length / 2, 0, 0, 0.14);
    box(g, i ? pale : orange, length * 0.54, w * 0.8, 0.54, length * 0.52, 0, 0, 0.085);
    box(g, black, length * 0.39, 0.135, 0.56, length * 0.52, 0, 0, 0.04);
    for (let n = 0; n < 4; n++)
      box(g, i ? orange : amber, 0.09, 0.11, 0.575, length * 0.43 + 0.15 * n, 0, 0, 0);
    const tube = new T.CatmullRomCurve3([
      new T.Vector3(0, 0.3, -0.12),
      new T.Vector3(0.5, w * 0.79, -0.11),
      new T.Vector3(length - 0.58, w * 0.77, -0.11),
      new T.Vector3(length, 0.22, -0.1),
    ]);
    mesh(g, new T.TubeGeometry(tube, 22, 0.052, 8, false), black);
    batch(g);
  });
  const grip = group(arm);
  const coupling = group(grip);
  joint(coupling, 0.365);
  batch(coupling);
  cylinder(grip, black, 0.3, 0.3, 0, -0.39, 0);
  cylinder(grip, metal, 0.31, 0.12, 0, -0.55, 0);
  box(grip, black, 1.18, 0.22, 0.39, 0, -0.7, 0);
  for (const side of [-1, 1]) {
    box(grip, pale, 0.16, 0.49, 0.38, 0.58 * side, -0.98, 0);
    box(grip, gray, 0.14, 0.28, 0.4, 0.57 * side, -1.16, 0);
  }
  batch(grip);
  const lighting = mesh(
    scene,
    new T.RingGeometry(0.88, 0.93, 32),
    new T.MeshBasicMaterial({ color: 0x38be9e }),
    0,
    0.337,
    1.02,
  );
  lighting.rotation.x = -Math.PI / 2;
  lighting.castShadow = false;
  const views = plates ? [0.27, 0.17, -0.1, -0.27] : [0.35, 0.2, -0.14, -0.56];
  let choice = Number(host.dataset.start ?? 0),
    held = choice,
    lifted = true,
    azimuth = views[choice],
    angle = azimuth,
    frame = 0,
    previous = 0;
  let wristX = blocks[choice].position.x,
    departure = wristX,
    height = reduced.matches || plates ? 1.55 : 0.08;
  let visible = true,
    dirty = true,
    wasMoving = true;
  function draw(t: number) {
    frame = 0;
    if (!visible || document.hidden) return;
    const rate = reduced.matches
      ? 1
      : 1 - Math.exp(-Math.min(135, Math.max(0, t - previous)) / (plates ? 54 : 84));
    previous = t;
    const target = blocks[choice].position.x;
    if (reduced.matches) {
      held = choice;
      wristX = target;
    }
    const putDown = held !== choice && height > 0.008;
    if (!putDown && held !== choice) {
      departure = wristX;
      held = choice;
    }
    const traveling = Math.abs(target - wristX) > 0.025;
    if (!putDown) wristX += (target - wristX) * rate;
    height += ((putDown || traveling ? 0 : lifted ? 1.55 : 0) - height) * rate;
    blocks.forEach((block, index) => {
      block.position.y = 0.83 + (index === held ? height : 0);
    });
    lighting.position.x = target;
    const span = Math.hypot(wristX - base.x, 1.02 - base.z);
    arm.rotation.y = Math.atan2(base.z - 1.02, wristX - base.x);
    // Clear adjacent parcels when the empty gripper is moving between topics.
    const clearance =
      plates && !putDown
        ? Math.min(0.66, Math.abs(target - wristX) * 2, Math.abs(wristX - departure) * 2)
        : 0;
    const rise = 0.83 + height + 1.4 - base.y + clearance;
    const alpha = Math.atan2(rise, span),
      beta = Math.acos(Math.min(1, Math.hypot(span, rise) / (2 * length)));
    first.rotation.z = alpha + beta;
    second.position.set(length * Math.cos(alpha + beta), length * Math.sin(alpha + beta), 0);
    second.rotation.z = alpha - beta;
    grip.position.set(span, rise, 0);
    grip.rotation.y = -arm.rotation.y;
    coupling.rotation.y = arm.rotation.y;
    angle += (azimuth - angle) * rate;
    camera.position.set(Math.sin(angle) * 14, 8, Math.cos(angle) * 14);
    camera.lookAt(0, plates ? 2.32 : 2.1, 0);
    const movingArm = putDown || traveling || Math.abs(height - (lifted ? 1.55 : 0)) > 0.003;
    // A camera drag does not move the light or any shadow caster.
    renderer.shadowMap.needsUpdate = movingArm || wasMoving;
    wasMoving = movingArm;
    renderer.render(scene, camera);
    if (plates && !movingArm && Math.abs(azimuth - angle) <= 0.001) host.dataset.selected = String(choice);
    host.dataset.frames = String(Number(host.dataset.frames || 0) + 1);
    dirty = Math.abs(azimuth - angle) > 0.001 || movingArm;
    if (dirty) frame = requestAnimationFrame(draw);
  }
  function update() {
    dirty = true;
    if (reduced.matches) wasMoving = true;
    if (!frame && visible && !document.hidden) {
      previous = performance.now() - 16;
      frame = requestAnimationFrame(draw);
    }
  }
  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    const r = plates ? Math.max(3.68, (4.32 * h) / w) : Math.max(3.38, (4.69 * h) / w);
    camera.top = r;
    camera.bottom = -r;
    camera.left = (-r * w) / h;
    camera.right = -camera.left;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    update();
  });
  resize.observe(host);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && dirty) update();
  });
  observer.observe(host);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) update();
  });
  host.append(renderer.domElement);
  host.querySelector("img")!.hidden = true;
  const controls = host.parentElement!.querySelector<HTMLElement>(".manipulate")!;
  controls.hidden = false;
  const label = () =>
    controls.querySelectorAll("span").forEach((span, i) => (span.hidden = i !== (lifted ? 0 : 1)));
  controls.querySelector<HTMLButtonElement>("[data-lift]")!.onclick = () => {
    lifted = !lifted;
    label();
    update();
  };
  controls.querySelector<HTMLButtonElement>("[data-turn]")!.onclick = () => {
    azimuth = plates ? views[choice] : views[0];
    update();
  };
  let drag = 0,
    distance = 0;
  const ray = new T.Raycaster();
  host.onpointerdown = (e) => {
    host.setPointerCapture(e.pointerId);
    drag = e.clientX;
    distance = 0;
  };
  function hitBlock(e: PointerEvent) {
    const bounds = host.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2(
        (2 * (e.clientX - bounds.left)) / bounds.width - 1,
        1 - (2 * (e.clientY - bounds.top)) / bounds.height,
      ),
      camera,
    );
    const hit = ray.intersectObjects(blocks, true)[0];
    return hit ? blocks.findIndex((b) => hit.object.parent === b) : -1;
  }
  host.onpointermove = (e) => {
    if (!host.hasPointerCapture(e.pointerId)) {
      if (plates && e.pointerType === "mouse") host.style.cursor = hitBlock(e) >= 0 ? "pointer" : "";
      return;
    }
    distance += Math.abs(e.clientX - drag);
    azimuth -= (e.clientX - drag) * 0.012;
    if (plates) azimuth = T.MathUtils.clamp(azimuth, -0.92, 0.92);
    drag = e.clientX;
    update();
  };
  host.onpointerup = (e) => {
    if (distance > 5 || !host.hasPointerCapture(e.pointerId)) return;
    const selected = hitBlock(e);
    if (selected < 0) return;
    if (selected === choice) controls.querySelector<HTMLButtonElement>("[data-lift]")!.click();
    else host.dispatchEvent(new CustomEvent("pick-block", { detail: selected }));
  };
  renderer.domElement.addEventListener("webglcontextlost", () => {
    renderer.domElement.hidden = true;
    host.querySelector("img")!.hidden = false;
    controls.hidden = true;
    visible = false;
    resize.disconnect();
    observer.disconnect();
    host.onpointerup = host.onpointermove = host.onpointerdown = null;
    host.style.cursor = "auto";
  });
  return {
    pick(i: number) {
      delete host.dataset.selected;
      choice = i;
      lifted = true;
      azimuth = views[i];
      label();
      update();
    },
  };
}

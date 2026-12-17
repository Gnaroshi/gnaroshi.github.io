import * as T from "three";
import { taskLight } from "./taskLight";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export async function robot(host: HTMLElement, plates?: HTMLCanvasElement[]) {
  const urls: string[] = JSON.parse(host.dataset.icons || "[]");
  const textures = plates
    ? plates.map((plate) => new T.CanvasTexture(plate))
    : await Promise.all(urls.map((url) => new T.TextureLoader().loadAsync(url)));
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-5, 5, 4, -4, 0.1, 90);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const sun = new T.DirectionalLight(0xfff7df, 3.1);
  sun.position.set(plates ? -4 : 3, 10, 6);
  sun.castShadow = !plates;
  sun.shadow.mapSize.set(768, 768);
  renderer.shadowMap.autoUpdate = false;
  Object.assign(sun.shadow.camera, {
    left: -6,
    right: 6,
    top: 6,
    bottom: -6,
    near: 0.1,
    far: 25,
  });
  sun.shadow.normalBias = 0.018;
  const rim = new T.DirectionalLight(0xb6e2ff, 2.15);
  rim.position.set(plates ? 4 : -4, 4, -4);
  const fill = new T.HemisphereLight(0xffffff, 0xb3ad9b, 1.7);
  scene.add(fill, sun, rim);
  const fixture = plates ? taskLight(scene) : null;
  const lamp = host.parentElement?.querySelector<HTMLButtonElement>("[data-lamp]");
  const bench = new T.Group();
  scene.add(bench);
  const sky = rim.color.clone(),
    moon = new T.Color(0x73bdff);
  let night = plates && document.documentElement.dataset.skylight !== "light" ? 1 : 0;
  let power = night;
  const paint = (color: number, metalness = 0.15, roughness = 0.55) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const orange = paint(plates ? 0xed531c : 0xf65007),
    amber = paint(0xff912e),
    black = paint(0x20252a, 0.43),
    gray = paint(0x525c63, 0.45),
    pale = paint(plates ? 0xe6decb : 0xe0e3de),
    metal = paint(0xc6d1d4, 0.55),
    mint = paint(plates ? 0x269f95 : 0x28cab4);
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
  const shadows = new T.ShadowMaterial({ opacity: 0.19 });
  if (fixture) {
    // Let long projected shadows dissipate before reaching the finite canvas.
    shadows.onBeforeCompile = (shader) => {
      shader.vertexShader =
        "varying vec2 ground;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\n ground = position.xy;",
        );
      shader.fragmentShader =
        "varying vec2 ground;\n" +
        shader.fragmentShader.replace(
          "#include <tonemapping_fragment>",
          `float fade = 1.0 - smoothstep(3.35, 4.70, -ground.x);
         fade *= 1.0 - smoothstep(5.35, 6.15, ground.x);
         gl_FragColor.a *= fade * (1.0 - smoothstep(2.05, 3.24, abs(ground.y)));
         #include <tonemapping_fragment>`,
        );
    };
  }
  const floor = mesh(scene, new T.PlaneGeometry(36, 36), shadows, 0, -0.32, 0);
  floor.rotation.x = -Math.PI / 2;
  floor.castShadow = false;
  const stand = group(bench);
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
  const cases = [orange, mint, amber, plates ? paint(0x8584d6) : pale];
  let selectSign: ((index: number) => void) | undefined;
  if (plates) {
    // A soft contact print anchors the feet even with a very low sun angle.
    const print = document.createElement("canvas");
    print.width = 384;
    print.height = 256;
    const brush = print.getContext("2d")!;
    brush.fillStyle = "#30281c";
    brush.shadowColor = "#30281c";
    brush.shadowBlur = 17;
    brush.beginPath();
    brush.roundRect(35, 38, 314, 180, 14);
    brush.fill();
    const shade = mesh(
      bench,
      new T.PlaneGeometry(8.2, 5.55),
      new T.MeshBasicMaterial({
        map: new T.CanvasTexture(print),
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      }),
      0,
      -0.315,
      0,
    );
    shade.castShadow = shade.receiveShadow = false;
    shade.rotation.x = -Math.PI / 2;
    const cable = (points: number[][]) => {
      const path = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)));
      mesh(stand, new T.TubeGeometry(path, 36, 0.042, 6, false), black);
    };
    // Instrument rack behind the conveyor, outside the gripper's sweep.
    box(stand, black, 2.94, 0.23, 1.17, -1.52, 0.29, -1.01);
    box(stand, pale, 2.87, 0.82, 1.12, -1.52, 0.77, -1.01, 0.12);
    box(stand, black, 2.64, 0.58, 0.08, -1.52, 0.78, -0.437);
    for (let i = 0; i < 4; i++) {
      cylinder(stand, i === 3 ? orange : metal, 0.124, 0.132, -1.54 + 0.35 * i, 0.78, -0.338).rotation.x =
        Math.PI / 2;
      box(stand, black, 0.033, 0.091, 0.02, -1.54 + 0.35 * i, 0.82, -0.27, 0);
    }
    for (let i = 0; i < 5; i++)
      box(stand, i === 0 ? mint : gray, 0.108, 0.19, 0.07, -2.65 + i * 0.16, 0.77, -0.37, 0.012);
    box(stand, gray, 1.73, 0.12, 0.87, -1.8, 1.22, -1.07);
    box(stand, pale, 1.91, 1.32, 1.14, -1.8, 1.88, -1.07, 0.18);
    box(stand, black, 1.66, 1.03, 0.15, -1.8, 1.88, -0.516, 0.07);
    for (let k = 0; k < 8; k++) box(stand, gray, 0.69, 0.015, 0.035, -1.81, 2.54, -1.44 + 0.093 * k, 0);
    // The screen repeats the selected parcel's pictogram, never a simulated metric.
    const signs = textures.map((map) => {
      map.colorSpace = T.SRGBColorSpace;
      const logo = map.clone();
      logo.repeat.set(0.91, 0.65);
      logo.offset.set(0.045, 0.35);
      logo.needsUpdate = true;
      return new T.MeshBasicMaterial({ map: logo });
    });
    const display = mesh(bench, new T.PlaneGeometry(1.24, 0.85), signs[0], -1.8, 1.88, -0.435);
    display.castShadow = display.receiveShadow = false;
    selectSign = (index) => {
      display.material = signs[index];
    };
    cable([
      [-2.7, 1.7, -1.2],
      [-3.17, 1.5, -1.4],
      [-3.13, 0.38, -1.55],
      [-2, 0.23, -1.78],
      [0.69, 0.22, -1.7],
      [1.32, 0.44, -1.4],
    ]);
    cable([
      [-0.81, 1.71, -1.06],
      [-0.34, 1.61, -1.05],
      [-0.21, 1.24, -0.87],
      [-0.04, 0.41, -0.76],
      [0.2, 0.23, -0.49],
      [1.29, 0.24, -0.39],
    ]);
    // Stereo camera behind the conveyor.
    cylinder(stand, black, 0.28, 0.18, 0.26, 0.26, -1.43);
    cylinder(stand, metal, 0.067, 1.45, 0.26, 1.03, -1.43);
    box(stand, black, 1.08, 0.37, 0.42, 0.26, 1.78, -1.43, 0.1);
    for (const x of [-0.04, 0.56]) {
      cylinder(stand, gray, 0.137, 0.13, x, 1.78, -1.2).rotation.x = Math.PI / 2;
      cylinder(stand, mint, 0.08, 0.14, x, 1.78, -1.19).rotation.x = Math.PI / 2;
    }
    for (const side of [-1, 1])
      for (const z of [-1.7, 1.7]) {
        cylinder(stand, black, 0.15, 0.08, 3.19 * side, 0.19, z);
        cylinder(stand, metal, 0.087, 0.09, 3.19 * side, 0.2, z);
      }
  }
  batch(stand);
  const blocks = textures.map((texture, i) => {
    texture.colorSpace = T.SRGBColorSpace;
    texture.magFilter = T.NearestFilter;
    const g = group(bench, -2.34 + i * 1.55, 0.83, 1.02);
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
  const arm = group(bench, base.x, base.y, base.z);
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
    bench,
    new T.RingGeometry(0.88, 0.93, 32),
    new T.MeshBasicMaterial({ color: 0x38be9e }),
    0,
    0.337,
    1.02,
  );
  lighting.rotation.x = -Math.PI / 2;
  lighting.castShadow = false;
  const views = plates ? [0.39, -0.24, -0.11, -0.27] : [0.35, 0.2, -0.14, -0.56];
  const gauge = host.parentElement?.querySelector<HTMLElement>("[data-angle]");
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
    wasMoving = true;
  let width = 0,
    heightPx = 0,
    resized = true;
  function draw(t: number) {
    frame = 0;
    if (!visible || document.hidden) return;
    // Resizing clears the framebuffer. Never clear a parked rig between draws.
    const reframe = resized;
    if (resized) {
      const w = host.clientWidth,
        h = host.clientHeight;
      if (!w || !h) return;
      if (w !== width || h !== heightPx) {
        width = w;
        heightPx = h;
        const r = plates ? Math.max(4, (5.5 * h) / w) : Math.max(3.38, (4.69 * h) / w);
        camera.top = r;
        camera.bottom = -r;
        camera.left = (-r * w) / h;
        camera.right = -camera.left;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
      resized = false;
    }
    const rate = reduced.matches
      ? 1
      : 1 - Math.exp(-Math.min(135, Math.max(0, t - previous)) / (plates ? 54 : 84));
    previous = t;
    const changing = power !== night;
    if (fixture) {
      power += (night - power) * rate;
      if (Math.abs(night - power) < 0.005) power = night;
      fixture.illuminate(power);
      shadows.opacity = 0.18 + power * 0.54;
      sun.intensity = 1.7 - power * 1.21;
      rim.color.lerpColors(sky, moon, power);
      rim.intensity = 2.15 + power * 0.67;
      fill.intensity = 1.7 - power * 0.74;
      if (power === night) host.dataset.lighting = night ? "dark" : "light";
    }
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
    selectSign?.(choice);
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
    const rotating = Math.abs(angle - azimuth) > 0.0001;
    angle += (azimuth - angle) * rate;
    if (gauge) gauge.style.transform = "rotate(" + angle + "rad)";
    if (fixture && lamp) {
      bench.rotation.y = -angle;
      camera.position.set(0.77, 8, 14);
      camera.lookAt(0.77, 2.36, 0);
      camera.updateMatrixWorld();
      if (reframe || changing) {
        const foot = fixture.base.clone().project(camera);
        const bulb = fixture.bulb.clone().project(camera);
        if (reframe) {
          const left = host.offsetLeft + ((1 + foot.x) * width) / 2;
          const top = host.offsetTop + ((1 - foot.y) * heightPx) / 2 + 2;
          lamp.style.left = left + "px";
          lamp.style.top = top + "px";
        }
        lamp.dataset.dx = String(((bulb.x - foot.x) * width) / 2);
        lamp.dataset.dy = String(((foot.y - bulb.y) * heightPx) / 2 - 2);
      }
    } else {
      camera.position.set(Math.sin(angle) * 14, 8, Math.cos(angle) * 14);
      camera.lookAt(0, 2.1, 0);
    }
    const movingArm = putDown || traveling || Math.abs(height - (lifted ? 1.55 : 0)) > 0.003;
    renderer.shadowMap.needsUpdate = movingArm || wasMoving || changing || (!!fixture && rotating);
    wasMoving = movingArm;
    renderer.render(scene, camera);
    if (!host.dataset.frames) host.querySelector("img")!.hidden = true;
    if (plates && !movingArm && Math.abs(azimuth - angle) <= 0.001) host.dataset.selected = String(choice);
    host.dataset.frames = String(Number(host.dataset.frames || 0) + 1);
    if (Math.abs(azimuth - angle) > 0.001 || movingArm || night !== power)
      frame = requestAnimationFrame(draw);
  }
  function update() {
    if (reduced.matches) wasMoving = true;
    if (!frame && visible && !document.hidden) {
      previous = performance.now() - 16;
      frame = requestAnimationFrame(draw);
    }
  }
  const resize = new ResizeObserver(() => {
    resized = true;
    update();
  });
  resize.observe(host);
  const observer = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    if (visible) update();
  });
  observer.observe(host);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) update();
  });
  host.append(renderer.domElement);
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
    if (fixture && ray.intersectObject(fixture.lamp, true).length) return blocks.length;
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
    if (selected === blocks.length) return lamp?.click();
    if (selected === choice) controls.querySelector<HTMLButtonElement>("[data-lift]")!.click();
    else host.dispatchEvent(new CustomEvent("pick-block", { detail: selected }));
  };
  renderer.domElement.addEventListener("webglcontextlost", () => {
    lamp?.removeAttribute("style");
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
    setLamp(on: boolean) {
      if (!fixture) return;
      night = Number(on);
      delete host.dataset.lighting;
      update();
    },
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

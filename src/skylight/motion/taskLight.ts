import * as T from "three";

// The lamp stays on the floor while the visitor turns the conveyor.
export function taskLight(scene: T.Scene) {
  const lamp = new T.Group();
  scene.add(lamp);
  const enamel = (color: number, metalness = 0.25) =>
    new T.MeshStandardMaterial({ color, metalness, roughness: 0.36 });
  const graphite = enamel(0x353e42);
  const brass = enamel(0xe99e46, 0.6);
  const rim = enamel(0xe7dfc7, 0.4);
  const paint = enamel(0xf96d25);
  const glass = enamel(0xffefd0, 0);
  glass.emissive.set(0xffd47c);
  function part(g: T.BufferGeometry, m: T.Material, x: number, y: number, z: number) {
    const mesh = new T.Mesh(g, m);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    lamp.add(mesh);
    return mesh;
  }
  const disc = (m: T.Material, x: number, y: number, z: number, r: number, h: number, top = r) =>
    part(new T.CylinderGeometry(top, r, h, 36), m, x, y, z);
  const base = new T.Vector3(4.74, -0.32, 0.78);
  const elbow = new T.Vector3(5.11, 2.69, 0.45);
  const lower = new T.Vector3(base.x, 0.22, base.z);
  const neck = new T.Vector3(4.37, 5.64, 0.7);
  for (const [m, y, r, h, top] of [
    [graphite, -0.235, 0.79, 0.17, 0.79],
    [paint, -0.08, 0.78, 0.18, 0.69],
    [rim, 0.035, 0.65, 0.07, 0.64],
    [graphite, 0.12, 0.27, 0.17, 0.23],
  ] as const)
    disc(m, base.x, y, base.z, r, h, top);
  const bar = (a: T.Vector3, b: T.Vector3, offset: number, m: T.Material, r: number) => {
    const d = b.clone().sub(a);
    const center = a.clone().lerp(b, 0.5);
    const rod = disc(m, center.x + offset, center.y, center.z, r, d.length());
    rod.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
  };
  for (const [a, b] of [
    [lower, elbow],
    [elbow, neck],
  ]) {
    bar(a, b, -0.105, rim, 0.061);
    bar(a, b, 0.105, graphite, 0.083);
  }
  for (const j of [lower, elbow, neck]) {
    disc(graphite, j.x, j.y, j.z, 0.23, 0.26).rotation.x = Math.PI / 2;
    disc(brass, j.x, j.y, j.z + 0.14, 0.149, 0.07).rotation.x = Math.PI / 2;
    disc(graphite, j.x, j.y, j.z + 0.19, 0.075, 0.05).rotation.x = Math.PI / 2;
  }
  const cable = new T.CatmullRomCurve3([
    lower,
    new T.Vector3(5.38, 2.4, 0.38),
    new T.Vector3(5.25, 3.45, 0.46),
    new T.Vector3(4.92, 5.25, 0.58),
    neck,
  ]);
  part(new T.TubeGeometry(cable, 30, 0.032, 7, false), graphite, 0, 0, 0);
  const head = new T.Group();
  head.position.copy(neck);
  lamp.add(head);
  const fit = (mesh: T.Mesh) => {
    head.add(mesh);
    mesh.castShadow = false;
    mesh.receiveShadow = false;
  };
  fit(disc(graphite, 0, -0.22, 0, 0.27, 0.38));
  fit(disc(brass, 0, -0.39, 0, 0.32, 0.09));
  const shell = [
    [0.92, -1.08],
    [0.95, -1.04],
    [0.94, -0.97],
    [0.84, -0.95],
    [0.58, -0.53],
    [0.42, -0.42],
    [0.27, -0.4],
  ].map(([r, h]) => new T.Vector2(r, h));
  fit(part(new T.LatheGeometry(shell, 48), paint, 0, 0, 0));
  fit(disc(graphite, 0, -1.08, 0, 0.92, 0.08));
  fit(disc(glass, 0, -1.128, 0, 0.84, 0.046));
  fit(part(new T.SphereGeometry(0.345, 32, 16), glass, 0, -1.12, 0));
  for (let i = -2; i <= 2; i++) {
    const a = i * 0.35;
    const vent = part(
      new T.BoxGeometry(0.045, 0.2, 0.05),
      graphite,
      0.62 * Math.sin(a),
      -0.61,
      0.62 * Math.cos(a),
    );
    vent.rotation.set(-0.56, a, 0, "YXZ");
    fit(vent);
  }
  const light = new T.SpotLight(0xffce89, 0, 17, 0.94, 0.51, 1.65);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.camera.near = 0.24;
  light.shadow.normalBias = 0.017;
  light.shadow.bias = -0.0004;
  light.shadow.radius = 3;
  light.target.position.set(-0.55, 0.15, 0.96);
  scene.add(light, light.target);
  // Transparent spill on the same plane as the feet, underneath the shadow receiver.
  const patch = document.createElement("canvas");
  patch.width = patch.height = 256;
  const ctx = patch.getContext("2d")!;
  const halo = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  halo.addColorStop(0, "white");
  halo.addColorStop(0.56, "#ffffffac");
  halo.addColorStop(1, "#ffffff00");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, 256, 256);
  const map = new T.CanvasTexture(patch);
  const spill = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, color: 0xffcf83 });
  const pool = new T.Mesh(new T.PlaneGeometry(11, 7.3), spill);
  pool.position.set(0.77, -0.326, 0.05);
  pool.rotation.x = -Math.PI / 2;
  pool.renderOrder = -2;
  scene.add(pool);
  const contact = new T.Mesh(
    new T.PlaneGeometry(2.15, 2.15),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, color: 0x11110e, opacity: 0.75 }),
  );
  contact.rotation.x = -Math.PI / 2;
  contact.position.copy(base);
  contact.renderOrder = -1;
  scene.add(contact);
  const bloom = new T.Sprite(
    new T.SpriteMaterial({
      map,
      color: 0xffc75c,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  bloom.scale.setScalar(2.48);
  scene.add(bloom);
  const bulb = new T.Vector3();
  const windowLight = new T.Vector3(-4, 10, 6);
  const warm = new T.Color(0xffce89);
  const soft = new T.Color(0xfff7df);
  function illuminate(power: number) {
    head.rotation.set(-0.32, 0, -0.76 + 0.12 * (1 - power), "ZXY");
    bulb.set(0, -1.39, 0).applyQuaternion(head.quaternion).add(neck);
    light.position.lerpVectors(windowLight, bulb, power);
    light.color.lerpColors(soft, warm, power);
    bloom.position.copy(bulb);
    bloom.material.opacity = power * 0.66;
    glass.emissiveIntensity = power * 2.2;
    light.intensity = 100 - power * 40;
    spill.opacity = power * 0.56;
  }
  return { lamp, base, bulb, illuminate };
}

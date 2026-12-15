import * as THREE from "three";
import { identityModel } from "./identityModel";

export interface IdentityScene {
  point(x:number,y:number):void;
  turn(dx:number,dy:number):void;
  nudge(key:string):void;
  impulse(count:number):void;
  setFoil(value:boolean):void;
  setPaused(value:boolean):void;
  setReduced(value:boolean):void;
  dispose():void;
}

export function createIdentityScene(host:HTMLElement, initialReduced:boolean):IdentityScene {
  // The render loop stops at rest; retain the small capped buffer for repaint/capture.
  const renderer = new THREE.WebGLRenderer({ alpha:true,antialias:true,powerPreference:"low-power",preserveDrawingBuffer:true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000,0);
  renderer.domElement.setAttribute("aria-hidden","true");
  host.append(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-280,280,280,-280,1,1400); camera.position.set(0,0,800);
  const uniforms = { uFoil:{value:0}, uAngle:{value:0} };
  const material = new THREE.ShaderMaterial({
    uniforms, vertexColors:true, side:THREE.DoubleSide,
    vertexShader:`
      varying vec3 vColor, vNormal, vPosition;
      void main() {
        vec4 view = modelViewMatrix * vec4(position,1.0);
        vColor = color;
        vNormal = normalMatrix * normal;
        vPosition = view.xyz / 210.0;
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader:`
      uniform float uFoil, uAngle;
      varying vec3 vColor, vNormal, vPosition;
      void main() {
        vec3 n = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
        vec3 light = normalize(vec3(-0.55,0.85,1.1));
        float diffuse = .53 + .62 * max(dot(n,light),0.);
        float gloss = pow(max(dot(n,normalize(light+vec3(0.,0.,1.))),0.),28.);
        float edge = pow(1.0-abs(n.z),3.);
        vec3 coat = vColor * diffuse + .09 * gloss + edge * vec3(.025,.065,.08);
        if (uFoil > 0.) {
          float phase = dot(vPosition.xy,vec2(6.,9.)) + dot(n,vec3(2.,3.,6.)) + uAngle;
          vec3 spectrum = .5 + .5*cos(phase + vec3(0.,2.094,4.188));
          float ribbon = pow(.5 + .5*sin(phase*.62),8.);
          float fleck = pow(max(sin(vPosition.x*94.)*sin(vPosition.y*107.),0.),16.);
          float lacquer = smoothstep(.02,.16,max(vColor.r,vColor.g)) * (1.-smoothstep(.4,.8,vColor.b));
          vec3 foil = coat * (.45 + spectrum) + (.15 + .46*ribbon + edge*.4)*spectrum;
          coat = mix(coat,foil,lacquer) + lacquer*(.44*gloss + fleck*.24);
        }
        gl_FragColor = vec4(coat,1.);
        #include <colorspace_fragment>
      }`
  });
  const geometry = identityModel();
  const mesh = new THREE.Mesh(geometry,material);
  mesh.rotation.order = "YXZ";
  scene.add(mesh);
  let reduced = initialReduced, paused = false, visible = true, disposed = false;
  let frame = 0, deadline = 0, lastTime = 0, serial = 0;
  let surfaceWidth = 0, surfaceHeight = 0;
  let targetX = -.06, targetY = .32, kick = 0;
  const pitch = (angle:number) => THREE.MathUtils.clamp(angle,-1.15,1.15);
  mesh.rotation.set(targetX,targetY,0);
  const inViewport = () => {
    const rect=host.getBoundingClientRect();
    visible=rect.width>0 && rect.height>0 && rect.bottom>0 && rect.top<innerHeight && rect.right>0 && rect.left<innerWidth;
    host.dataset.visible=String(visible);
    return visible;
  };
  const draw = () => {
    uniforms.uAngle.value = mesh.rotation.y * 2 + mesh.rotation.x;
    renderer.render(scene,camera);
    host.dataset.frame = String(++serial);
    host.dataset.drawCalls = String(renderer.info.render.calls);
    host.dataset.rotationX = String(mesh.rotation.x);
    host.dataset.rotationY = String(mesh.rotation.y);
  };
  const tick = (time:number) => {
    frame = 0;
    if (disposed || !visible || document.hidden || paused) return;
    // A queued RAF timestamp can precede a fresh performance.now() after repaint.
    const elapsed = Math.max(0,Math.min(time-lastTime,50));
    const amount = 1-Math.exp(-elapsed/62); lastTime = time;
    kick *= Math.exp(-elapsed/115);
    mesh.rotation.x += (targetX-mesh.rotation.x)*amount;
    mesh.rotation.y += (targetY+kick-mesh.rotation.y)*amount;
    const moving = time < deadline && (Math.abs(kick) + Math.abs(targetX-mesh.rotation.x) + Math.abs(targetY-mesh.rotation.y) > .002);
    if (!moving) { mesh.rotation.set(targetX,targetY,0); kick = 0; }
    draw();
    if (moving) frame = requestAnimationFrame(tick);
  };
  const requestDraw = (duration=650) => {
    if (disposed || !visible || document.hidden) return;
    if (reduced || paused) { mesh.rotation.set(targetX,targetY,0); kick = 0; draw(); return; }
    const now = performance.now(); deadline = now + duration;
    if (!frame) { lastTime = now; frame = requestAnimationFrame(tick); }
  };
  const resize = () => {
    const {width,height} = host.getBoundingClientRect();
    if (!width || !height || disposed || (width === surfaceWidth && height === surfaceHeight)) return;
    surfaceWidth = width; surfaceHeight = height;
    renderer.setSize(width,height,false);
    const half = 274 * Math.max(1,height/width);
    camera.left = -half*width/height; camera.right = -camera.left; camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();
    // Resizing clears the backing buffer; always restore its static frame once.
    if (!document.hidden) draw();
  };
  const onVisibility = () => { if (document.hidden) { cancelAnimationFrame(frame);frame=0; } else requestDraw(0); };
  document.addEventListener("visibilitychange",onVisibility);
  const resizeObserver = new ResizeObserver(resize);resizeObserver.observe(host);
  const intersection = new IntersectionObserver(() => {
    const wasVisible = visible;
    if (!inViewport()) { cancelAnimationFrame(frame);frame=0; }
    else if (!wasVisible) requestDraw(0);
  });
  intersection.observe(host);
  const onContextLost = (event:Event) => {
    event.preventDefault(); cancelAnimationFrame(frame);frame=0;
    host.closest<HTMLElement>("[data-interactive-identity]")!.dataset.renderer = "fallback";
    host.dispatchEvent(new Event("identity:fallback",{ bubbles:true }));
  };
  renderer.domElement.addEventListener("webglcontextlost",onContextLost);
  resize();requestDraw(750);
  return {
    point(x,y) {
      if (paused || reduced || !visible) return;
      targetX = y*.6;
      // Resume pointer tracking by the shortest arc after a manual turn.
      targetY = x*1.06 + Math.round((mesh.rotation.y-x*1.06)/(2*Math.PI))*2*Math.PI;
      requestDraw();
    },
    turn(dx,dy) {
      if (paused) return;
      targetX = pitch(targetX + dy);
      targetY += dx;
      kick = 0;
      requestDraw();
    },
    nudge(key) {
      this.turn(key === "ArrowLeft" ? -.36 : key === "ArrowRight" ? .36 : 0,
        key === "ArrowUp" ? -.22 : key === "ArrowDown" ? .22 : 0);
    },
    impulse(count) {
      if (paused || reduced) return;
      kick = count % 2 ? 1.15 : -1.15;
      requestDraw(950);
    },
    setFoil(value) { const next=value?1:0;if(uniforms.uFoil.value===next)return;uniforms.uFoil.value=next;requestDraw(900); },
    setPaused(value) { paused=value;cancelAnimationFrame(frame);frame=0;if(!paused)requestDraw(0); },
    setReduced(value) { reduced=value;cancelAnimationFrame(frame);frame=0;requestDraw(0); },
    dispose() { if(disposed)return;disposed=true;cancelAnimationFrame(frame);resizeObserver.disconnect();intersection.disconnect();document.removeEventListener("visibilitychange",onVisibility);renderer.domElement.removeEventListener("webglcontextlost",onContextLost);geometry.dispose();material.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove(); }
  };
}

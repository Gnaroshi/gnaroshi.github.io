import * as THREE from "three";
import { identityHalfExtent, identityModel } from "./identityModel";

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

export function createIdentityScene(host:HTMLElement, initialReduced:boolean, image:HTMLImageElement):IdentityScene {
  // The render loop stops at rest; retain the small capped buffer for repaint/capture.
  const renderer = new THREE.WebGLRenderer({ alpha:true,antialias:true,powerPreference:"low-power",preserveDrawingBuffer:true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000,0);
  renderer.domElement.setAttribute("aria-hidden","true");
  host.append(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-280,280,280,-280,1,1400); camera.position.set(0,0,800);
  const print = new THREE.Texture(image);
  print.colorSpace = THREE.SRGBColorSpace;
  print.needsUpdate = true;
  const uniforms = { uPrint:{value:print}, uFoil:{value:0}, uAngle:{value:0} };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader:`
      attribute vec3 surface;
      varying vec3 vSurface, vNormal, vPosition;
      void main() {
        vec4 view = modelViewMatrix * vec4(position,1.);
        vSurface = surface;
        vNormal = normalMatrix * normal;
        vPosition = view.xyz / 210.;
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader:`
      uniform sampler2D uPrint;
      uniform float uFoil, uAngle;
      varying vec3 vSurface, vNormal, vPosition;
      void main() {
        vec3 n = normalize(vNormal);
        vec3 light = normalize(vec3(-.5,.85,1.));
        float diffuse = .66 + .5 * max(dot(n,light),0.);
        vec3 halfDir = normalize(light + vec3(0.,0.,1.));
        float gloss = pow(max(dot(n,halfDir),0.),52.);
        float edge = pow(1.-abs(n.z),3.);
        vec3 ink = vec3(.002,.009,.012);
        vec3 copper = vec3(.89,.26,.036);
        vec3 color = ink;
        vec4 face = texture2D(uPrint, vSurface.xy);
        float rim = vSurface.z;
        if (rim < .01) {
          color = mix(ink,face.rgb,face.a);
        } else if (rim > .99) {
          // A recessed diamond echoes the forehead mark on the reverse.
          vec2 uv = abs(vSurface.xy-.5);
          float d = length(uv) + .85*(uv.x+uv.y);
          color = mix(vec3(.005,.065,.066),vec3(.018,.24,.21),1.-smoothstep(.16,.73,d));
          if (d<.39) color=ink;
          if ((d>.31 && d<.355) || (d>.07 && d<.21)) color=copper;
          if (d>.52 && d<.54) color=vec3(.014,.11,.105);
        } else {
          color=mix(ink,vec3(.009,.14,.12),smoothstep(.2,.74,rim));
          if ((rim>.08 && rim<.21) || (rim>.61 && rim<.68)) color=copper;
        }
        float pigment = smoothstep(.008,.18,max(color.r,color.g));
        vec3 coat = color*diffuse + gloss*(.015+.14*pigment) + edge*vec3(.041,.079,.084);
        if (uFoil > 0.) {
          float phase = 6.*vPosition.x + 8.*vPosition.y + dot(n,vec3(1.5,2.,3.)) + uAngle;
          vec3 spectrum = .5 + .5*cos(phase + vec3(0.,2.094,4.188));
          float ribbon = pow(.5+.5*cos(phase*.8),10.);
          vec2 grid = vSurface.xy*42.;
          float fleck = pow(max(sin(grid.x*3.14)*sin(grid.y*3.14),0.),16.);
          float foil = .1 + .35*ribbon + .12*edge;
          coat += pigment*(foil*spectrum + .24*fleck + .21*gloss);
          coat += .08*ribbon*spectrum;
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
    const zoom = 274 / identityHalfExtent(mesh.rotation.x);
    if (zoom !== camera.zoom) {
      camera.zoom = zoom;
      camera.updateProjectionMatrix();
    }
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
    dispose() { if(disposed)return;disposed=true;cancelAnimationFrame(frame);resizeObserver.disconnect();intersection.disconnect();document.removeEventListener("visibilitychange",onVisibility);renderer.domElement.removeEventListener("webglcontextlost",onContextLost);geometry.dispose();print.dispose();material.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove(); }
  };
}

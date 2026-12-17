import{C as e,D as t,M as n,P as r,T as i,h as a,i as o,m as s,t as c,u as l,w as u,y as d}from"./three.module.CakZiYCQ.js";function f(e){return 274+Math.max(0,-e-.5)*62}var p=[[256,55],[285,84],[295,98],[296,90],[319,104],[337,85],[345,116],[377,87],[416,61],[464,39],[465,96],[459,146],[471,140],[462,170],[450,190],[464,188],[438,221],[456,254],[437,247],[451,262],[475,273],[458,287],[435,284],[460,305],[428,300],[446,319],[468,352],[433,344],[435,371],[420,405],[406,391],[387,419],[356,441],[333,396],[309,406],[305,387],[287,412],[285,397],[265,414],[256,419]];function m(e,t){let n=Math.abs(e-256),r=(e,r,i,a)=>Math.exp(-(((n-e)/i)**2+((t-r)/a)**2)),i=Math.exp(-((n/169)**2+((t-242)/187)**2)),a=r(175,96,70,103),o=r(98,202,80,30),s=r(0,179,62,68),c=173*i+44*s+25*o+35*r(104,324,59,50)+85*r(0,320,53,46)+60*r(35,375,42,57)-32*r(85,275,52,21)-22*r(0,260,44,20)-43*a+19*r(192,115,18,66)-34,l=-28-119*i-51*a-19*r(112,316,47,78);return[c,Math.min(c-16,l)]}function h(){let e=[],n=[],i=[],a=(t,r,i,a)=>(e.push(t-256,244-r,i),n.push(t/512,1-r/512,a),e.length/3-1),s=[...p,...p.slice(1,-1).reverse().map(([e,t])=>[512-e,t])],c=s.map(([e,t])=>new r(e,t)),u=new Map,d=(e,t)=>Math.min(e,t)*65536+Math.max(e,t);function f(e,t){let n=d(e,t),r=u.get(n);if(r!==void 0)return r;let i=c.push(c[e].clone().lerp(c[t],.5))-1;return u.set(n,i),i}function h(e,t,n){let r=c[e].distanceToSquared(c[t]),a=c[t].distanceToSquared(c[n]),o=c[n].distanceToSquared(c[e]);if(Math.max(r,a,o)<=100){i.push(2*e,2*n,2*t,2*e+1,2*t+1,2*n+1);return}a>r&&a>=o?[e,t,n]=[t,n,e]:o>r&&([e,t,n]=[n,e,t]);let s=f(e,t);h(e,s,n),h(s,t,n)}for(let[e,n,r]of t.triangulateShape(c,[]))h(e,n,r);for(let{x:e,y:t}of c){let[n,r]=m(e,t);a(e,t,n,0),a(e,t,r,1)}let g=[];function _(e,t){let n=u.get(d(e,t));n===void 0?g.push(e):(_(e,n),_(n,t))}s.forEach((e,t)=>_(t,(t+1)%s.length));let v=g.map((e,t)=>{let{x:n,y:r}=c[e],[i,o]=m(n,r),s=c[g[(t+1)%g.length]].clone().sub(c[g[(t+g.length-1)%g.length]]).normalize(),l=(e,t,i)=>a(n+s.y*e,r-s.x*e,t,i);return[e*2,l(2,i-4,.22),l(2,o+4,.78),e*2+1]});v.forEach((e,t)=>{let n=v[(t+1)%v.length];for(let t=0;t<3;t++)i.push(e[t],n[t],e[t+1],n[t],n[t+1],e[t+1])});let y=new o;return y.setAttribute(`position`,new l(e,3)),y.setAttribute(`surface`,new l(n,3)),y.setIndex(i),y.computeVertexNormals(),y}function g(t,r,o){let l=new c({alpha:!0,antialias:!0,powerPreference:`low-power`,preserveDrawingBuffer:!0});l.setPixelRatio(Math.min(window.devicePixelRatio,1.5)),l.outputColorSpace=e,l.setClearColor(0,0),l.domElement.setAttribute(`aria-hidden`,`true`),t.append(l.domElement);let p=new u,m=new d(-280,280,280,-280,1,1400);m.position.set(0,0,800);let g=new n(o);g.colorSpace=e,g.needsUpdate=!0;let _={uPrint:{value:g},uFoil:{value:0},uAngle:{value:0}},v=new i({uniforms:_,vertexShader:`
      attribute vec3 surface;
      varying vec3 vSurface, vNormal, vPosition;
      void main() {
        vec4 view = modelViewMatrix * vec4(position,1.);
        vSurface = surface;
        vNormal = normalMatrix * normal;
        vPosition = view.xyz / 210.;
        gl_Position = projectionMatrix * view;
      }`,fragmentShader:`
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
      }`}),y=h(),b=new a(y,v);b.rotation.order=`YXZ`,p.add(b);let x=r,S=!1,C=!0,w=!1,T=0,E=0,D=0,O=0,k=0,A=0,j=-.06,M=.32,N=0,P=e=>s.clamp(e,-1.15,1.15);b.rotation.set(j,M,0);let F=()=>{let e=t.getBoundingClientRect();return C=e.width>0&&e.height>0&&e.bottom>0&&e.top<innerHeight&&e.right>0&&e.left<innerWidth,t.dataset.visible=String(C),C},I=()=>{let e=274/f(b.rotation.x);e!==m.zoom&&(m.zoom=e,m.updateProjectionMatrix()),_.uAngle.value=b.rotation.y*2+b.rotation.x,l.render(p,m),t.dataset.frame=String(++O),t.dataset.drawCalls=String(l.info.render.calls),t.dataset.rotationX=String(b.rotation.x),t.dataset.rotationY=String(b.rotation.y)},L=e=>{if(T=0,w||!C||document.hidden||S)return;let t=Math.max(0,Math.min(e-D,50)),n=1-Math.exp(-t/62);D=e,N*=Math.exp(-t/115),b.rotation.x+=(j-b.rotation.x)*n,b.rotation.y+=(M+N-b.rotation.y)*n;let r=e<E&&Math.abs(N)+Math.abs(j-b.rotation.x)+Math.abs(M-b.rotation.y)>.002;r||(b.rotation.set(j,M,0),N=0),I(),r&&(T=requestAnimationFrame(L))},R=(e=650)=>{if(w||!C||document.hidden)return;if(x||S){b.rotation.set(j,M,0),N=0,I();return}let t=performance.now();E=t+e,T||=(D=t,requestAnimationFrame(L))},z=()=>{let{width:e,height:n}=t.getBoundingClientRect();if(!e||!n||w||e===k&&n===A)return;k=e,A=n,l.setSize(e,n,!1);let r=274*Math.max(1,n/e);m.left=-r*e/n,m.right=-m.left,m.top=r,m.bottom=-r,m.updateProjectionMatrix(),document.hidden||I()},B=()=>{document.hidden?(cancelAnimationFrame(T),T=0):R(0)};document.addEventListener(`visibilitychange`,B);let V=new ResizeObserver(z);V.observe(t);let H=new IntersectionObserver(()=>{let e=C;F()?e||R(0):(cancelAnimationFrame(T),T=0)});H.observe(t);let U=e=>{e.preventDefault(),cancelAnimationFrame(T),T=0,t.closest(`[data-interactive-identity]`).dataset.renderer=`fallback`,t.dispatchEvent(new Event(`identity:fallback`,{bubbles:!0}))};return l.domElement.addEventListener(`webglcontextlost`,U),z(),R(750),{point(e,t){S||x||!C||(j=t*.6,M=e*1.06+Math.round((b.rotation.y-e*1.06)/(2*Math.PI))*2*Math.PI,R())},turn(e,t){S||(j=P(j+t),M+=e,N=0,R())},nudge(e){this.turn(e===`ArrowLeft`?-.36:e===`ArrowRight`?.36:0,e===`ArrowUp`?-.22:e===`ArrowDown`?.22:0)},impulse(e){S||x||(N=e%2?1.15:-1.15,R(950))},setFoil(e){let t=+!!e;_.uFoil.value!==t&&(_.uFoil.value=t,R(900))},setPaused(e){S=e,cancelAnimationFrame(T),T=0,S||R(0)},setReduced(e){x=e,cancelAnimationFrame(T),T=0,R(0)},dispose(){w||(w=!0,cancelAnimationFrame(T),V.disconnect(),H.disconnect(),document.removeEventListener(`visibilitychange`,B),l.domElement.removeEventListener(`webglcontextlost`,U),y.dispose(),g.dispose(),v.dispose(),l.dispose(),l.forceContextLoss(),l.domElement.remove())}}}export{g as createIdentityScene};
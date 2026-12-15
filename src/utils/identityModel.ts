import { BufferGeometry, Float32BufferAttribute, ShapeUtils, Vector2 } from "three";

// The tips project further out when pitching the back of the ears forward.
export function identityHalfExtent(pitch: number) {
  return 274 + Math.max(0, -pitch - .5) * 62;
}

type Point = readonly [number, number];

// In print coordinates. Trace the outside, not the transparent ink between
// features: the eyes, mouth and enamel inlays all sit on one continuous shell.
const outline: Point[] = [
  [256,55],[285,84],[295,98],[296,90],[319,104],[337,85],[345,116],
  [377,87],[416,61],[464,39],[465,96],[459,146],[471,140],[462,170],
  [450,190],[464,188],[438,221],[456,254],[437,247],[451,262],[475,273],
  [458,287],[435,284],[460,305],[428,300],[446,319],[468,352],[433,344],
  [435,371],[420,405],[406,391],[387,419],[356,441],[333,396],[309,406],
  [305,387],[287,412],[285,397],[265,414],[256,419]
];

// Soft overlapping volumes for the ear bowls, brow, cheeks, muzzle and fangs.
// Keep the surface single-valued from the front to preserve the printed face.
function sculpt(x:number, y:number) {
  const u = Math.abs(x - 256);
  const bump = (cx:number, cy:number, rx:number, ry:number) =>
    Math.exp(-(((u-cx)/rx)**2 + ((y-cy)/ry)**2));
  const dome = Math.exp(-((u/169)**2 + ((y-242)/187)**2));
  const ear = bump(175,96,70,103);
  const brow = bump(98,202,80,30);
  const gem = bump(0,179,62,68);
  const face = 173*dome + 44*gem + 25*brow + 35*bump(104,324,59,50)
    + 85*bump(0,320,53,46) + 60*bump(35,375,42,57)
    - 32*bump(85,275,52,21) - 22*bump(0,260,44,20)
    - 43*ear + 19*bump(192,115,18,66) - 34;
  const back = -28 - 119*dome - 51*ear - 19*bump(112,316,47,78);
  return [face,Math.min(face-16,back)];
}

export function identityModel() {
  const positions:number[] = [], coordinates:number[] = [], facets:number[] = [];
  const vertex = (x:number,y:number,z:number,region:number) => {
    positions.push(x-256,244-y,z);
    coordinates.push(x/512,1-y/512,region);
    return positions.length/3-1;
  };

  // Split shared edges by the same rule from either incident triangle. This
  // keeps the sharp ear tips without holes or a staircase around the outline.
  const polygon = [...outline,...outline.slice(1,-1).reverse().map(([x,y]):Point => [512-x,y])];
  const points = polygon.map(([x,y])=>new Vector2(x,y));
  const midpoints = new Map<number,number>();
  const pair = (a:number,b:number) => Math.min(a,b)*65536+Math.max(a,b);
  function midpoint(a:number,b:number) {
    const key = pair(a,b);
    const found = midpoints.get(key);
    if (found !== undefined) return found;
    const id = points.push(points[a].clone().lerp(points[b],.5))-1;
    midpoints.set(key,id);
    return id;
  }
  function triangulate(a:number,b:number,c:number) {
    const ab=points[a].distanceToSquared(points[b]);
    const bc=points[b].distanceToSquared(points[c]);
    const ca=points[c].distanceToSquared(points[a]);
    if (Math.max(ab,bc,ca)<=100) {
      facets.push(2*a,2*c,2*b, 2*a+1,2*b+1,2*c+1);
      return;
    }
    if (bc>ab && bc>=ca) [a,b,c]=[b,c,a];
    else if (ca>ab) [a,b,c]=[c,a,b];
    const m=midpoint(a,b);
    triangulate(a,m,c);
    triangulate(m,b,c);
  }
  for (const [a,b,c] of ShapeUtils.triangulateShape(points,[])) triangulate(a,b,c);
  for (const {x,y} of points) {
    const [front,back]=sculpt(x,y);
    vertex(x,y,front,0);
    vertex(x,y,back,1);
  }
  const edge:number[]=[];
  function trace(a:number,b:number) {
    const mid=midpoints.get(pair(a,b));
    if (mid === undefined) edge.push(a);
    else { trace(a,mid); trace(mid,b); }
  }
  polygon.forEach((_,i)=>trace(i,(i+1)%polygon.length));
  const rims=edge.map((id,i)=>{
    const {x,y}=points[id];
    const [front,back]=sculpt(x,y);
    const delta=points[edge[(i+1)%edge.length]].clone()
      .sub(points[edge[(i+edge.length-1)%edge.length]]).normalize();
    const rim=(r:number,z:number,region:number)=>vertex(x+delta.y*r,y-delta.x*r,z,region);
    return [id*2,rim(2,front-4,.22),rim(2,back+4,.78),id*2+1];
  });
  rims.forEach((a,i)=>{
    const b=rims[(i+1)%rims.length];
    for(let k=0;k<3;k++) facets.push(a[k],b[k],a[k+1],b[k],b[k+1],a[k+1]);
  });
  const geometry=new BufferGeometry();
  geometry.setAttribute("position",new Float32BufferAttribute(positions,3));
  geometry.setAttribute("surface",new Float32BufferAttribute(coordinates,3));
  geometry.setIndex(facets);
  geometry.computeVertexNormals();
  return geometry;
}

import { BufferGeometry, Color, Float32BufferAttribute } from "three";

type Point = [number, number, number];

// Front landmarks use the approved 512px mark's coordinates. Z is measured
// from the skull centre towards the viewer; paired plates share one pattern.
export function identityModel() {
  const vertices: number[] = [];
  const colors: number[] = [];
  const pigment = new Color();
  const ink = 0x100f17, copper = 0xf47720, bronze = 0xb84511;
  const teal = 0x338b8c, petrol = 0x15555d, enamel = 0x12fff6;
  let side = 1;

  function triangle(a: Point, b: Point, c: Point, color: number) {
    pigment.setHex(color);
    for (const [x, y, z] of [a, b, c]) {
      vertices.push(side * (x - 256), 240 - y, z);
      colors.push(pigment.r, pigment.g, pigment.b);
    }
  }

  function mix(a: Point, b: Point, t: number): Point {
    return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]), a[2] + t * (b[2] - a[2])];
  }

  // Each solid has a raised ridge, a short enamel bevel and a closed back.
  // Keep outline thickness independent of the distance from the ridge.
  function plate(rim: Point[], ridge: Point, color: number, back: Point, edge = 4, lip = ink) {
    const bevel = rim.map(p => {
      const q = mix(p, ridge, Math.min(.3, edge / Math.hypot(p[0] - ridge[0], p[1] - ridge[1])));
      q[2] += edge * .65;
      return q;
    });
    rim.forEach((p, i) => {
      const j = (i + 1) % rim.length;
      triangle(p, rim[j], back, lip);
      triangle(p, rim[j], bevel[i], lip);
      triangle(bevel[i], rim[j], bevel[j], lip);
      triangle(bevel[i], bevel[j], ridge, color);
    });
  }

  // Horizontal contours taper under the jaw. The rear cranium is rounder
  // than the forehead so the ear roots and neck read clearly in profile.
  const rings: Point[][] = [
    [84, 32, 50], [113, 93, 100], [177, 139, 130], [248, 158, 142],
    [308, 147, 123], [361, 107, 92], [392, 61, 68], [404, 20, 35]
  ].map(([y, width, depth]) => Array.from({ length: 16 }, (_, i): Point => {
    const t = Math.PI * i / 8;
    return [256 + width * Math.sin(t), y, depth * Math.cos(t) - 20];
  }));
  for (const [r, ring] of rings.entries()) {
    ring.forEach((a, i) => {
      const j = (i + 1) % ring.length;
      if (!r) triangle(a, ring[j], [256, 75, -20], bronze);
      if (r === rings.length - 1) triangle(a, ring[j], [256, 410, -20], ink);
      else {
        const next = rings[r + 1];
        const color = r < 2 ? bronze : r > 5 ? ink : petrol;
        triangle(a, ring[j], next[i], color);
        triangle(next[i], ring[j], next[j], color);
      }
    });
  }

  for (side of [1, -1]) {
    // Outer ears, folded rims and recessed teal lining.
    plate([[326,142,12],[368,91,-12],[420,57,-38],[466,36,-59],[464,103,-43],
      [452,150,-26],[474,139,-32],[445,200,-12],[405,232,15],[357,205,47]],
      [418,142,17], copper, [404,144,-104], 6);
    plate([[352,151,32],[397,103,7],[450,59,-32],[443,116,-7],[428,152,10],
      [441,146,8],[422,181,25],[374,201,47]], [405,153,30], petrol, [405,143,-41], 6);
    plate([[353,125,-63],[420,57,-38],[466,36,-59],[433,162,-60],[377,207,-68]],
      [407,133,-112], copper, [411,153,-32]);
    // Overlapping temple and mane locks sweep down and back.
    plate([[364,189,14],[460,186,-13],[432,217,8],[478,275,-19],[423,296,24],[364,244,46]],
      [410,233,47], bronze, [398,221,-66]);
    plate([[376,245,10],[434,278,-21],[472,357,-39],[431,345,-26],[417,400,-58],
      [387,364,-22],[355,443,-69],[339,363,14],[368,303,57]],
      [408,319,36], copper, [371,304,-109]);
    for (const [x, y, z, tx, ty, tz] of [
      [378,216,100,463,304,2], [367,238,91,435,345,9], [350,260,110,413,380,17],
      [326,279,118,372,410,29], [306,297,129,310,406,77]
    ]) {
      plate([[x-38,y+6,z],[x,y-18,z-8],[x+38,y+19,z-34],[tx,ty,tz],
        [x+4,y+67,z-4],[x-39,y+45,z+4]], [x+7,y+27,z+26], teal, [x,y+36,z-80]);
    }
    // Rear hackles tuck into the skull rather than ending in a flat cap.
    for (const [x,y,z] of [[371,179,-111],[396,240,-83],[393,302,-68],[348,354,-83],[297,374,-100]]) {
      plate([[x-55,y-42,z],[x+12,y-32,z+16],[x+39,y+48,z+36],[x-15,y+25,z-25]],
        [x,y,z-42], teal, [x-18,y,z+46], 3, petrol);
    }
    plate([[256,77,-33],[323,97,-71],[370,161,-76],[354,207,-123],[297,267,-148],[256,295,-158]],
      [296,160,-171], copper, [271,171,-86], 4, bronze);
    // Cheek and brow are separate from the eye wells.
    plate([[303,256,150],[383,200,94],[380,268,110],[361,298,131],[327,312,148],[304,299,159]],
      [343,266,153], ink, [342,251,72]);
    plate([[317,287,163],[342,266,159],[373,245,130],[363,282,150],[342,300,162]],
      [344,284,170], enamel, [343,272,136], 3);
    plate([[268,246,167],[324,224,150],[308,273,164],[288,290,173],[268,277,170]],
      [292,265,178], ink, [293,262,122]);
    plate([[281,270,180],[312,251,168],[302,274,179],[287,282,182]],
      [294,270,186], enamel, [293,266,150], 2);
    plate([[276,234,163],[331,166,101],[381,183,77],[420,211,61],[452,258,43],
      [390,229,94],[351,251,153],[308,295,168],[299,286,169],[317,244,167],[274,270,179]],
      [351,207,162], copper, [356,211,38], 5);
    plate([[311,122,83],[339,84,12],[354,130,66],[355,175,111],[322,216,148],[291,187,148]],
      [330,152,136], copper, [342,166,19]);
    plate([[256,52,37],[289,79,65],[294,94,77],[333,124,85],[332,179,137],
      [292,218,158],[256,238,166]], [269,137,159], copper, [277,136,4], 4, bronze);
  }
  side = 1;
  plate([[256,104,-142],[308,169,-175],[256,236,-177],[204,169,-175]],
    [256,170,-196], bronze, [256,171,-105]);
  plate([[256,132,-177],[286,169,-189],[256,207,-190],[226,169,-189]],
    [256,170,-207], copper, [256,171,-150]);
  // Nested forehead jewel.
  for (const [w,h,z,color] of [[63,73,169,copper],[40,46,189,ink],[29,33,199,copper],[12,14,209,ink]]) {
    plate([[256,181-h,z],[256+w*.68,181-h*.56,z+4],[256+w,181,z],[256+w*.68,181+h*.54,z+4],
      [256,181+h,z],[256-w*.68,181+h*.54,z+4],[256-w,181,z],[256-w*.68,181-h*.56,z+4]],
      [256,181,z+19], color, [256,181,z-68], 4);
  }
  plate([[256,282,152],[319,323,128],[315,374,116],[290,408,117],[256,425,125],
    [222,408,117],[197,374,116],[193,323,128]], [256,357,176], ink, [256,356,44]);
  for (side of [1,-1]) {
    plate([[256,266,176],[286,279,166],[313,314,155],[304,340,171],[256,359,199]],
      [282,316,212], copper, [273,327,110], 4, bronze);
    for (const [x,y,z,tip] of [[271,350,186,258],[299,336,165,284]]) {
      plate([[x-16,y+6,z],[x,y-10,z+4],[x+13,y+5,z],[x+14,y+30,z-5],[tip,419-(y<350?9:0),z-10],
        [x-13,y+29,z+3]], [x,y+24,z+16], 0xfff2d1, [x,y+23,z-42], 3);
    }
  }
  side = 1;
  plate([[229,308,207],[242,298,205],[270,298,205],[283,308,207],[275,323,213],
    [256,339,214],[237,323,213]], [256,310,230], 0xffae49, [256,310,165], 5);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

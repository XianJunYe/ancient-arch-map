import * as THREE from 'three';
import type { ArchMaterialPalette } from './archMaterials';

export type ArchLayerKey = 'podium' | 'columns' | 'dougong' | 'ceiling' | 'truss' | 'roof';

export interface BuiltArchModel {
  root: THREE.Group;
  layers: Record<ArchLayerKey, THREE.Group>;
  baseOffsets: Record<ArchLayerKey, number>;
  explodeDistances: Record<ArchLayerKey, number>;
  partCount: number;
  dispose: () => void;
}

// ============================================================================
// Survey-based dimensions for Foguang Temple East Hall (唐大中十一年 · 857年)
// Scale: 1 scene unit = 1 meter
// Plan: 面阔七间 (34.0m) × 进深四间 (17.66m), 金厢斗底槽
// ============================================================================
const X_COLS = [-17.0, -12.3, -7.35, -2.5, 2.5, 7.35, 12.3, 17.0]; // 8 axes (7 bays)
const Z_COLS = [-8.83, -4.415, 0, 4.415, 8.83]; // 5 axes (4 bays)

const PODIUM_H = 1.15;
const COL_H_BASE = 4.95; // center eave column height (actual ~5.0m)
const EAVE_TOP_BASE = PODIUM_H + COL_H_BASE; // ~6.10m
const DOUGONG_H = 1.95; // monumental 7-puzuo Tang bracket zone (~2m tall, nearly 1/2 column height!)
const EAVE_ROOF_Y = 7.98; // roof eave tip height (so at 撩檐枋 z=10.85, roof soffit rests flush atop rafters & 撩檐枋!)
const RIDGE_Y = 14.35; // gentle Tang roof pitch (~1:4.77 rise)

const ROOF_HALF_X = 20.95; // ~3.95m deep Tang eaves overhang!
const ROOF_HALF_Z = 12.78;
const RIDGE_HALF_X = 8.45; // main ridge half-length

// Authentic Tang corner column rise (生起)
function shengQi(x: number, z: number): number {
  const ax = Math.abs(x);
  const az = Math.abs(z);
  const isOuter = ax > 16.5 || az > 8.5;
  if (!isOuter) return 0;
  let lift = 0;
  if (ax > 16.5) lift += 0.28;
  else if (ax > 11.5) lift += 0.14;
  else if (ax > 6.5) lift += 0.05;
  if (az > 8.5 && ax > 16.5) lift += 0.04;
  return lift;
}

// Continuous parametric Tang Wudian (hip) roof surface height (x, z) -> y
// Features authentic gentle Tang 举折 concave sweep + dignified 翼角起翘 matched to 生起!
export function wudianRoofY(x: number, z: number): number {
  const ax = Math.abs(x);
  const az = Math.abs(z);

  // Distance parameter s ∈ [0, 1]: 0 at outer eave edge, 1 at main ridge
  const rx = Math.max(0, ax - RIDGE_HALF_X);
  const spanX = ROOF_HALF_X - RIDGE_HALF_X; // 12.50m
  const spanZ = ROOF_HALF_Z; // 12.78m

  const d = Math.max(rx / spanX, az / spanZ); // 0 at ridge, 1 at eave
  const s = Math.max(0, Math.min(1, 1 - d));

  // Tang concave catenary curve (举折: gentle near eaves, steeper toward ridge)
  const rise = RIDGE_Y - EAVE_ROOF_Y;
  let y = EAVE_ROOF_Y + rise * (0.52 * s + 0.48 * Math.pow(s, 2.25));

  // Authentic gentle Tang 生起 & 翼角起翘 (matched tightly to corner dougong & curved 撩檐枋!)
  const edgeFactor = Math.pow(Math.max(0, Math.min(1, d)), 3.0);
  const cornerBlendX = Math.pow(Math.min(1, rx / spanX), 2.4);
  const cornerBlendZ = Math.pow(Math.min(1, az / spanZ), 2.4);
  const cornerLift = 0.36 * cornerBlendX * cornerBlendZ;
  const eaveSmile = 0.24 * Math.pow(ax / ROOF_HALF_X, 2.2) * edgeFactor;

  y += cornerLift + eaveSmile;
  return y;
}

// Build instanced mesh helper for hundreds/thousands of crisp timber parts
class InstanceCollector {
  private entries: Array<{
    pos: [number, number, number];
    rot: [number, number, number];
    scale: [number, number, number];
  }> = [];

  add(
    pos: [number, number, number],
    scale: [number, number, number],
    rot: [number, number, number] = [0, 0, 0]
  ) {
    this.entries.push({ pos, scale, rot });
  }

  addMat(m: THREE.Matrix4) {
    const pos = new THREE.Vector3();
    const q = new THREE.Quaternion();
    const scl = new THREE.Vector3();
    m.decompose(pos, q, scl);
    const e = new THREE.Euler().setFromQuaternion(q);
    this.entries.push({
      pos: [pos.x, pos.y, pos.z],
      rot: [e.x, e.y, e.z],
      scale: [scl.x, scl.y, scl.z],
    });
  }

  get count() {
    return this.entries.length;
  }

  build(
    geom: THREE.BufferGeometry,
    mat: THREE.Material,
    castShadow = true,
    receiveShadow = true
  ): THREE.InstancedMesh {
    const mesh = new THREE.InstancedMesh(geom, mat, this.entries.length);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < this.entries.length; i++) {
      const it = this.entries[i];
      dummy.position.set(it.pos[0], it.pos[1], it.pos[2]);
      dummy.rotation.set(it.rot[0], it.rot[1], it.rot[2]);
      dummy.scale.set(it.scale[0], it.scale[1], it.scale[2]);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    return mesh;
  }
}

// Create authentic trapezoidal Tang 斗 (bracket cap block with 欹/平 profile)
function createDouGeometry(): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.32, 0.0),
    new THREE.Vector2(0.46, 0.45),
    new THREE.Vector2(0.5, 0.52),
    new THREE.Vector2(0.5, 1.0),
    new THREE.Vector2(0.0, 1.0),
  ];
  const g = new THREE.LatheGeometry(pts, 4);
  g.rotateY(Math.PI / 4);
  g.translate(0, -0.5, 0);
  g.computeVertexNormals();
  return g;
}

// Create curved Tang 拱 (bracket arm with upturned 卷杀 boat-shaped ends)
function createGongGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.5, 0.5);
  shape.lineTo(0.5, 0.5);
  shape.lineTo(0.5, 0.14);
  shape.quadraticCurveTo(0.46, -0.34, 0.28, -0.5);
  shape.lineTo(-0.28, -0.5);
  shape.quadraticCurveTo(-0.46, -0.34, -0.5, 0.14);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 1.0,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  geom.translate(0, 0, -0.5);
  geom.computeVertexNormals();
  return geom;
}

// Create Authentic Tang 批竹昂 (Pizhu'ang — razor-sharp diagonally sliced bamboo-beak profile, Foguang Temple hallmark!)
function createAngGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.5, 0.5);
  shape.lineTo(0.18, 0.5);
  // Iconic Tang 批竹斜杀: crisp long diagonal chisel slope straight down to a keen pointed tip!
  shape.lineTo(0.54, -0.34);
  shape.lineTo(0.46, -0.5);
  shape.lineTo(-0.5, -0.5);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 1.0,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.015,
    bevelSegments: 1,
  });
  geom.translate(0, 0, -0.5);
  geom.computeVertexNormals();
  return geom;
}

// Create Tang Entasis Column (卷杀梭柱)
function createEntasisColumnGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];
  const segs = 14;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    // Slight entasis bulge in lower 2/3, graceful taper (卷杀) near top
    let r = 1.0;
    if (t > 0.65) {
      const k = (t - 0.65) / 0.35;
      r = 1.0 - 0.14 * k * k;
    } else if (t < 0.12) {
      r = 1.02 - 0.02 * (t / 0.12);
    }
    pts.push(new THREE.Vector2(r, t));
  }
  const g = new THREE.LatheGeometry(pts, 20);
  g.computeVertexNormals();
  return g;
}

// Create Sculpted Tang 鸱尾 (Owl-tail ridge finial — authentic inward-curving Tang silhouette!)
function createTangChiweiGeometry(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.36, 0.0);
  s.lineTo(0.42, 0.0);
  s.quadraticCurveTo(0.58, 0.45, 0.48, 1.05);
  s.quadraticCurveTo(0.36, 1.62, -0.05, 1.88);
  s.quadraticCurveTo(-0.46, 1.98, -0.62, 1.68);
  s.quadraticCurveTo(-0.42, 1.56, -0.22, 1.44);
  s.quadraticCurveTo(-0.08, 1.12, -0.18, 0.68);
  s.quadraticCurveTo(-0.36, 0.4, -0.36, 0.0);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 3,
  });
  g.translate(0, 0, -0.14);
  g.computeVertexNormals();
  return g;
}

// Create Curved Crescent Beam (月梁)
function createCrescentBeamGeometry(span: number, height: number, width: number): THREE.BufferGeometry {
  const s = new THREE.Shape();
  const hs = span / 2;
  const arch = height * 0.34;
  s.moveTo(-hs, 0);
  s.quadraticCurveTo(0, arch, hs, 0);
  s.lineTo(hs, height * 0.72);
  s.quadraticCurveTo(0, height * 1.12 + arch, -hs, height * 0.72);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  g.translate(0, 0, -width / 2);
  g.computeVertexNormals();
  return g;
}

// Build watertight 3-part Wudian roof slab with sharp un-averaged normals & authentic separate materials:
// 1. topGeom: Grey clay tile bed (clayTile)
// 2. soffitGeom: Warm wooden roof sheathing 望板 directly atop rafters (interiorPine)
// 3. fasciaGeom: 4-side perimeter eave fascia 连檐 closing the slab 100% light-tight (dougongTimber)
const ROOF_SLAB_THICKNESS = 0.13;

function createWudianRoofParts(): {
  topGeom: THREE.BufferGeometry;
  soffitGeom: THREE.BufferGeometry;
  fasciaGeom: THREE.BufferGeometry;
} {
  const segX = 76;
  const segZ = 48;
  const stride = segX + 1;

  const topPos: number[] = [];
  const topUv: number[] = [];
  const topIdx: number[] = [];

  const botPos: number[] = [];
  const botUv: number[] = [];
  const botIdx: number[] = [];

  for (let iz = 0; iz <= segZ; iz++) {
    const vz = iz / segZ;
    const z = (vz * 2 - 1) * ROOF_HALF_Z;
    for (let ix = 0; ix <= segX; ix++) {
      const ux = ix / segX;
      const x = (ux * 2 - 1) * ROOF_HALF_X;
      const y = wudianRoofY(x, z);
      topPos.push(x, y, z);
      topUv.push(ux * 6, vz * 4);
      botPos.push(x, y - ROOF_SLAB_THICKNESS, z);
      botUv.push(ux * 10, vz * 6);
    }
  }

  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iz * stride + ix;
      const b = a + 1;
      const c = (iz + 1) * stride + ix;
      const d = c + 1;
      topIdx.push(a, c, b, b, c, d);
      botIdx.push(a, b, c, b, d, c);
    }
  }

  const topGeom = new THREE.BufferGeometry();
  topGeom.setAttribute('position', new THREE.Float32BufferAttribute(topPos, 3));
  topGeom.setAttribute('uv', new THREE.Float32BufferAttribute(topUv, 2));
  topGeom.setIndex(topIdx);
  topGeom.computeVertexNormals();

  const soffitGeom = new THREE.BufferGeometry();
  soffitGeom.setAttribute('position', new THREE.Float32BufferAttribute(botPos, 3));
  soffitGeom.setAttribute('uv', new THREE.Float32BufferAttribute(botUv, 2));
  soffitGeom.setIndex(botIdx);
  soffitGeom.computeVertexNormals();

  // Thin authentic 连檐 eave-edge strip (sits cleanly BETWEEN roof tile bed & flying rafter 飞椽 tips — NEVER covers exposed rafters!)
  const fasciaPos: number[] = [];
  const fasciaUv: number[] = [];
  const fasciaDrop = ROOF_SLAB_THICKNESS;
  const lipIn = 0.06;

  const pushQuad = (
    p0: [number, number, number],
    p1: [number, number, number],
    p2: [number, number, number],
    p3: [number, number, number]
  ) => {
    fasciaPos.push(...p0, ...p1, ...p2, ...p0, ...p2, ...p3);
    fasciaUv.push(0, 1, 1, 1, 1, 0, 0, 1, 1, 0, 0, 0);
  };

  // South (+Z) & North (-Z)
  for (let ix = 0; ix < segX; ix++) {
    const x0 = ((ix / segX) * 2 - 1) * ROOF_HALF_X;
    const x1 = (((ix + 1) / segX) * 2 - 1) * ROOF_HALF_X;
    const ys0 = wudianRoofY(x0, ROOF_HALF_Z);
    const ys1 = wudianRoofY(x1, ROOF_HALF_Z);
    pushQuad([x0, ys0, ROOF_HALF_Z], [x0, ys0 - fasciaDrop, ROOF_HALF_Z], [x1, ys1 - fasciaDrop, ROOF_HALF_Z], [x1, ys1, ROOF_HALF_Z]);
    pushQuad([x0, ys0 - fasciaDrop, ROOF_HALF_Z], [x0, ys0 - fasciaDrop, ROOF_HALF_Z - lipIn], [x1, ys1 - fasciaDrop, ROOF_HALF_Z - lipIn], [x1, ys1 - fasciaDrop, ROOF_HALF_Z]);
    const yn0 = wudianRoofY(x0, -ROOF_HALF_Z);
    const yn1 = wudianRoofY(x1, -ROOF_HALF_Z);
    pushQuad([x1, yn1, -ROOF_HALF_Z], [x1, yn1 - fasciaDrop, -ROOF_HALF_Z], [x0, yn0 - fasciaDrop, -ROOF_HALF_Z], [x0, yn0, -ROOF_HALF_Z]);
    pushQuad([x1, yn1 - fasciaDrop, -ROOF_HALF_Z], [x1, yn1 - fasciaDrop, -ROOF_HALF_Z + lipIn], [x0, yn0 - fasciaDrop, -ROOF_HALF_Z + lipIn], [x0, yn0 - fasciaDrop, -ROOF_HALF_Z]);
  }

  // East (+X) & West (-X)
  for (let iz = 0; iz < segZ; iz++) {
    const z0 = ((iz / segZ) * 2 - 1) * ROOF_HALF_Z;
    const z1 = (((iz + 1) / segZ) * 2 - 1) * ROOF_HALF_Z;
    const ye0 = wudianRoofY(ROOF_HALF_X, z0);
    const ye1 = wudianRoofY(ROOF_HALF_X, z1);
    pushQuad([ROOF_HALF_X, ye1, z1], [ROOF_HALF_X, ye1 - fasciaDrop, z1], [ROOF_HALF_X, ye0 - fasciaDrop, z0], [ROOF_HALF_X, ye0, z0]);
    pushQuad([ROOF_HALF_X, ye1 - fasciaDrop, z1], [ROOF_HALF_X - lipIn, ye1 - fasciaDrop, z1], [ROOF_HALF_X - lipIn, ye0 - fasciaDrop, z0], [ROOF_HALF_X, ye0 - fasciaDrop, z0]);
    const yw0 = wudianRoofY(-ROOF_HALF_X, z0);
    const yw1 = wudianRoofY(-ROOF_HALF_X, z1);
    pushQuad([-ROOF_HALF_X, yw0, z0], [-ROOF_HALF_X, yw0 - fasciaDrop, z0], [-ROOF_HALF_X, yw1 - fasciaDrop, z1], [-ROOF_HALF_X, yw1, z1]);
    pushQuad([-ROOF_HALF_X, yw0 - fasciaDrop, z0], [-ROOF_HALF_X + lipIn, yw0 - fasciaDrop, z0], [-ROOF_HALF_X + lipIn, yw1 - fasciaDrop, z1], [-ROOF_HALF_X, yw1 - fasciaDrop, z1]);
  }

  const fasciaGeom = new THREE.BufferGeometry();
  fasciaGeom.setAttribute('position', new THREE.Float32BufferAttribute(fasciaPos, 3));
  fasciaGeom.setAttribute('uv', new THREE.Float32BufferAttribute(fasciaUv, 2));
  fasciaGeom.computeVertexNormals();

  return { topGeom, soffitGeom, fasciaGeom };
}

// Solid closed rectangular curved Hip Beam (老角梁 + 仔角梁) tucked cleanly beneath wooden 望板 — ZERO open tube!
function createCurvedHipBeamGeometry(sx: number, sz: number): THREE.BufferGeometry {
  const steps = 20;
  const dx = sx * (ROOF_HALF_X - 0.14 - RIDGE_HALF_X);
  const dz = sz * (ROOF_HALF_Z - 0.14);
  const horizLen = Math.hypot(dx, dz);
  // Horizontal perpendicular unit vector for beam half-width
  const px = -dz / horizLen;
  const pz = dx / horizLen;

  const rings: Array<[THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3]> = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const hx = sx * (RIDGE_HALF_X + t * (ROOF_HALF_X - 0.14 - RIDGE_HALF_X));
    const hz = sz * (t * (ROOF_HALF_Z - 0.14));
    const topY = wudianRoofY(hx, hz) - (ROOF_SLAB_THICKNESS - 0.01);
    // Taper gently at the outermost wing beak so it sits neatly above the 连檐 fascia line
    const halfW = t > 0.85 ? 0.11 - ((t - 0.85) / 0.15) * 0.025 : 0.11;
    const beamH = t > 0.85 ? 0.24 - ((t - 0.85) / 0.15) * 0.09 : 0.24;
    const botY = topY - beamH;

    rings.push([
      new THREE.Vector3(hx - px * halfW, topY, hz - pz * halfW), // 0: top-left
      new THREE.Vector3(hx + px * halfW, topY, hz + pz * halfW), // 1: top-right
      new THREE.Vector3(hx + px * halfW, botY, hz + pz * halfW), // 2: bot-right
      new THREE.Vector3(hx - px * halfW, botY, hz - pz * halfW), // 3: bot-left
    ]);
  }

  const pos: number[] = [];
  const uv: number[] = [];
  const addQuad = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, u0 = 0, u1 = 1) => {
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, a.x, a.y, a.z, c.x, c.y, c.z, d.x, d.y, d.z);
    uv.push(u0, 1, u1, 1, u1, 0, u0, 1, u1, 0, u0, 0);
  };

  for (let i = 0; i < steps; i++) {
    const r0 = rings[i];
    const r1 = rings[i + 1];
    const u0 = (i / steps) * 6;
    const u1 = ((i + 1) / steps) * 6;
    // Outward-facing normals (since P × T = +Y): Top (+Y), Right (+P), Bottom (-Y), Left (-P)
    addQuad(r0[0], r0[1], r1[1], r1[0], u0, u1);
    addQuad(r0[1], r0[2], r1[2], r1[1], u0, u1);
    addQuad(r0[2], r0[3], r1[3], r1[2], u0, u1);
    addQuad(r0[3], r0[0], r1[0], r1[3], u0, u1);
  }
  // Solid closed inner (-T) & outer (+T) end-caps!
  const first = rings[0];
  const last = rings[steps];
  addQuad(first[0], first[1], first[2], first[3]);
  addQuad(last[0], last[3], last[2], last[1]);

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

// Curved-top recessed 拱眼壁 + attic eave seal wall (seals from column tops cleanly up into wooden 望板 — ZERO attic light leaks!)
function createCurvedTopWallGeometry(
  axis: 'x' | 'z',
  fixedCoord: number,
  spanMin: number,
  spanMax: number,
  bottomY: number,
  thickness: number
): THREE.BufferGeometry {
  const segs = 40;
  const halfT = thickness / 2;
  const pos: number[] = [];
  const uv: number[] = [];

  const pt = (s: number, y: number, off: number): THREE.Vector3 =>
    axis === 'x'
      ? new THREE.Vector3(s, y, fixedCoord + off)
      : new THREE.Vector3(fixedCoord + off, y, s);

  const topAt = (s: number): number =>
    axis === 'x'
      ? wudianRoofY(s, fixedCoord) - (ROOF_SLAB_THICKNESS - 0.01)
      : wudianRoofY(fixedCoord, s) - (ROOF_SLAB_THICKNESS - 0.01);

  const addQuad = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3) => {
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, a.x, a.y, a.z, c.x, c.y, c.z, d.x, d.y, d.z);
    uv.push(0, 1, 1, 1, 1, 0, 0, 1, 1, 0, 0, 0);
  };

  for (let i = 0; i < segs; i++) {
    const s0 = spanMin + (i / segs) * (spanMax - spanMin);
    const s1 = spanMin + ((i + 1) / segs) * (spanMax - spanMin);
    const y0 = topAt(s0);
    const y1 = topAt(s1);

    const p0t = pt(s0, y0, halfT);
    const p1t = pt(s1, y1, halfT);
    const p0b = pt(s0, bottomY, halfT);
    const p1b = pt(s1, bottomY, halfT);

    const n0t = pt(s0, y0, -halfT);
    const n1t = pt(s1, y1, -halfT);
    const n0b = pt(s0, bottomY, -halfT);
    const n1b = pt(s1, bottomY, -halfT);

    // Outward-facing +offset face, -offset face & top cap for both X-walls and Z-walls
    if (axis === 'x') {
      addQuad(p0t, p0b, p1b, p1t);
      addQuad(n1t, n1b, n0b, n0t);
      addQuad(n0t, p0t, p1t, n1t);
    } else {
      addQuad(p1t, p1b, p0b, p0t);
      addQuad(n0t, n0b, n1b, n1t);
      addQuad(p0t, n0t, n1t, p1t);
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

// Sculpted Tang Ridge Figurine (蹲兽 — stepped base + crouching guardian silhouette instead of raw cube!)
function createRidgeBeastGeometry(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.5, 0);
  s.lineTo(0.5, 0);
  s.lineTo(0.46, 0.24);
  s.lineTo(0.32, 0.34);
  s.quadraticCurveTo(0.36, 0.72, 0.14, 0.96);
  s.quadraticCurveTo(-0.08, 1.04, -0.22, 0.82);
  s.quadraticCurveTo(-0.34, 0.52, -0.44, 0.26);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.72,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 2,
  });
  g.translate(0, 0, -0.36);
  g.computeVertexNormals();
  return g;
}

export function buildFoguangTemple(palette: ArchMaterialPalette): BuiltArchModel {
  const geometries: THREE.BufferGeometry[] = [];
  const trackGeom = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  const root = new THREE.Group();
  const layers: Record<ArchLayerKey, THREE.Group> = {
    podium: new THREE.Group(),
    columns: new THREE.Group(),
    dougong: new THREE.Group(),
    ceiling: new THREE.Group(),
    truss: new THREE.Group(),
    roof: new THREE.Group(),
  };

  Object.entries(layers).forEach(([k, g]) => {
    g.name = `layer-${k}`;
    root.add(g);
  });

  let partCount = 0;

  // Shared primitive geometries
  const boxG = trackGeom(new THREE.BoxGeometry(1, 1, 1));
  const cylG = trackGeom(new THREE.CylinderGeometry(0.5, 0.5, 1, 10));
  const douG = trackGeom(createDouGeometry());
  const gongG = trackGeom(createGongGeometry());
  const angG = trackGeom(createAngGeometry());
  const colG = trackGeom(createEntasisColumnGeometry());

  // =========================================================================
  // LAYER 1: PODIUM (台明、三道踏道石阶、覆盆柱础、内槽须弥佛坛)
  // =========================================================================
  {
    const g = layers.podium;

    // Courtyard ground stone apron (散水)
    const apron = new THREE.Mesh(trackGeom(new THREE.BoxGeometry(42.4, 0.16, 26.2)), palette.limestone);
    apron.position.set(0, 0.08, 0);
    apron.receiveShadow = true;
    g.add(apron);

    // Main brick-faced stone podium (台明)
    const body = new THREE.Mesh(trackGeom(new THREE.BoxGeometry(38.4, PODIUM_H - 0.22, 22.0)), palette.brickPodium);
    body.position.set(0, 0.16 + (PODIUM_H - 0.22) / 2, 0);
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    // Top stone coping slab (压阑石 + 台面青砖)
    const topSlab = new THREE.Mesh(trackGeom(new THREE.BoxGeometry(38.75, 0.18, 22.35)), palette.limestone);
    topSlab.position.set(0, PODIUM_H - 0.09, 0);
    topSlab.castShadow = true;
    topSlab.receiveShadow = true;
    g.add(topSlab);

    // Three front stairways (踏道: center wide + 2 flanking)
    const stairConfigs = [
      { cx: 0, w: 5.2 },
      { cx: -9.8, w: 3.1 },
      { cx: 9.8, w: 3.1 },
    ];
    const stepCount = 6;
    const stairDepth = 2.4;
    for (const sc of stairConfigs) {
      for (let i = 0; i < stepCount; i++) {
        const h = ((stepCount - i) / stepCount) * (PODIUM_H - 0.08);
        const step = new THREE.Mesh(
          trackGeom(new THREE.BoxGeometry(sc.w, h, stairDepth / stepCount + 0.04)),
          palette.limestone
        );
        step.position.set(sc.cx, h / 2, 11.15 + (i + 0.5) * (stairDepth / stepCount));
        step.castShadow = true;
        step.receiveShadow = true;
        g.add(step);
      }
      // Flanking sloped stone cheeks (垂带石)
      for (const side of [-1, 1]) {
        const cheek = new THREE.Mesh(
          trackGeom(new THREE.BoxGeometry(0.32, PODIUM_H * 0.65, stairDepth + 0.2)),
          palette.limestone
        );
        cheek.position.set(sc.cx + side * (sc.w / 2 + 0.16), PODIUM_H * 0.34, 11.15 + stairDepth / 2);
        cheek.rotation.x = 0.34;
        cheek.castShadow = true;
        cheek.receiveShadow = true;
        g.add(cheek);
      }
    }

    // Interior Tang Sumeru Buddha Altar (须弥座佛坛 — houses the 35 Tang statues!)
    const altarBase = new THREE.Mesh(trackGeom(new THREE.BoxGeometry(22.4, 0.72, 4.6)), palette.brickPodium);
    altarBase.position.set(0, PODIUM_H + 0.36, -1.6);
    altarBase.castShadow = true;
    altarBase.receiveShadow = true;
    g.add(altarBase);

    const altarWaist = new THREE.Mesh(trackGeom(new THREE.BoxGeometry(21.6, 0.35, 3.9)), palette.crimsonLacquer);
    altarWaist.position.set(0, PODIUM_H + 0.88, -1.6);
    g.add(altarWaist);

    const altarTop = new THREE.Mesh(trackGeom(new THREE.BoxGeometry(22.6, 0.18, 4.8)), palette.limestone);
    altarTop.position.set(0, PODIUM_H + 1.14, -1.6);
    altarTop.receiveShadow = true;
    g.add(altarTop);

    // Dignified Gilded Tang Buddha Triad + Flanking Bodhisattvas (三世佛与胁侍背光塑像剪影) on lotus thrones!
    const lotusG = trackGeom(new THREE.CylinderGeometry(0.95, 1.12, 0.55, 16));
    const haloShape = new THREE.Shape();
    haloShape.moveTo(-1.1, 0);
    haloShape.quadraticCurveTo(-1.35, 1.9, 0, 3.6);
    haloShape.quadraticCurveTo(1.35, 1.9, 1.1, 0);
    haloShape.closePath();
    const haloG = trackGeom(
      new THREE.ExtrudeGeometry(haloShape, {
        depth: 0.16,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.04,
        bevelSegments: 2,
      })
    );
    haloG.translate(0, 0, -0.08);
    const torsoG = trackGeom(new THREE.CylinderGeometry(0.42, 0.72, 1.55, 14));
    const headG = trackGeom(new THREE.SphereGeometry(0.36, 14, 12));

    const statueSpecs = [
      { x: 0, scale: 1.08, z: -1.75 },     // 中尊 释迦牟尼佛
      { x: -4.85, scale: 1.0, z: -1.75 },  // 西尊 阿弥陀佛
      { x: 4.85, scale: 1.0, z: -1.75 },   // 东尊 弥勒佛
      { x: -8.6, scale: 0.72, z: -1.45 },  // 文殊/普贤胁侍
      { x: 8.6, scale: 0.72, z: -1.45 },
      { x: -2.45, scale: 0.64, z: -1.2 },  // 胁侍菩萨
      { x: 2.45, scale: 0.64, z: -1.2 },
    ];
    for (const st of statueSpecs) {
      const sg = new THREE.Group();
      sg.position.set(st.x, PODIUM_H + 1.23, st.z);
      sg.scale.setScalar(st.scale);

      const lotus = new THREE.Mesh(lotusG, palette.crimsonLacquer);
      lotus.position.y = 0.27;
      sg.add(lotus);

      const halo = new THREE.Mesh(haloG, palette.gildedBronze);
      halo.position.set(0, 0.45, -0.52);
      sg.add(halo);

      const torso = new THREE.Mesh(torsoG, palette.gildedBronze);
      torso.position.y = 1.3;
      torso.castShadow = true;
      sg.add(torso);

      const head = new THREE.Mesh(headG, palette.gildedBronze);
      head.position.y = 2.38;
      sg.add(head);

      g.add(sg);
    }

    // 36 Carved Stone Column Bases (柱础: square plinth + domed lotus 覆盆)
    const plinthCol = new InstanceCollector();
    const domeCol = new InstanceCollector();
    const addBase = (x: number, z: number) => {
      plinthCol.add([x, PODIUM_H + 0.08, z], [0.88, 0.16, 0.88]);
      domeCol.add([x, PODIUM_H + 0.21, z], [0.68, 0.14, 0.68]);
    };

    // Outer ring (22 columns)
    for (const x of X_COLS) {
      addBase(x, Z_COLS[0]);
      addBase(x, Z_COLS[4]);
    }
    for (let iz = 1; iz <= 3; iz++) {
      addBase(X_COLS[0], Z_COLS[iz]);
      addBase(X_COLS[7], Z_COLS[iz]);
    }
    // Inner sanctuary ring (金厢斗底槽: 12 inner 金柱)
    for (let ix = 1; ix <= 6; ix++) {
      addBase(X_COLS[ix], Z_COLS[1]);
      addBase(X_COLS[ix], Z_COLS[3]);
    }

    g.add(plinthCol.build(boxG, palette.limestone));
    g.add(domeCol.build(cylG, palette.limestone));
    partCount += plinthCol.count + domeCol.count + 24;
  }

  // =========================================================================
  // LAYER 2: COLUMNS, LINTELS, TANG PLANK DOORS & STRAIGHT-MULLION WINDOWS
  // =========================================================================
  {
    const g = layers.columns;
    const colInst = new InstanceCollector();
    const crimsonBoxInst = new InstanceCollector();
    const lintelInst = new InstanceCollector();
    const goldStudInst = new InstanceCollector();

    const addColumn = (x: number, z: number, height: number, radius: number, lean = true) => {
      // Subtle Tang inward column lean (侧脚: ~0.015 rad toward hall center)
      const rx = lean ? (z > 0 ? -0.012 : z < 0 ? 0.012 : 0) : 0;
      const rz = lean ? (x > 0 ? 0.012 : x < 0 ? -0.012 : 0) : 0;
      colInst.add([x, PODIUM_H + 0.24, z], [radius, height, radius], [rx, 0, rz]);
    };

    // Outer 22 Eave Columns (with Tang 生起 rise!)
    for (const x of X_COLS) {
      addColumn(x, Z_COLS[0], COL_H_BASE + shengQi(x, Z_COLS[0]) - 0.24, 0.29);
      addColumn(x, Z_COLS[4], COL_H_BASE + shengQi(x, Z_COLS[4]) - 0.24, 0.29);
    }
    for (let iz = 1; iz <= 3; iz++) {
      addColumn(X_COLS[0], Z_COLS[iz], COL_H_BASE + shengQi(X_COLS[0], Z_COLS[iz]) - 0.24, 0.29);
      addColumn(X_COLS[7], Z_COLS[iz], COL_H_BASE + shengQi(X_COLS[7], Z_COLS[iz]) - 0.24, 0.29);
    }

    // Inner 12 Jinzhu Columns (金柱, slightly taller to carry inner ceiling & roof beams)
    for (let ix = 1; ix <= 6; ix++) {
      addColumn(X_COLS[ix], Z_COLS[1], COL_H_BASE + 0.52, 0.31, false);
      addColumn(X_COLS[ix], Z_COLS[3], COL_H_BASE + 0.52, 0.31, false);
    }

    // Outer Architrave Lintels (阑额 — Tang hallmark: single massive weathered-timber lintel, NO 普拍枋!)
    for (let ix = 0; ix < X_COLS.length - 1; ix++) {
      const x1 = X_COLS[ix];
      const x2 = X_COLS[ix + 1];
      const xm = (x1 + x2) / 2;
      const len = x2 - x1;
      for (const z of [Z_COLS[0], Z_COLS[4]]) {
        const yAvg = EAVE_TOP_BASE + (shengQi(x1, z) + shengQi(x2, z)) / 2 - 0.24;
        lintelInst.add([xm, yAvg, z], [len, 0.44, 0.28]);
      }
    }
    for (let iz = 0; iz < Z_COLS.length - 1; iz++) {
      const z1 = Z_COLS[iz];
      const z2 = Z_COLS[iz + 1];
      const zm = (z1 + z2) / 2;
      const len = z2 - z1;
      for (const x of [X_COLS[0], X_COLS[7]]) {
        const yAvg = EAVE_TOP_BASE + (shengQi(x, z1) + shengQi(x, z2)) / 2 - 0.24;
        lintelInst.add([x, yAvg, zm], [0.28, 0.44, len]);
      }
    }

    // Front Facade (Z = +8.83):
    // Center 5 bays (ix=1..5): Tang Plank Doors (版门) with solid timber jambs (抱框立颊) tightly scribed to columns & gilded door studs (门钉)!
    // Outer 2 end bays (ix=0, ix=6): Tang Straight-Mullion Windows (直棂窗) with full jambs & 生起-matched plaster transom walls!
    const zFront = Z_COLS[4];
    for (let ix = 0; ix < 7; ix++) {
      const x1 = X_COLS[ix];
      const x2 = X_COLS[ix + 1];
      const xm = (x1 + x2) / 2;
      const centerSpan = x2 - x1;
      // Wall width extends into column cores (columns are 0.58m diameter, walls 0.20m thick -> zero side seam & zero poke-out!)
      const wallSpan = centerSpan - 0.14;
      // Exact lintel center Y for this bay (accounts for Tang 生起 corner rise!)
      const lintelY = EAVE_TOP_BASE + (shengQi(x1, zFront) + shengQi(x2, zFront)) / 2 - 0.24;
      const isDoorBay = ix >= 1 && ix <= 5;

      // Solid vertical crimson timber jambs (门框/窗框立颊) tightly embracing left & right round columns from podium to lintel!
      const jambW = 0.26;
      const jambH = lintelY - PODIUM_H;
      const jambInnerLeft = x1 + 0.2 + jambW / 2;
      const jambInnerRight = x2 - 0.2 - jambW / 2;
      crimsonBoxInst.add([jambInnerLeft, PODIUM_H + jambH / 2, zFront], [jambW + 0.16, jambH, 0.26]);
      crimsonBoxInst.add([jambInnerRight, PODIUM_H + jambH / 2, zFront], [jambW + 0.16, jambH, 0.26]);

      // Clear inner opening between the two vertical jambs
      const clearOpenW = (jambInnerRight - jambW / 2) - (jambInnerLeft + jambW / 2);

      if (isDoorBay) {
        const doorH = 3.18;
        const doorHeadY = PODIUM_H + doorH + 0.14;

        // Upper white plaster transom wall stretching seamlessly from doorHeadY cleanly INTO the 生起-lifted 阑额 lintel!
        const transBottom = doorHeadY + 0.08;
        const transTop = lintelY + 0.06;
        const transH = Math.max(0.4, transTop - transBottom);
        const transom = new THREE.Mesh(
          trackGeom(new THREE.BoxGeometry(wallSpan, transH, 0.2)),
          palette.plasterWall
        );
        transom.position.set(xm, transBottom + transH / 2, zFront);
        transom.castShadow = true;
        transom.receiveShadow = true;
        g.add(transom);

        // Door head beam (门额) & threshold (门槛) spanning snugly into both columns
        crimsonBoxInst.add([xm, doorHeadY, zFront], [centerSpan - 0.28, 0.26, 0.32]);
        crimsonBoxInst.add([xm, PODIUM_H + 0.11, zFront], [centerSpan - 0.28, 0.22, 0.34]);

        // Double plank door leaves (版门) — flush with inner jambs, zero daylight gaps on closed bays!
        const leafW = clearOpenW * 0.5 + 0.03;
        for (const side of [-1, 1]) {
          const isCenterOpen = ix === 3;
          const doorPanel = new THREE.Mesh(
            trackGeom(new THREE.BoxGeometry(leafW, doorH + 0.08, 0.12)),
            palette.crimsonLacquer
          );
          if (isCenterOpen) {
            const hingeX = xm + side * (clearOpenW * 0.5);
            const ang = side * 0.58;
            doorPanel.position.set(
              hingeX - side * (leafW * 0.5) * Math.cos(ang),
              PODIUM_H + 0.18 + doorH / 2,
              zFront - (leafW * 0.5) * Math.sin(Math.abs(ang))
            );
            doorPanel.rotation.y = -ang;
          } else {
            doorPanel.position.set(
              xm + side * (clearOpenW * 0.25),
              PODIUM_H + 0.18 + doorH / 2,
              zFront
            );
          }
          doorPanel.castShadow = true;
          doorPanel.receiveShadow = true;
          g.add(doorPanel);

          // Gilded bronze door studs (门钉: 5 rows × 4 cols on closed doors)
          if (!isCenterOpen) {
            for (let r = 0; r < 5; r++) {
              for (let c = 0; c < 4; c++) {
                const sx = xm + side * (clearOpenW * 0.25) + ((c - 1.5) / 4) * (leafW * 0.72);
                const sy = PODIUM_H + 0.65 + r * 0.52;
                goldStudInst.add([sx, sy, zFront + 0.065], [0.075, 0.075, 0.05]);
              }
            }
          }
        }

        // Center astragal trim strip sealing the seam between closed double doors
        if (ix !== 3) {
          crimsonBoxInst.add([xm, PODIUM_H + 0.18 + doorH / 2, zFront + 0.04], [0.08, doorH, 0.06]);
        } else {
          // Recessed wooden threshold strip for open center doorway
          crimsonBoxInst.add([xm, PODIUM_H + 0.06, zFront - 0.14], [clearOpenW, 0.12, 0.2]);
        }
      } else {
        // Flanking End Bays: Tang Straight-Mullion Windows (直棂窗) tightly sealed to columns & 生起-lifted 阑额!
        const dadoH = 1.48;
        const dado = new THREE.Mesh(
          trackGeom(new THREE.BoxGeometry(wallSpan, dadoH, 0.22)),
          palette.plasterWall
        );
        dado.position.set(xm, PODIUM_H + dadoH / 2, zFront);
        dado.castShadow = true;
        dado.receiveShadow = true;
        g.add(dado);

        const winH = 2.04;
        const winBottom = PODIUM_H + dadoH;
        // Dark recess behind mullions
        const winVoid = new THREE.Mesh(
          trackGeom(new THREE.BoxGeometry(clearOpenW + 0.1, winH, 0.1)),
          palette.darkWindowVoid
        );
        winVoid.position.set(xm, winBottom + winH / 2, zFront - 0.04);
        g.add(winVoid);

        // Window sill & header beam + dense vertical mullions (直棂)
        crimsonBoxInst.add([xm, winBottom + 0.07, zFront], [centerSpan - 0.28, 0.16, 0.26]);
        crimsonBoxInst.add([xm, winBottom + winH - 0.07, zFront], [centerSpan - 0.28, 0.16, 0.26]);
        const mullionCount = 13;
        for (let m = 0; m < mullionCount; m++) {
          const mx = xm - clearOpenW * 0.46 + (m / (mullionCount - 1)) * clearOpenW * 0.92;
          crimsonBoxInst.add([mx, winBottom + winH / 2, zFront + 0.03], [0.068, winH - 0.1, 0.09]);
        }

        // Upper plaster wall stretching cleanly INTO the 生起-lifted 阑额 lintel!
        const topWallBottom = winBottom + winH - 0.02;
        const topWallTop = lintelY + 0.06;
        const topWallH = Math.max(0.4, topWallTop - topWallBottom);
        const topWall = new THREE.Mesh(
          trackGeom(new THREE.BoxGeometry(wallSpan, topWallH, 0.22)),
          palette.plasterWall
        );
        topWall.position.set(xm, topWallBottom + topWallH / 2, zFront);
        topWall.castShadow = true;
        topWall.receiveShadow = true;
        g.add(topWall);
      }
    }

    // Thick Whitewashed Lime-Earth Enclosure Walls on Back (North) & Two Gables (East/West)
    // Height extends cleanly up into the 生起-lifted 阑额 lintels so corners have ZERO air gaps!
    const wallH = COL_H_BASE + 0.14;
    const backWall = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(34.0, wallH, 0.22)),
      palette.plasterWall
    );
    backWall.position.set(0, PODIUM_H + wallH / 2, Z_COLS[0]);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    g.add(backWall);

    for (const side of [-1, 1]) {
      const sideWall = new THREE.Mesh(
        trackGeom(new THREE.BoxGeometry(0.22, wallH, 17.68)),
        palette.plasterWall
      );
      sideWall.position.set(side * 17.0, PODIUM_H + wallH / 2, 0);
      sideWall.castShadow = true;
      sideWall.receiveShadow = true;
      g.add(sideWall);
    }

    g.add(colInst.build(colG, palette.crimsonLacquer));
    g.add(crimsonBoxInst.build(boxG, palette.crimsonLacquer));
    g.add(lintelInst.build(boxG, palette.dougongTimber)); // authentic weathered aged-wood 阑额 matching real Foguang Temple!
    g.add(goldStudInst.build(cylG, palette.gildedBronze, false, false));
    partCount += colInst.count + crimsonBoxInst.count + lintelInst.count + goldStudInst.count + 20;
  }

  // =========================================================================
  // LAYER 3: MONUMENTAL TANG 7-PUZUO DOUGONG (七铺作双抄双下昂斗拱群)
  // =========================================================================
  {
    const g = layers.dougong;
    const douInst = new InstanceCollector();
    const gongInst = new InstanceCollector();
    const angInst = new InstanceCollector();
    const beamInst = new InstanceCollector();

    // =========================================================================
    // LAYER 3: AUTHENTIC TANG 偷心造 7-PUZUO DOUGONG (佛光寺东大殿原貌实测构造)
    // - 柱头铺作: 七铺作双抄双下昂·偷心造 (NO transverse 瓜子拱/慢拱 crowding the first 3 jumps — bold, sculptural & unmistakably Tang!)
    // - 补间铺作: 简化五铺作双抄偷心造 (NO 下昂! Sits cleanly on 阑额 with open plaster pocket around it, authentic Tang hierarchy!)
    // - 转角铺作: 45° 斜出双抄双下昂 + 由昂 (3 stacked razor-sharp 批竹斜杀 beaks supporting 老角梁!)
    // =========================================================================
    const addSevenPuzuoSet = (
      x: number,
      yBase: number,
      z: number,
      yaw: number,
      isCorner = false,
      isIntercolumnar = false
    ) => {
      const baseMat = new THREE.Matrix4().compose(
        new THREE.Vector3(x, yBase, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)),
        new THREE.Vector3(1, 1, 1)
      );

      const placeLocal = (
        collector: InstanceCollector,
        lx: number,
        ly: number,
        lz: number,
        sx: number,
        sy: number,
        sz: number,
        rx = 0,
        ry = 0,
        rz = 0
      ) => {
        const lm = new THREE.Matrix4().compose(
          new THREE.Vector3(lx, ly, lz),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
          new THREE.Vector3(sx, sy, sz)
        );
        collector.addMat(baseMat.clone().multiply(lm));
      };

      if (isIntercolumnar) {
        // Authentic Foguang Temple 补间铺作 (exact match to Liang Sicheng survey & real photo!):
        // Does NOT hang a big 栌斗 + 泥道拱 down onto 阑额! Instead sits cleanly atop the 1st 柱头枋 (y = 0.52) with bold bare 偷心造 华拱!
        placeLocal(douInst, 0, 0.64, 0, 0.42, 0.24, 0.42);
        // 1st projecting 华拱 (偷心造 — NO transverse 泥道拱 dangling under the beam!)
        placeLocal(gongInst, 0, 0.86, 0.22, 1.62, 0.25, 0.22, 0, Math.PI / 2, 0);
        placeLocal(douInst, 0, 1.03, 0.82, 0.24, 0.15, 0.24);

        // 2nd projecting 华拱 (双抄偷心无昂 — lighter & strictly subordinate to 柱头铺作!)
        placeLocal(gongInst, 0, 1.22, 0.56, 2.24, 0.25, 0.22, 0, Math.PI / 2, 0);
        placeLocal(douInst, 0, 1.39, 1.44, 0.24, 0.15, 0.24);

        // Outer cantilever arm reaching out to outer 令拱 + 替木 cleanly supporting 撩檐枋 at z = 2.02
        placeLocal(gongInst, 0, 1.56, 0.96, 2.38, 0.24, 0.22, 0, Math.PI / 2, 0);
        placeLocal(douInst, 0, 1.7, 2.02, 0.25, 0.15, 0.25);
        placeLocal(gongInst, 0, 1.84, 2.02, 1.62, 0.24, 0.22);
        placeLocal(douInst, -0.64, 1.98, 2.02, 0.2, 0.12, 0.2);
        placeLocal(douInst, 0.64, 1.98, 2.02, 0.2, 0.12, 0.2);
        placeLocal(beamInst, 0, 2.02, 2.02, 1.48, 0.14, 0.24);
        return;
      }

      // Authentic Foguang Temple 柱头铺作 & 转角铺作:
      // 七铺作双抄双下昂 · 偷心造 (2 bold bare curved 华拱 + 2 dramatic razor-sharp 批竹下昂 + outer 令拱!)
      const projK = isCorner ? 1.16 : 1.0;

      // Base: Monumental Tang 栌斗 (0.64m wide, directly atop column!)
      placeLocal(douInst, 0, 0.18, 0, 0.64, 0.36, 0.64);

      // ── TIER 1 (y = 0.34..0.60): 泥道拱 (wall line only!) + 1st 华拱 (bold bare cantilever, 偷心造!) ──
      if (!isCorner) {
        placeLocal(gongInst, 0, 0.47, 0, 1.44, 0.26, 0.23);
        placeLocal(douInst, -0.54, 0.65, 0, 0.22, 0.16, 0.22);
        placeLocal(douInst, 0.54, 0.65, 0, 0.22, 0.16, 0.22);
      }
      placeLocal(gongInst, 0, 0.47, 0.08 * projK, 1.38 * projK, 0.27, 0.24, 0, Math.PI / 2, 0);
      // 交互斗 sitting directly on 1st 华拱 tip (NO transverse 瓜子拱!)
      placeLocal(douInst, 0, 0.65, 0.58 * projK, 0.26, 0.16, 0.26);
      placeLocal(douInst, 0, 0.65, -0.48 * projK, 0.24, 0.16, 0.24);

      // ── TIER 2 (y = 0.71..0.98): 2nd 华拱 (bold bare cantilever, 偷心造!) ──
      if (!isCorner) {
        placeLocal(gongInst, 0, 0.84, 0, 2.1, 0.26, 0.23); // 泥道慢拱 on wall line only!
        placeLocal(douInst, -0.88, 1.02, 0, 0.22, 0.16, 0.22);
        placeLocal(douInst, 0.88, 1.02, 0, 0.22, 0.16, 0.22);
      }
      placeLocal(gongInst, 0, 0.84, 0.36 * projK, 1.96 * projK, 0.27, 0.24, 0, Math.PI / 2, 0);
      // 交互斗 sitting directly on 2nd 华拱 tip (NO transverse 瓜子拱!)
      placeLocal(douInst, 0, 1.02, 1.12 * projK, 0.27, 0.16, 0.27);

      // ── TIER 3 (y = 1.08..1.36): 1st 批竹下昂 (dramatic razor-sharp diagonal chisel beak!) ──
      placeLocal(angInst, 0, 1.2, 0.78 * projK, 2.55 * projK, 0.27, 0.23, 0, -Math.PI / 2, 0.17);
      // 交互斗 seated directly atop 1st 批竹下昂 (偷心造 — clean open space around the beak!)
      placeLocal(douInst, 0, 1.36, 1.56 * projK, 0.27, 0.16, 0.27);

      // ── TIER 4 (y = 1.42..1.70): 2nd 批竹下昂 (second stacked razor-sharp chisel beak!) ──
      placeLocal(angInst, 0, 1.56, 1.12 * projK, 2.95 * projK, 0.27, 0.23, 0, -Math.PI / 2, 0.18);
      // 交互斗 seated atop 2nd 批竹下昂 tip supporting outer 令拱!
      placeLocal(douInst, 0, 1.7, 2.02 * projK, 0.28, 0.16, 0.28);

      // ── TIER 5 (y = 1.76..2.06): Outer 令拱 + 耍头 + 替木 (and 3rd 由昂 beak on 45° corners!) ──
      if (isCorner) {
        // Iconic 3rd stacked corner chisel beak (由昂) cradling 老角梁 — exact silhouette from Foguang Temple photo!
        placeLocal(angInst, 0, 1.9, 1.48 * projK, 3.15 * projK, 0.26, 0.22, 0, -Math.PI / 2, 0.18);
        placeLocal(douInst, 0, 2.04, 2.48 * projK, 0.28, 0.16, 0.28);
      } else {
        // Wide sculptural outer 令拱 + 批竹耍头 + 替木 directly carrying 撩檐枋!
        placeLocal(gongInst, 0, 1.84, 2.02, 1.92, 0.25, 0.23);
        placeLocal(angInst, 0, 1.84, 2.18, 0.92, 0.22, 0.21, 0, -Math.PI / 2, 0.12);
        placeLocal(douInst, -0.76, 1.98, 2.02, 0.22, 0.13, 0.22);
        placeLocal(douInst, 0.76, 1.98, 2.02, 0.22, 0.13, 0.22);
        placeLocal(beamInst, 0, 2.02, 2.02, 1.72, 0.15, 0.25);
      }
    };

    // Place Front (+Z) & Back (-Z) column-top + intercolumnar bracket sets (note: corner columns get dedicated 45° 转角铺作 + orthogonal arms!)
    for (let ix = 0; ix < X_COLS.length; ix++) {
      const x = X_COLS[ix];
      // Front (+Z)
      addSevenPuzuoSet(x, EAVE_TOP_BASE + shengQi(x, Z_COLS[4]), Z_COLS[4], 0, false, false);
      // Back (-Z)
      addSevenPuzuoSet(x, EAVE_TOP_BASE + shengQi(x, Z_COLS[0]), Z_COLS[0], Math.PI, false, false);

      // Intercolumnar 补间铺作 between columns (lighter, simpler 五铺作双抄偷心无昂!)
      if (ix < X_COLS.length - 1) {
        const xm = (X_COLS[ix] + X_COLS[ix + 1]) / 2;
        const sqF = (shengQi(X_COLS[ix], Z_COLS[4]) + shengQi(X_COLS[ix + 1], Z_COLS[4])) / 2;
        const sqB = (shengQi(X_COLS[ix], Z_COLS[0]) + shengQi(X_COLS[ix + 1], Z_COLS[0])) / 2;
        addSevenPuzuoSet(xm, EAVE_TOP_BASE + sqF, Z_COLS[4], 0, false, true);
        addSevenPuzuoSet(xm, EAVE_TOP_BASE + sqB, Z_COLS[0], Math.PI, false, true);
      }
    }

    // Place East (+X) & West (-X) gable column-top + intercolumnar bracket sets (including corner columns!)
    for (let iz = 0; iz <= 4; iz++) {
      const z = Z_COLS[iz];
      addSevenPuzuoSet(X_COLS[7], EAVE_TOP_BASE + shengQi(X_COLS[7], z), z, Math.PI / 2, false, false);
      addSevenPuzuoSet(X_COLS[0], EAVE_TOP_BASE + shengQi(X_COLS[0], z), z, -Math.PI / 2, false, false);
    }
    for (let iz = 0; iz < 4; iz++) {
      const zm = (Z_COLS[iz] + Z_COLS[iz + 1]) / 2;
      const sqE = (shengQi(X_COLS[7], Z_COLS[iz]) + shengQi(X_COLS[7], Z_COLS[iz + 1])) / 2;
      const sqW = (shengQi(X_COLS[0], Z_COLS[iz]) + shengQi(X_COLS[0], Z_COLS[iz + 1])) / 2;
      addSevenPuzuoSet(X_COLS[7], EAVE_TOP_BASE + sqE, zm, Math.PI / 2, false, true);
      addSevenPuzuoSet(X_COLS[0], EAVE_TOP_BASE + sqW, zm, -Math.PI / 2, false, true);
    }

    // 4 Corner Diagonal Bracket Arms (转角铺作 45° 斜出角华拱与角昂!)
    const corners: Array<[number, number, number]> = [
      [X_COLS[7], Z_COLS[4], Math.PI / 4],
      [X_COLS[0], Z_COLS[4], -Math.PI / 4],
      [X_COLS[7], Z_COLS[0], (3 * Math.PI) / 4],
      [X_COLS[0], Z_COLS[0], (-3 * Math.PI) / 4],
    ];
    for (const [cx, cz, yaw] of corners) {
      addSevenPuzuoSet(cx, EAVE_TOP_BASE + shengQi(cx, cz), cz, yaw, true, false);
    }

    // Continuous Curved Perimeter Eave Purlin (随生起起翘的撩檐枋 — hugs the underside of all rafters & sits cleanly on every 替木!)
    const eaveRingX = 17.0 + 2.02;
    const eaveRingZ = 8.83 + 2.02;
    const addCurvedPurlinSegment = (p1: THREE.Vector3, p2: THREE.Vector3) => {
      const mid = p1.clone().add(p2).multiplyScalar(0.5);
      const dir = p2.clone().sub(p1);
      const len = dir.length();
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir.normalize());
      beamInst.addMat(new THREE.Matrix4().compose(mid, q, new THREE.Vector3(len + 0.14, 0.28, 0.28)));
    };
    const purlinSegsX = 14;
    for (const sz of [-1, 1]) {
      const z = sz * eaveRingZ;
      for (let i = 0; i < purlinSegsX; i++) {
        const x1 = -eaveRingX + (i / purlinSegsX) * (eaveRingX * 2);
        const x2 = -eaveRingX + ((i + 1) / purlinSegsX) * (eaveRingX * 2);
        addCurvedPurlinSegment(
          new THREE.Vector3(x1, wudianRoofY(x1, z) - 0.34, z),
          new THREE.Vector3(x2, wudianRoofY(x2, z) - 0.34, z)
        );
      }
    }
    const purlinSegsZ = 8;
    for (const sx of [-1, 1]) {
      const x = sx * eaveRingX;
      for (let i = 0; i < purlinSegsZ; i++) {
        const z1 = -eaveRingZ + (i / purlinSegsZ) * (eaveRingZ * 2);
        const z2 = -eaveRingZ + ((i + 1) / purlinSegsZ) * (eaveRingZ * 2);
        addCurvedPurlinSegment(
          new THREE.Vector3(x, wudianRoofY(x, z1) - 0.34, z1),
          new THREE.Vector3(x, wudianRoofY(x, z2) - 0.34, z2)
        );
      }
    }

    // Continuous wall-line tie beams (三道随生起起翘的柱头枋 — cleanly seated across all 7 bays with zero outer-bay drift!)
    for (const yOff of [0.5, 0.9, 1.32]) {
      for (let ix = 0; ix < X_COLS.length - 1; ix++) {
        const x1 = X_COLS[ix];
        const x2 = X_COLS[ix + 1];
        const xm = (x1 + x2) / 2;
        const len = x2 - x1 + 0.16;
        for (const z of [Z_COLS[0], Z_COLS[4]]) {
          const yAvg = EAVE_TOP_BASE + (shengQi(x1, z) + shengQi(x2, z)) / 2 + yOff;
          beamInst.add([xm, yAvg, z], [len, 0.22, 0.23]);
        }
      }
      for (let iz = 0; iz < Z_COLS.length - 1; iz++) {
        const z1 = Z_COLS[iz];
        const z2 = Z_COLS[iz + 1];
        const zm = (z1 + z2) / 2;
        const len = z2 - z1 + 0.16;
        for (const x of [X_COLS[0], X_COLS[7]]) {
          const yAvg = EAVE_TOP_BASE + (shengQi(x, z1) + shengQi(x, z2)) / 2 + yOff;
          beamInst.add([x, yAvg, zm], [0.23, 0.22, len]);
        }
      }
    }

    // Authentic Tang 拱眼壁 + Attic Eave Seal Wall (recessed 0.12m plaster wall rising seamlessly into wooden 望板!)
    // Thickness 0.12m (±0.06m) stays strictly recessed 5-8cm INSIDE all 阑额/柱头枋/慢拱 -> ZERO Z-fighting & ZERO under-eave attic light leaks!
    for (const zWall of [Z_COLS[4], Z_COLS[0]]) {
      const gybLong = new THREE.Mesh(
        trackGeom(createCurvedTopWallGeometry('x', zWall, -16.96, 16.96, EAVE_TOP_BASE - 0.02, 0.12)),
        palette.plasterWall
      );
      gybLong.castShadow = true;
      gybLong.receiveShadow = true;
      g.add(gybLong);
    }
    for (const xWall of [X_COLS[7], X_COLS[0]]) {
      const gybSide = new THREE.Mesh(
        trackGeom(createCurvedTopWallGeometry('z', xWall, -8.8, 8.8, EAVE_TOP_BASE - 0.02, 0.12)),
        palette.plasterWall
      );
      gybSide.castShadow = true;
      gybSide.receiveShadow = true;
      g.add(gybSide);
    }

    // Inner Sanctuary 5-Puzuo Bracket Sets (内槽金柱斗拱) atop all 12 inner 金柱 so indoor upward views look complete!
    for (let ix = 1; ix <= 6; ix++) {
      for (const zIn of [Z_COLS[1], Z_COLS[3]]) {
        const yIn = EAVE_TOP_BASE + 0.54;
        const xIn = X_COLS[ix];
        douInst.add([xIn, yIn + 0.16, zIn], [0.58, 0.32, 0.58]);
        gongInst.add([xIn, yIn + 0.38, zIn], [1.45, 0.24, 0.22]);
        gongInst.add([xIn, yIn + 0.4, zIn], [1.45, 0.24, 0.22], [0, Math.PI / 2, 0]);
        douInst.add([xIn - 0.54, yIn + 0.54, zIn], [0.22, 0.15, 0.22]);
        douInst.add([xIn + 0.54, yIn + 0.54, zIn], [0.22, 0.15, 0.22]);
        douInst.add([xIn, yIn + 0.54, zIn - 0.54], [0.22, 0.15, 0.22]);
        douInst.add([xIn, yIn + 0.54, zIn + 0.54], [0.22, 0.15, 0.22]);
        gongInst.add([xIn, yIn + 0.72, zIn], [2.0, 0.24, 0.22]);
        gongInst.add([xIn, yIn + 0.74, zIn], [2.0, 0.24, 0.22], [0, Math.PI / 2, 0]);
      }
    }

    g.add(douInst.build(douG, palette.dougongTimber));
    g.add(gongInst.build(gongG, palette.dougongTimber));
    g.add(angInst.build(angG, palette.interiorPine)); // weathered lighter timber accent on razor-sharp 批竹下昂 beaks!
    g.add(beamInst.build(boxG, palette.dougongTimber)); // authentic weathered aged-wood 撩檐枋 & 柱头枋 matching Foguang Temple!
    partCount += douInst.count + gongInst.count + angInst.count + beamInst.count;
  }

  // =========================================================================
  // LAYER 4: TANG COFFERED CEILING (平闇格子天花板与佛坛藻井)
  // Positioned right above 明栿月梁 & inner brackets, sealing the hall below the hidden 草栿 attic!
  // =========================================================================
  {
    const g = layers.ceiling;
    const ceilingY = EAVE_TOP_BASE + 1.94; // ~8.04m, cleanly above 明栿月梁 (max 7.74m) and below 草栿 (min 8.60m)!
    const gridInst = new InstanceCollector();
    const trimGoldInst = new InstanceCollector();

    // Main recessed timber ceiling backing panels (天花板背板 — tightly sealed to outer 拱眼壁!)
    const ceilingBoard = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(33.9, 0.1, 17.6)),
      palette.interiorPine
    );
    ceilingBoard.position.set(0, ceilingY + 0.09, 0);
    ceilingBoard.receiveShadow = true;
    ceilingBoard.castShadow = true;
    g.add(ceilingBoard);

    // Dense Tang 平闇 coffer lattice ribs (支条: dividing the 33.3m × 16.95m ceiling into square coffers!)
    const gridColsX = 28; // 4 coffers per bay across 7 bays!
    const gridRowsZ = 14;
    const minX = -16.65;
    const maxX = 16.65;
    const minZ = -8.45;
    const maxZ = 8.45;

    for (let i = 0; i <= gridColsX; i++) {
      const gx = minX + (i / gridColsX) * (maxX - minX);
      const isMajor = i % 4 === 0;
      gridInst.add(
        [gx, ceilingY, 0],
        [isMajor ? 0.16 : 0.09, isMajor ? 0.16 : 0.11, maxZ - minZ]
      );
    }
    for (let j = 0; j <= gridRowsZ; j++) {
      const gz = minZ + (j / gridRowsZ) * (maxZ - minZ);
      const isMajor = j === 0 || j === gridRowsZ || j === 4 || j === 10;
      gridInst.add(
        [0, ceilingY, gz],
        [maxX - minX, isMajor ? 0.16 : 0.11, isMajor ? 0.16 : 0.09]
      );
    }

    // Raised & stepped central Buddha Altar Caisson (明间佛坛上方藻井 — subtle octagonal-in-square coffer!)
    const caissonX = 0;
    const caissonZ = -1.6;
    const caissonFrame = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(4.4, 0.24, 4.4)),
      palette.crimsonLacquer
    );
    caissonFrame.position.set(caissonX, ceilingY + 0.02, caissonZ);
    g.add(caissonFrame);

    const caissonRecess = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(3.5, 0.28, 3.5)),
      palette.dougongTimber
    );
    caissonRecess.position.set(caissonX, ceilingY + 0.16, caissonZ);
    g.add(caissonRecess);

    // Gilded square & 45°-rotated inner caisson ribs (斗八藻井叠涩)
    for (const ang of [0, Math.PI / 4]) {
      for (const side of [-1, 1]) {
        const sLen = ang === 0 ? 3.2 : 2.35;
        const off = ang === 0 ? 1.55 : 1.12;
        const m1 = new THREE.Matrix4().compose(
          new THREE.Vector3(caissonX, ceilingY + (ang === 0 ? -0.02 : 0.06), caissonZ),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ang, 0)),
          new THREE.Vector3(1, 1, 1)
        );
        trimGoldInst.addMat(
          m1.clone().multiply(
            new THREE.Matrix4().compose(
              new THREE.Vector3(0, 0, side * off),
              new THREE.Quaternion(),
              new THREE.Vector3(sLen, 0.08, 0.1)
            )
          )
        );
        trimGoldInst.addMat(
          m1.clone().multiply(
            new THREE.Matrix4().compose(
              new THREE.Vector3(side * off, 0, 0),
              new THREE.Quaternion(),
              new THREE.Vector3(0.1, 0.08, sLen)
            )
          )
        );
      }
    }

    g.add(gridInst.build(boxG, palette.crimsonLacquer, false, true));
    g.add(trimGoldInst.build(boxG, palette.gildedBronze, false, false));
    partCount += gridInst.count + trimGoldInst.count + 3;
  }

  // =========================================================================
  // LAYER 4: INTERIOR TIMBER TRUSS (明栿月梁、草栿、平梁、驼峰与唐代人字大叉手)
  // =========================================================================
  {
    const g = layers.truss;
    const pineBoxInst = new InstanceCollector();
    const pineCylInst = new InstanceCollector();

    // Shared Crescent Beam (月梁) geometries
    const mainMoonBeamG = trackGeom(createCrescentBeamGeometry(8.9, 0.58, 0.36)); // 四椽栿
    const aisleMoonBeamG = trackGeom(createCrescentBeamGeometry(4.6, 0.44, 0.3)); // 乳栿
    const pingLiangG = trackGeom(createCrescentBeamGeometry(4.5, 0.42, 0.28)); // 平梁

    // 6 Interior Transverse Timber Bents (ix = 1..6)
    // Authentic Tang Wudian hip-roof framing:
    // - Outer hip bents (ix = 1, 6 at x = ±12.3) sit below the sloping hip gables, so they carry 四椽栿 & 乳栿 only (NO tall 叉手!).
    // - Inner 4 main-ridge bents (ix = 2..5 at x = ±7.35, ±2.5) carry the full 草栿, 驼峰, 平梁 & 人字大叉手 up to the ridge purlin!
    for (let ix = 1; ix <= 6; ix++) {
      const x = X_COLS[ix];
      const underMainRidge = ix >= 2 && ix <= 5;

      // 1. Main hall 四椽栿 (curved crescent beam resting atop inner 5-puzuo brackets, cleanly below 平闇 ceiling!)
      const mb = new THREE.Mesh(mainMoonBeamG, palette.interiorPine);
      mb.position.set(x, EAVE_TOP_BASE + 0.8, 0);
      mb.rotation.y = Math.PI / 2;
      mb.castShadow = true;
      g.add(mb);

      // 2. Front & back outer aisle 乳栿 (crescent beams cleanly below 平闇 ceiling!)
      for (const zMid of [-6.62, 6.62]) {
        const ab = new THREE.Mesh(aisleMoonBeamG, palette.interiorPine);
        ab.position.set(x, EAVE_TOP_BASE + 0.78, zMid);
        ab.rotation.y = Math.PI / 2;
        ab.castShadow = true;
        g.add(ab);
      }

      if (underMainRidge) {
        // 3. Upper 草栿 (hidden Tang structural beam resting cleanly ABOVE 平闇 ceiling!)
        pineBoxInst.add([x, EAVE_TOP_BASE + 2.72, 0], [0.34, 0.44, 8.4]);

        // 4. 驼峰 (Camel-hump blocks supporting 平梁)
        pineBoxInst.add([x, EAVE_TOP_BASE + 3.22, -2.05], [0.32, 0.66, 0.72]);
        pineBoxInst.add([x, EAVE_TOP_BASE + 3.22, 2.05], [0.32, 0.66, 0.72]);

        // 5. 平梁 (Upper tie beam)
        const pl = new THREE.Mesh(pingLiangG, palette.interiorPine);
        pl.position.set(x, EAVE_TOP_BASE + 3.62, 0);
        pl.rotation.y = Math.PI / 2;
        g.add(pl);

        // 6. Authentic Tang 人字大叉手 (Diagonal inverted-V struts cradling ridge purlin — NO vertical kingpost!)
        for (const side of [-1, 1]) {
          pineBoxInst.add(
            [x, EAVE_TOP_BASE + 5.25, side * 1.08],
            [0.24, 2.85, 0.24],
            [side * -0.68, 0, 0]
          );
        }

        // 7. 托脚 (Diagonal lower purlin struts)
        for (const side of [-1, 1]) {
          pineBoxInst.add(
            [x, EAVE_TOP_BASE + 3.65, side * 3.15],
            [0.2, 2.05, 0.2],
            [side * -0.78, 0, 0]
          );
        }
      }
    }

    // Longitudinal Purlins (脊槠, 上平槠, 下平槠 — trimmed strictly within the concave hip envelope!)
    const ridgePurlinY = RIDGE_Y - 0.96;
    pineCylInst.add([0, ridgePurlinY, 0], [0.4, RIDGE_HALF_X * 2 + 0.4, 0.4], [0, 0, Math.PI / 2]);

    for (const side of [-1, 1]) {
      // 上平槠
      pineCylInst.add([0, EAVE_TOP_BASE + 4.05, side * 2.15], [0.34, 19.2, 0.34], [0, 0, Math.PI / 2]);
      // 下平槠
      pineCylInst.add([0, EAVE_TOP_BASE + 2.65, side * 4.45], [0.36, 25.0, 0.36], [0, 0, Math.PI / 2]);
      // 内槽顺梁 (inner ring longitudinal tie beam)
      pineBoxInst.add([0, EAVE_TOP_BASE + 0.85, side * 4.415], [24.6, 0.4, 0.32]);
    }

    // 4 Corner Hip Rafters (老角梁 + 仔角梁 — crisp solid rectangular curved timber tucked tightly against wooden 望板!)
    const hipEnds: Array<[number, number]> = [
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ];
    for (const [sx, sz] of hipEnds) {
      const hipMesh = new THREE.Mesh(
        trackGeom(createCurvedHipBeamGeometry(sx, sz)),
        palette.interiorPine
      );
      hipMesh.castShadow = true;
      hipMesh.receiveShadow = true;
      g.add(hipMesh);
    }

    g.add(pineBoxInst.build(boxG, palette.interiorPine));
    g.add(pineCylInst.build(cylG, palette.interiorPine));
    partCount += pineBoxInst.count + pineCylInst.count + 18;
  }

  // =========================================================================
  // LAYER 5: CONCAVE TANG WUDIAN ROOF, 3D TILE RIBS, RAFTERS & CHIWEI FINIALS
  // =========================================================================
  {
    const g = layers.roof;

    // 1. Watertight 3-Part Solid Curved Roof Slab: Grey Tile Bed + Warm Wooden 望板 Soffit + 4-Side 连檐 Fascia!
    const { topGeom, soffitGeom, fasciaGeom } = createWudianRoofParts();
    const roofTop = new THREE.Mesh(trackGeom(topGeom), palette.clayTile);
    roofTop.castShadow = true;
    roofTop.receiveShadow = true;
    g.add(roofTop);

    const roofSoffit = new THREE.Mesh(trackGeom(soffitGeom), palette.interiorPine);
    roofSoffit.receiveShadow = true;
    g.add(roofSoffit);

    const roofFascia = new THREE.Mesh(trackGeom(fasciaGeom), palette.dougongTimber);
    roofFascia.castShadow = true;
    roofFascia.receiveShadow = true;
    g.add(roofFascia);

    // 3. Instanced 3D Semicircular Tile Ribs (筒瓦垄) + Circular Eave Tile Caps (瓦当)
    const ribInst = new InstanceCollector();
    const wadangInst = new InstanceCollector();

    const addRoofRibSegment = (p1: THREE.Vector3, p2: THREE.Vector3, radius = 0.085) => {
      const mid = p1.clone().add(p2).multiplyScalar(0.5);
      const dir = p2.clone().sub(p1);
      const len = dir.length();
      if (len < 0.05) return;
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      const m = new THREE.Matrix4().compose(mid, q, new THREE.Vector3(radius * 2, len + 0.06, radius * 2));
      ribInst.addMat(m);
    };

    // Front (+Z) & Back (-Z) roof tile ribs
    const tileSpacing = 0.72;
    const ribSteps = 6;
    for (let x = -ROOF_HALF_X + 0.45; x <= ROOF_HALF_X - 0.45; x += tileSpacing) {
      for (const sz of [-1, 1]) {
        const ax = Math.abs(x);
        const zStart =
          ax <= RIDGE_HALF_X
            ? 0.16
            : ((ax - RIDGE_HALF_X) / (ROOF_HALF_X - RIDGE_HALF_X)) * ROOF_HALF_Z + 0.06;
        const zEnd = ROOF_HALF_Z;
        if (zEnd - zStart < 0.3) continue;

        for (let k = 0; k < ribSteps; k++) {
          const za = (zStart + ((zEnd - zStart) * k) / ribSteps) * sz;
          const zb = (zStart + ((zEnd - zStart) * (k + 1)) / ribSteps) * sz;
          const p1 = new THREE.Vector3(x, wudianRoofY(x, za) + 0.05, za);
          const p2 = new THREE.Vector3(x, wudianRoofY(x, zb) + 0.05, zb);
          addRoofRibSegment(p1, p2);
        }

        // Circular 瓦当 cap flush at eave edge!
        const ye = wudianRoofY(x, zEnd * sz) + 0.04;
        wadangInst.add([x, ye, zEnd * sz], [0.18, 0.08, 0.18], [Math.PI / 2, 0, 0]);
      }
    }

    // Left (-X) & Right (+X) gable hip tile ribs
    for (let z = -ROOF_HALF_Z + 0.55; z <= ROOF_HALF_Z - 0.55; z += tileSpacing) {
      for (const sx of [-1, 1]) {
        const az = Math.abs(z);
        const xStart = RIDGE_HALF_X + (az / ROOF_HALF_Z) * (ROOF_HALF_X - RIDGE_HALF_X) + 0.06;
        const xEnd = ROOF_HALF_X;
        if (xEnd - xStart < 0.3) continue;

        for (let k = 0; k < 5; k++) {
          const xa = (xStart + ((xEnd - xStart) * k) / 5) * sx;
          const xb = (xStart + ((xEnd - xStart) * (k + 1)) / 5) * sx;
          const p1 = new THREE.Vector3(xa, wudianRoofY(xa, z) + 0.05, z);
          const p2 = new THREE.Vector3(xb, wudianRoofY(xb, z) + 0.05, z);
          addRoofRibSegment(p1, p2);
        }
        const ye = wudianRoofY(xEnd * sx, z) + 0.04;
        wadangInst.add([xEnd * sx, ye, z], [0.18, 0.08, 0.18], [0, 0, Math.PI / 2]);
      }
    }

    // 4. Authentic Tang Double-Layer Exposed Eave Rafters: Dense Round 檐椽 + Outer Square 飞椽 (飞子)!
    // Just like the real Foguang Temple photo: round 檐椽 rest on 撩檐枋, and square 飞椽 sit right atop them projecting cleanly to the eave tip!
    const rafterInst = new InstanceCollector();
    const flyingRafterInst = new InstanceCollector();
    const rafterSpacing = 0.36;

    const addRafterSeg = (
      collector: InstanceCollector,
      p1: THREE.Vector3,
      p2: THREE.Vector3,
      thicknessX: number,
      thicknessZ: number
    ) => {
      const mid = p1.clone().add(p2).multiplyScalar(0.5);
      const dir = p2.clone().sub(p1);
      const len = dir.length();
      if (len < 0.04) return;
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      collector.addMat(new THREE.Matrix4().compose(mid, q, new THREE.Vector3(thicknessX, len + 0.02, thicknessZ)));
    };

    // Front (+Z) & Back (-Z) double-layer rafters
    for (let x = -ROOF_HALF_X + 0.34; x <= ROOF_HALF_X - 0.34; x += rafterSpacing) {
      for (const sz of [-1, 1]) {
        const ax = Math.abs(x);
        const hipDiagZ =
          ax <= RIDGE_HALF_X
            ? 8.8
            : Math.max(8.8, ((ax - RIDGE_HALF_X) / (ROOF_HALF_X - RIDGE_HALF_X)) * ROOF_HALF_Z);

        // Lower layer: Round 檐椽 (stopping cleanly at 飞椽 step ~0.58m inside eave tip!)
        const zEaveOut = ROOF_HALF_Z - 0.56;
        if (zEaveOut - hipDiagZ >= 0.2) {
          const segs = Math.max(1, Math.ceil((zEaveOut - hipDiagZ) / 1.0));
          for (let k = 0; k < segs; k++) {
            const za = (hipDiagZ + ((zEaveOut - hipDiagZ) * k) / segs) * sz;
            const zb = (hipDiagZ + ((zEaveOut - hipDiagZ) * (k + 1)) / segs) * sz;
            addRafterSeg(
              rafterInst,
              new THREE.Vector3(x, wudianRoofY(x, za) - 0.255, za),
              new THREE.Vector3(x, wudianRoofY(x, zb) - 0.255, zb),
              0.095,
              0.095
            );
          }
        }

        // Upper outer layer: Exposed Square 飞椽 (飞子) projecting right to the eave tip directly beneath 连檐!
        const zFlyIn = Math.max(hipDiagZ, ROOF_HALF_Z - 1.55);
        const zFlyOut = ROOF_HALF_Z - 0.02;
        if (zFlyOut - zFlyIn >= 0.2) {
          const segs = Math.max(1, Math.ceil((zFlyOut - zFlyIn) / 0.85));
          for (let k = 0; k < segs; k++) {
            const za = (zFlyIn + ((zFlyOut - zFlyIn) * k) / segs) * sz;
            const zb = (zFlyIn + ((zFlyOut - zFlyIn) * (k + 1)) / segs) * sz;
            addRafterSeg(
              flyingRafterInst,
              new THREE.Vector3(x, wudianRoofY(x, za) - 0.165, za),
              new THREE.Vector3(x, wudianRoofY(x, zb) - 0.165, zb),
              0.088,
              0.092
            );
          }
        }
      }
    }

    // East (+X) & West (-X) gable double-layer rafters
    for (let z = -ROOF_HALF_Z + 0.34; z <= ROOF_HALF_Z - 0.34; z += rafterSpacing) {
      for (const sx of [-1, 1]) {
        const az = Math.abs(z);
        const hipDiagX = Math.max(
          16.95,
          RIDGE_HALF_X + (az / ROOF_HALF_Z) * (ROOF_HALF_X - RIDGE_HALF_X)
        );

        const xEaveOut = ROOF_HALF_X - 0.56;
        if (xEaveOut - hipDiagX >= 0.2) {
          const segs = Math.max(1, Math.ceil((xEaveOut - hipDiagX) / 1.0));
          for (let k = 0; k < segs; k++) {
            const xa = (hipDiagX + ((xEaveOut - hipDiagX) * k) / segs) * sx;
            const xb = (hipDiagX + ((xEaveOut - hipDiagX) * (k + 1)) / segs) * sx;
            addRafterSeg(
              rafterInst,
              new THREE.Vector3(xa, wudianRoofY(xa, z) - 0.255, z),
              new THREE.Vector3(xb, wudianRoofY(xb, z) - 0.255, z),
              0.095,
              0.095
            );
          }
        }

        const xFlyIn = Math.max(hipDiagX, ROOF_HALF_X - 1.55);
        const xFlyOut = ROOF_HALF_X - 0.02;
        if (xFlyOut - xFlyIn >= 0.2) {
          const segs = Math.max(1, Math.ceil((xFlyOut - xFlyIn) / 0.85));
          for (let k = 0; k < segs; k++) {
            const xa = (xFlyIn + ((xFlyOut - xFlyIn) * k) / segs) * sx;
            const xb = (xFlyIn + ((xFlyOut - xFlyIn) * (k + 1)) / segs) * sx;
            addRafterSeg(
              flyingRafterInst,
              new THREE.Vector3(xa, wudianRoofY(xa, z) - 0.165, z),
              new THREE.Vector3(xb, wudianRoofY(xb, z) - 0.165, z),
              0.088,
              0.092
            );
          }
        }
      }
    }

    // 5. Main Ridge (正脊) + 4 Curved Hip Ridges (垂脊) + Sculpted Tang 鸱尾 (Chiwei Finials)!
    const mainRidge = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(RIDGE_HALF_X * 2 + 0.35, 0.62, 0.44)),
      palette.ridgeTile
    );
    mainRidge.position.set(0, RIDGE_Y + 0.26, 0);
    mainRidge.castShadow = true;
    g.add(mainRidge);

    // Ridge crest cap
    const ridgeCap = new THREE.Mesh(
      trackGeom(new THREE.BoxGeometry(RIDGE_HALF_X * 2 + 0.5, 0.16, 0.52)),
      palette.ridgeTile
    );
    ridgeCap.position.set(0, RIDGE_Y + 0.6, 0);
    g.add(ridgeCap);

    // Sculpted Tang 鸱尾 (Owl-tail finials facing inward at both ends of 正脊!)
    const chiweiG = trackGeom(createTangChiweiGeometry());
    for (const sx of [-1, 1]) {
      const cw = new THREE.Mesh(chiweiG, palette.ridgeTile);
      cw.position.set(sx * (RIDGE_HALF_X + 0.05), RIDGE_Y + 0.18, 0);
      cw.rotation.y = sx > 0 ? 0 : Math.PI;
      cw.castShadow = true;
      g.add(cw);
    }

    // 4 Curved Hip Ridges (垂脊) with solid closed end-caps (垂脊封头/套兽) & sculpted 蹲兽 guardian beasts!
    const beastInst = new InstanceCollector();
    const beastG = trackGeom(createRidgeBeastGeometry());
    const hipCapG = trackGeom(new THREE.SphereGeometry(0.22, 12, 10));
    const hipSigns: Array<[number, number]> = [
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ];
    for (const [sx, sz] of hipSigns) {
      const pts: THREE.Vector3[] = [];
      const steps = 20;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const hx = sx * (RIDGE_HALF_X + t * (ROOF_HALF_X - 0.08 - RIDGE_HALF_X));
        const hz = sz * (t * (ROOF_HALF_Z - 0.08));
        const hy = wudianRoofY(hx, hz) + 0.19;
        pts.push(new THREE.Vector3(hx, hy, hz));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const tube = new THREE.Mesh(
        trackGeom(new THREE.TubeGeometry(curve, 24, 0.2, 8, false)),
        palette.ridgeTile
      );
      tube.castShadow = true;
      g.add(tube);

      // Solid closed end-cap (垂脊封头/套兽) sealing the outer tip of the tube!
      const tipPt = pts[pts.length - 1];
      const cap = new THREE.Mesh(hipCapG, palette.ridgeTile);
      cap.position.copy(tipPt);
      cap.scale.set(1.05, 1.0, 1.05);
      g.add(cap);

      // Sculpted 仙人 & 蹲兽 (ridge corner figurines along the upturned hip tip)
      const hipYaw = Math.atan2(sx, sz) + Math.PI / 2;
      for (let b = 0; b < 4; b++) {
        const pt = curve.getPoint(0.94 - b * 0.055);
        const sc = 0.36 - b * 0.03;
        beastInst.add([pt.x, pt.y + 0.16, pt.z], [sc, sc * 1.05, sc * 0.72], [0, hipYaw, 0]);
      }
    }

    g.add(ribInst.build(cylG, palette.clayTile, false, true));
    g.add(wadangInst.build(cylG, palette.ridgeTile, false, false));
    g.add(rafterInst.build(cylG, palette.dougongTimber, false, false));
    g.add(flyingRafterInst.build(boxG, palette.interiorPine, false, false));
    g.add(beastInst.build(beastG, palette.ridgeTile));
    partCount += ribInst.count + wadangInst.count + rafterInst.count + flyingRafterInst.count + beastInst.count + 10;
  }

  // Subtle courtyard ground plane so cast shadows ground the monument beautifully
  const ground = new THREE.Mesh(
    trackGeom(new THREE.CircleGeometry(36, 48)),
    palette.courtyardStone
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.01;
  ground.receiveShadow = true;
  layers.podium.add(ground);

  const baseOffsets: Record<ArchLayerKey, number> = {
    podium: 0,
    columns: 0,
    dougong: 0,
    ceiling: 0,
    truss: 0,
    roof: 0,
  };

  // Smooth museum exploded-view vertical lift distances (meters at 100% exploded)
  const explodeDistances: Record<ArchLayerKey, number> = {
    podium: 0,
    columns: 2.0,
    dougong: 5.2,
    ceiling: 8.6,
    truss: 12.2,
    roof: 17.2,
  };

  return {
    root,
    layers,
    baseOffsets,
    explodeDistances,
    partCount,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
    },
  };
}

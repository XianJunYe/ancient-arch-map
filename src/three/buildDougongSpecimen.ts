import * as THREE from 'three';

export type DougongRole = 'dou' | 'transverse-gong' | 'huagong' | 'xiaang' | 'fang';

export interface DougongStepInfo {
  step: number;
  title: string;
  parts: string;
  desc: string;
}

export const DOUGONG_STEPS: DougongStepInfo[] = [
  {
    step: 1,
    title: '第 1 步 · 柱头、阑额与大栌斗',
    parts: '柱头 · 阑额（无普拍枋）· 栌斗',
    desc: '佛光寺严格遵循晚唐形制：无普拍枋，巨大的方形栌斗直接坐于粗壮阑额之上，撑起整朵七铺作。',
  },
  {
    step: 2,
    title: '第 2 步 · 泥道拱与第一跳华拱（偷心造）',
    parts: '泥道拱 · 第一跳华拱 · 交互斗',
    desc: '佛光寺标志性「偷心造」：第一跳华拱前端只放交互斗，不设横向瓜子拱，结构极其利落疏朗。',
  },
  {
    step: 3,
    title: '第 3 步 · 第二跳华拱（双抄偷心）',
    parts: '泥道慢拱 · 柱头枋 · 第二跳华拱 · 交互斗',
    desc: '沿出檐方向叠出第二跳华拱形成「双抄」，外跳端同样保持偷心造不加横拱，柱中线仅由泥道慢拱与柱头枋拉结。',
  },
  {
    step: 4,
    title: '第 4 步 · 第一跳批竹下昂',
    parts: '柱头枋 · 第一跳批竹下昂 · 交互斗',
    desc: '唐代大木作灵魂：斜向探出如削竹般锋利的「批竹下昂」，利用杠杆将深远屋檐荷载向殿内梁架平衡传递。',
  },
  {
    step: 5,
    title: '第 5 步 · 第二跳批竹下昂（双下昂）',
    parts: '柱头枋 · 第二跳批竹下昂 · 交互斗',
    desc: '再叠出第二根更长的斜出批竹下昂形成「双下昂」，整朵铺作向外探出逾 2 米，承托近 4 米大唐深远出檐。',
  },
  {
    step: 6,
    title: '第 6 步 · 令拱、耍头、替木与撩檐枋收顶',
    parts: '令拱 · 批竹耍头 · 替木 · 撩檐枋',
    desc: '仅在最外一跳端部横架宽大令拱与耍头，经替木托举贯通全殿的撩檐枋，再向上承接双层檐椽与飞椽。',
  },
];

export const DOUGONG_ROLE_LEGEND: Array<{ role: DougongRole; label: string; color: string }> = [
  { role: 'dou', label: '斗（栌斗 / 交互斗 / 散斗）', color: '#f5b942' },
  { role: 'huagong', label: '双抄华拱（偷心造纵向出跳）', color: '#4ea8de' },
  { role: 'xiaang', label: '双批竹下昂与耍头（斜出杠杆）', color: '#4ad69d' },
  { role: 'transverse-gong', label: '横拱（泥道拱 / 泥道慢拱 / 最外令拱）', color: '#e06354' },
  { role: 'fang', label: '长枋（阑额 / 柱头枋 / 撩檐枋）', color: '#b5a898' },
];

interface SpecimenPart {
  mesh: THREE.Mesh;
  role: DougongRole;
  step: number; // 1..6
  basePos: THREE.Vector3;
  explodeVec: THREE.Vector3;
}

export interface BuiltDougongSpecimen {
  root: THREE.Group;
  setProgress: (maxStep: number, explode: number) => void;
  setColorCoded: (coded: boolean, showEdges: boolean) => void;
  partCount: number;
  dispose: () => void;
}

// High-detail beveled Tang 斗 (cap block with clear 幽/耳/平/欹 facets)
function createDetailedDouGeometry(): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.32, 0.0),
    new THREE.Vector2(0.47, 0.44),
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

// Curved Tang 拱 with carved boat-shaped 卷杀 ends
function createDetailedGongGeometry(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.5, 0.5);
  s.lineTo(0.5, 0.5);
  s.lineTo(0.5, 0.14);
  s.quadraticCurveTo(0.46, -0.34, 0.28, -0.5);
  s.lineTo(-0.28, -0.5);
  s.quadraticCurveTo(-0.46, -0.34, -0.5, 0.14);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth: 1.0,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.022,
    bevelSegments: 2,
  });
  g.translate(0, 0, -0.5);
  g.computeVertexNormals();
  return g;
}

// Authentic Tang 批竹昂 (razor-sharp diagonally sliced bamboo-beak profile!)
function createDetailedAngGeometry(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.5, 0.5);
  s.lineTo(0.18, 0.5);
  s.lineTo(0.54, -0.34);
  s.lineTo(0.46, -0.5);
  s.lineTo(-0.5, -0.5);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth: 1.0,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  g.translate(0, 0, -0.5);
  g.computeVertexNormals();
  return g;
}

export function buildDougongSpecimen(): BuiltDougongSpecimen {
  const root = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const edgeLines: THREE.LineSegments[] = [];
  const parts: SpecimenPart[] = [];

  const trackG = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackM = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // Scale specimen 2.6× larger than 1m units so it feels huge & crisp on the studio turntable!
  const S = 2.6;
  const boxG = trackG(new THREE.BoxGeometry(1, 1, 1));
  const cylG = trackG(new THREE.CylinderGeometry(0.5, 0.52, 1, 24));
  const douG = trackG(createDetailedDouGeometry());
  const gongG = trackG(createDetailedGongGeometry());
  const angG = trackG(createDetailedAngGeometry());

  const codedMats: Record<DougongRole, THREE.MeshStandardMaterial> = {
    dou: trackM(new THREE.MeshStandardMaterial({ color: '#f5b942', roughness: 0.42, metalness: 0.08 })),
    'transverse-gong': trackM(new THREE.MeshStandardMaterial({ color: '#df5c4d', roughness: 0.48, metalness: 0.04 })),
    huagong: trackM(new THREE.MeshStandardMaterial({ color: '#4ea8de', roughness: 0.46, metalness: 0.05 })),
    xiaang: trackM(new THREE.MeshStandardMaterial({ color: '#45cfa0', roughness: 0.46, metalness: 0.05 })),
    fang: trackM(new THREE.MeshStandardMaterial({ color: '#c4b8a8', roughness: 0.62, metalness: 0.02 })),
  };

  const realisticMats: Record<DougongRole, THREE.MeshStandardMaterial> = {
    dou: trackM(new THREE.MeshStandardMaterial({ color: '#635142', roughness: 0.78, metalness: 0.02 })),
    'transverse-gong': trackM(new THREE.MeshStandardMaterial({ color: '#584739', roughness: 0.78, metalness: 0.02 })),
    huagong: trackM(new THREE.MeshStandardMaterial({ color: '#6b5746', roughness: 0.76, metalness: 0.02 })),
    xiaang: trackM(new THREE.MeshStandardMaterial({ color: '#7c6752', roughness: 0.74, metalness: 0.02 })),
    fang: trackM(new THREE.MeshStandardMaterial({ color: '#514134', roughness: 0.8, metalness: 0.02 })),
  };

  const edgeMat = trackM(
    new THREE.LineBasicMaterial({ color: '#14110f', transparent: true, opacity: 0.72 })
  );

  // Subtle turntable pedestal ring
  const plinth = new THREE.Mesh(
    trackG(new THREE.CylinderGeometry(5.6, 5.9, 0.28, 48)),
    trackM(new THREE.MeshStandardMaterial({ color: '#24211d', roughness: 0.85, metalness: 0.08 }))
  );
  plinth.position.set(0, -1.65 * S, 0.9 * S);
  plinth.receiveShadow = true;
  root.add(plinth);

  const addPart = (
    geom: THREE.BufferGeometry,
    role: DougongRole,
    step: number,
    pos: [number, number, number],
    scale: [number, number, number],
    rot: [number, number, number] = [0, 0, 0],
    extraOutZ = 0
  ) => {
    const mesh = new THREE.Mesh(geom, codedMats[role]);
    const bp = new THREE.Vector3(pos[0] * S, pos[1] * S, pos[2] * S);
    mesh.position.copy(bp);
    mesh.scale.set(scale[0] * S, scale[1] * S, scale[2] * S);
    mesh.rotation.set(rot[0], rot[1], rot[2]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    // Architectural crisp ink edge lines so every bevel, mortise & arch reads instantly!
    const eg = trackG(new THREE.EdgesGeometry(geom, 24));
    const lines = new THREE.LineSegments(eg, edgeMat);
    mesh.add(lines);
    edgeLines.push(lines);

    // Explode vector lifts each step cleanly upward + pushes outward jumps slightly along +Z
    const liftY = (step - 1) * 0.62 * S;
    const pushZ = (pos[2] * 0.35 + extraOutZ) * S;
    parts.push({
      mesh,
      role,
      step,
      basePos: bp,
      explodeVec: new THREE.Vector3(0, liftY, pushZ),
    });
    root.add(mesh);
  };

  // ── STEP 1: Column Stub + 阑额 (Lintel, NO 普拍枋!) + Monumental 栌斗 ──
  addPart(cylG, 'fang', 1, [0, -0.88, 0], [0.58, 1.5, 0.58]);
  addPart(boxG, 'fang', 1, [0, -0.24, 0], [2.8, 0.44, 0.28]);
  addPart(douG, 'dou', 1, [0, 0.18, 0], [0.64, 0.36, 0.64]);

  // ── STEP 2: Tier 1 — 泥道拱 (wall line) + 1st 华拱 (bold bare 偷心造 cantilever!) ──
  addPart(gongG, 'transverse-gong', 2, [0, 0.47, 0], [1.44, 0.26, 0.23]);
  addPart(gongG, 'huagong', 2, [0, 0.47, 0.08], [1.38, 0.27, 0.24], [0, Math.PI / 2, 0]);
  addPart(douG, 'dou', 2, [-0.54, 0.65, 0], [0.22, 0.16, 0.22]);
  addPart(douG, 'dou', 2, [0.54, 0.65, 0], [0.22, 0.16, 0.22]);
  addPart(douG, 'dou', 2, [0, 0.65, 0.58], [0.26, 0.16, 0.26]);
  addPart(douG, 'dou', 2, [0, 0.65, -0.48], [0.24, 0.16, 0.24]);

  // ── STEP 3: Tier 2 — 泥道慢拱 + 柱头枋#1 + 2nd 华拱 (双抄偷心造, NO transverse 瓜子拱!) ──
  addPart(gongG, 'transverse-gong', 3, [0, 0.84, 0], [2.1, 0.26, 0.23]);
  addPart(boxG, 'fang', 3, [0, 0.84, 0], [2.4, 0.24, 0.24]);
  addPart(gongG, 'huagong', 3, [0, 0.84, 0.36], [1.96, 0.27, 0.24], [0, Math.PI / 2, 0]);
  addPart(douG, 'dou', 3, [-0.88, 1.02, 0], [0.22, 0.16, 0.22]);
  addPart(douG, 'dou', 3, [0.88, 1.02, 0], [0.22, 0.16, 0.22]);
  addPart(douG, 'dou', 3, [0, 1.02, 1.12], [0.27, 0.16, 0.27]);

  // ── STEP 4: Tier 3 — 柱头枋#2 + 1st 批竹下昂 (razor-sharp diagonal chisel lever, 偷心造!) ──
  addPart(boxG, 'fang', 4, [0, 1.24, 0], [2.4, 0.24, 0.24]);
  addPart(angG, 'xiaang', 4, [0, 1.2, 0.78], [2.55, 0.27, 0.23], [0, -Math.PI / 2, 0.17], 0.12);
  addPart(douG, 'dou', 4, [0, 1.36, 1.56], [0.27, 0.16, 0.27]);

  // ── STEP 5: Tier 4 — 柱头枋#3 + 2nd 批竹下昂 (双下昂, stacked razor-sharp lever!) ──
  addPart(boxG, 'fang', 5, [0, 1.62, 0], [2.4, 0.24, 0.24]);
  addPart(angG, 'xiaang', 5, [0, 1.56, 1.12], [2.95, 0.27, 0.23], [0, -Math.PI / 2, 0.18], 0.16);
  addPart(douG, 'dou', 5, [0, 1.7, 2.02], [0.28, 0.16, 0.28]);

  // ── STEP 6: Tier 5 Top Cap — Outer 令拱 (the ONLY outer transverse gong!) + 批竹耍头 + 替木 + 撩檐枋 ──
  addPart(gongG, 'transverse-gong', 6, [0, 1.84, 2.02], [1.92, 0.25, 0.23]);
  addPart(angG, 'xiaang', 6, [0, 1.84, 2.18], [0.92, 0.22, 0.21], [0, -Math.PI / 2, 0.12], 0.22);
  addPart(douG, 'dou', 6, [-0.76, 1.98, 2.02], [0.22, 0.13, 0.22]);
  addPart(douG, 'dou', 6, [0.76, 1.98, 2.02], [0.22, 0.13, 0.22]);
  addPart(boxG, 'fang', 6, [0, 2.02, 2.02], [1.72, 0.15, 0.25]);
  addPart(boxG, 'fang', 6, [0, 2.22, 2.02], [2.8, 0.28, 0.28]);

  return {
    root,
    partCount: parts.length,
    setProgress: (maxStep: number, explode: number) => {
      for (const p of parts) {
        p.mesh.visible = p.step <= maxStep;
        p.mesh.position.copy(p.basePos).addScaledVector(p.explodeVec, explode);
      }
    },
    setColorCoded: (coded: boolean, showEdges: boolean) => {
      for (const p of parts) {
        p.mesh.material = coded ? codedMats[p.role] : realisticMats[p.role];
      }
      for (const ln of edgeLines) {
        ln.visible = showEdges;
      }
    },
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

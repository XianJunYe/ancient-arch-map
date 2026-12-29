import * as THREE from 'three';

export interface ArchMaterialPalette {
  crimsonLacquer: THREE.MeshStandardMaterial;
  dougongTimber: THREE.MeshStandardMaterial;
  interiorPine: THREE.MeshStandardMaterial;
  clayTile: THREE.MeshStandardMaterial;
  ridgeTile: THREE.MeshStandardMaterial;
  limestone: THREE.MeshStandardMaterial;
  brickPodium: THREE.MeshStandardMaterial;
  plasterWall: THREE.MeshStandardMaterial;
  gildedBronze: THREE.MeshStandardMaterial;
  darkWindowVoid: THREE.MeshStandardMaterial;
  courtyardStone: THREE.MeshStandardMaterial;
  clayMaquette: THREE.MeshStandardMaterial;
  dispose: () => void;
}

function makeCanvasTex(
  size: number,
  draw: (ctx: CanvasRenderingContext2D, s: number) => void,
  repeatX = 1,
  repeatY = 1,
  isColor = true
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  draw(ctx, size);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

// Deterministic pseudo-random helper so materials look refined and repeatable
function seeded(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function createTangMaterialPalette(): ArchMaterialPalette {
  const textures: THREE.Texture[] = [];
  const materials: THREE.Material[] = [];

  const trackTex = (t: THREE.CanvasTexture) => {
    textures.push(t);
    return t;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // 1. Aged Tang Earthy Vermilion / Cinnabar Timber (Columns, Plank Doors, Straight-Mullion Window Frames — authentic weathered 土朱红!)
  const crimsonDiff = trackTex(
    makeCanvasTex(512, (ctx, s) => {
      const rand = seeded(101);
      const grad = ctx.createLinearGradient(0, 0, s, 0);
      grad.addColorStop(0, '#7a3529');
      grad.addColorStop(0.5, '#8a3e30');
      grad.addColorStop(1, '#733126');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, s, s);
      // Fine vertical weathered timber fibers
      for (let i = 0; i < 460; i++) {
        const x = rand() * s;
        const w = 0.6 + rand() * 2.4;
        ctx.fillStyle = rand() > 0.5 ? 'rgba(38, 16, 12, 0.16)' : 'rgba(186, 114, 92, 0.09)';
        ctx.fillRect(x, 0, w, s);
      }
      // Subtle millennium-old weathering mottling
      for (let i = 0; i < 180; i++) {
        ctx.fillStyle = `rgba(48, 34, 26, ${0.04 + rand() * 0.07})`;
        ctx.beginPath();
        ctx.arc(rand() * s, rand() * s, 8 + rand() * 24, 0, Math.PI * 2);
        ctx.fill();
      }
    }, 1, 2)
  );

  const woodBump = trackTex(
    makeCanvasTex(256, (ctx, s) => {
      const rand = seeded(202);
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 300; i++) {
        const v = Math.floor(100 + rand() * 55);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(rand() * s, 0, 1 + rand() * 1.5, s);
      }
    }, 1, 2, false)
  );

  // 2. Authentic Foguang Temple Weathered Tang Dougong Timber (苍古原木深褐 — aged 1,170-year-old weathered dark walnut/ash timber!)
  const dougongDiff = trackTex(
    makeCanvasTex(512, (ctx, s) => {
      const rand = seeded(303);
      ctx.fillStyle = '#5e4d3f';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = rand() > 0.48 ? 'rgba(28, 21, 16, 0.22)' : 'rgba(154, 134, 112, 0.14)';
        ctx.fillRect(0, rand() * s, s, 0.9 + rand() * 2.5);
      }
      for (let i = 0; i < 120; i++) {
        ctx.fillStyle = `rgba(36, 28, 22, ${0.05 + rand() * 0.08})`;
        ctx.beginPath();
        ctx.arc(rand() * s, rand() * s, 6 + rand() * 18, 0, Math.PI * 2);
        ctx.fill();
      }
    }, 1, 1)
  );

  // 3. Weathered Aged Pine/Cedar Timber (Eave Rafters 檐椽/飞椽, Xia'ang 下昂, Interior Crescent Beams 月梁, 望板)
  const pineDiff = trackTex(
    makeCanvasTex(512, (ctx, s) => {
      const rand = seeded(404);
      ctx.fillStyle = '#6f5c49';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(34, 25, 18, 0.22)' : 'rgba(176, 152, 124, 0.14)';
        ctx.fillRect(0, rand() * s, s, 0.8 + rand() * 2.6);
      }
    }, 2, 1)
  );

  // 4. Tang Grey Clay Pottery Roof Tiles (matte charcoal-slate with subtle weathering streaks)
  const tileDiff = trackTex(
    makeCanvasTex(512, (ctx, s) => {
      const rand = seeded(505);
      ctx.fillStyle = '#484e56';
      ctx.fillRect(0, 0, s, s);
      // Horizontal tile overlap shadow lines
      const rows = 12;
      const step = s / rows;
      for (let r = 0; r < rows; r++) {
        const y = r * step;
        const shade = Math.floor(64 + (rand() - 0.5) * 14);
        ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 9})`;
        ctx.fillRect(0, y, s, step);
        ctx.fillStyle = 'rgba(15, 18, 22, 0.32)';
        ctx.fillRect(0, y + step - 3, s, 3);
      }
      // Subtle moss / dust streaks
      for (let i = 0; i < 180; i++) {
        ctx.fillStyle = rand() > 0.7 ? 'rgba(105, 114, 96, 0.08)' : 'rgba(22, 25, 29, 0.10)';
        ctx.fillRect(rand() * s, rand() * s, 3 + rand() * 10, 12 + rand() * 40);
      }
    }, 4, 4)
  );

  const tileBump = trackTex(
    makeCanvasTex(256, (ctx, s) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, s, s);
      const rows = 12;
      const step = s / rows;
      for (let r = 0; r < rows; r++) {
        const g = ctx.createLinearGradient(0, r * step, 0, (r + 1) * step);
        g.addColorStop(0, '#a8a8a8');
        g.addColorStop(0.85, '#828282');
        g.addColorStop(1, '#3c3c3c');
        ctx.fillStyle = g;
        ctx.fillRect(0, r * step, s, step);
      }
    }, 4, 4, false)
  );

  // 5. Carved Shanxi Limestone / Stone Podium Ashlar Blocks
  const stoneDiff = trackTex(
    makeCanvasTex(512, (ctx, s) => {
      const rand = seeded(606);
      ctx.fillStyle = '#8b867d';
      ctx.fillRect(0, 0, s, s);
      const rows = 8;
      const cols = 4;
      const rh = s / rows;
      const cw = s / cols;
      for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const v = Math.floor(124 + (rand() - 0.5) * 26);
          ctx.fillStyle = `rgb(${v + 4}, ${v + 1}, ${v - 5})`;
          ctx.fillRect(c * cw + offset + 1.5, r * rh + 1.5, cw - 3, rh - 3);
        }
      }
      for (let i = 0; i < 600; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(30,28,24,0.07)';
        ctx.fillRect(rand() * s, rand() * s, 2 + rand() * 5, 2 + rand() * 5);
      }
    }, 4, 2)
  );

  const stoneBump = trackTex(
    makeCanvasTex(256, (ctx, s) => {
      ctx.fillStyle = '#9a9a9a';
      ctx.fillRect(0, 0, s, s);
      const rows = 8;
      const cols = 4;
      const rh = s / rows;
      const cw = s / cols;
      ctx.strokeStyle = '#3a3a3a';
      ctx.lineWidth = 2;
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          ctx.strokeRect(c * cw + off, r * rh, cw, rh);
        }
      }
    }, 4, 2, false)
  );

  // 6. Aged Tang Lime-Plaster Wall (Whitewashed clay stucco)
  const plasterDiff = trackTex(
    makeCanvasTex(512, (ctx, s) => {
      const rand = seeded(707);
      const grad = ctx.createLinearGradient(0, 0, 0, s);
      grad.addColorStop(0, '#dfd6c5');
      grad.addColorStop(0.82, '#d5cab6');
      grad.addColorStop(1, '#bfb39d');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 500; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,252,244,0.08)' : 'rgba(120,104,84,0.06)';
        ctx.beginPath();
        ctx.arc(rand() * s, rand() * s, 4 + rand() * 18, 0, Math.PI * 2);
        ctx.fill();
      }
    }, 2, 1)
  );

  // 7. Courtyard Flagstone Pavement
  const courtyardDiff = trackTex(
    makeCanvasTex(512, (ctx, s) => {
      const rand = seeded(808);
      ctx.fillStyle = '#3a3732';
      ctx.fillRect(0, 0, s, s);
      const n = 8;
      const cell = s / n;
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const v = Math.floor(66 + (rand() - 0.5) * 16);
          ctx.fillStyle = `rgb(${v + 2}, ${v}, ${v - 4})`;
          ctx.fillRect(c * cell + 2, r * cell + 2, cell - 4, cell - 4);
        }
      }
    }, 10, 10)
  );

  const crimsonLacquer = trackMat(
    new THREE.MeshStandardMaterial({
      map: crimsonDiff,
      bumpMap: woodBump,
      bumpScale: 0.018,
      roughness: 0.72,
      metalness: 0.02,
    })
  );

  const dougongTimber = trackMat(
    new THREE.MeshStandardMaterial({
      map: dougongDiff,
      bumpMap: woodBump,
      bumpScale: 0.02,
      roughness: 0.78,
      metalness: 0.02,
    })
  );

  const interiorPine = trackMat(
    new THREE.MeshStandardMaterial({
      map: pineDiff,
      bumpMap: woodBump,
      bumpScale: 0.02,
      roughness: 0.8,
      metalness: 0.02,
    })
  );

  const clayTile = trackMat(
    new THREE.MeshStandardMaterial({
      map: tileDiff,
      bumpMap: tileBump,
      bumpScale: 0.028,
      roughness: 0.78,
      metalness: 0.06,
      side: THREE.DoubleSide,
    })
  );

  const ridgeTile = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#5b6169',
      bumpMap: stoneBump,
      bumpScale: 0.018,
      roughness: 0.68,
      metalness: 0.08,
    })
  );

  const limestone = trackMat(
    new THREE.MeshStandardMaterial({
      map: stoneDiff,
      bumpMap: stoneBump,
      bumpScale: 0.025,
      roughness: 0.84,
      metalness: 0.02,
    })
  );

  const brickPodium = trackMat(
    new THREE.MeshStandardMaterial({
      map: stoneDiff,
      color: '#b8b2a7',
      bumpMap: stoneBump,
      bumpScale: 0.03,
      roughness: 0.88,
      metalness: 0.02,
    })
  );

  const plasterWall = trackMat(
    new THREE.MeshStandardMaterial({
      map: plasterDiff,
      roughness: 0.92,
      metalness: 0.0,
    })
  );

  const gildedBronze = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#d8ab4e',
      roughness: 0.28,
      metalness: 0.85,
    })
  );

  const darkWindowVoid = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#171412',
      roughness: 0.95,
      metalness: 0.0,
    })
  );

  const courtyardStone = trackMat(
    new THREE.MeshStandardMaterial({
      map: courtyardDiff,
      roughness: 0.92,
      metalness: 0.02,
    })
  );

  const clayMaquette = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#ebe4d6',
      roughness: 0.82,
      metalness: 0.02,
      side: THREE.DoubleSide,
    })
  );

  return {
    crimsonLacquer,
    dougongTimber,
    interiorPine,
    clayTile,
    ridgeTile,
    limestone,
    brickPodium,
    plasterWall,
    gildedBronze,
    darkWindowVoid,
    courtyardStone,
    clayMaquette,
    dispose: () => {
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

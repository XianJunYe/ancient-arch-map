import React, { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';

maplibregl.setWorkerUrl(maplibreWorkerUrl);
import {
  Mountain,
  Compass,
  Play,
  Pause,
  RotateCcw,
  Map as MapIcon,
  ZoomIn,
  ZoomOut,
  Box,
} from 'lucide-react';
import type { HeritageSite } from '../data/heritageSites';
import type { CheckInMap } from '../hooks/useCheckInStore';

interface Terrain3DCanvasProps {
  sites: HeritageSite[];
  allSites: HeritageSite[];
  activeSiteId: string;
  onSelectSite: (id: string) => void;
  records: CheckInMap;
  onSwitchTo2D: () => void;
  hasFine3D?: boolean;
  onOpenFine3D?: () => void;
}

// GCJ-02 -> WGS-84 so monuments align precisely with WGS-84 Esri imagery & AWS Terrarium 3D elevation DEM
function outOfChina(lon: number, lat: number): boolean {
  return lon < 72.004 || lon > 137.8347 || lat < 0.8293 || lat > 55.8271;
}

function tLat(x: number, y: number): number {
  let r = -100.0 + 2.0 * x + 3.0 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x));
  r += ((20.0 * Math.sin(6.0 * x * Math.PI) + 20.0 * Math.sin(2.0 * x * Math.PI)) * 2.0) / 3.0;
  r += ((20.0 * Math.sin(y * Math.PI) + 40.0 * Math.sin((y / 3.0) * Math.PI)) * 2.0) / 3.0;
  r += ((160.0 * Math.sin((y / 12.0) * Math.PI) + 320 * Math.sin((y * Math.PI) / 30.0)) * 2.0) / 3.0;
  return r;
}

function tLon(x: number, y: number): number {
  let r = 300.0 + x + 2.0 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * Math.sqrt(Math.abs(x));
  r += ((20.0 * Math.sin(6.0 * x * Math.PI) + 20.0 * Math.sin(2.0 * x * Math.PI)) * 2.0) / 3.0;
  r += ((20.0 * Math.sin(x * Math.PI) + 40.0 * Math.sin((x / 3.0) * Math.PI)) * 2.0) / 3.0;
  r += ((150.0 * Math.sin((x / 12.0) * Math.PI) + 300.0 * Math.sin((x / 30.0) * Math.PI)) * 2.0) / 3.0;
  return r;
}

function gcj02ToWgs84(lon: number, lat: number): [number, number] {
  if (outOfChina(lon, lat)) return [lon, lat];
  const a = 6378245.0;
  const ee = 0.006693421622965943;
  let dLat = tLat(lon - 105.0, lat - 35.0);
  let dLon = tLon(lon - 105.0, lat - 35.0);
  const radLat = (lat / 180.0) * Math.PI;
  let magic = Math.sin(radLat);
  magic = 1 - ee * magic * magic;
  const sqrtMagic = Math.sqrt(magic);
  dLat = (dLat * 180.0) / (((a * (1 - ee)) / (magic * sqrtMagic)) * Math.PI);
  dLon = (dLon * 180.0) / ((a / sqrtMagic) * Math.cos(radLat) * Math.PI);
  return [lon - dLon, lat - dLat];
}

const MOUNTAIN_PRESETS = [
  { id: 'foguangsi', label: '五台佛光寺' },
  { id: 'xuankongsi', label: '恒山悬空寺' },
  { id: 'wudangshan', label: '武当紫霄宫' },
  { id: 'potala', label: '拉萨布达拉宫' },
  { id: 'maijishan', label: '天水麦积山' },
  { id: 'yingxian-muta', label: '应县木塔' },
];

export const Terrain3DCanvas: React.FC<Terrain3DCanvasProps> = ({
  sites,
  allSites,
  activeSiteId,
  onSelectSite,
  records,
  onSwitchTo2D,
  hasFine3D,
  onOpenFine3D,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const orbitRafRef = useRef<number | null>(null);

  const [exaggeration, setExaggeration] = useState<number>(1.25);
  const [orbiting, setOrbiting] = useState<boolean>(false);
  const [pitchDeg, setPitchDeg] = useState<number>(56);
  const [ready, setReady] = useState<boolean>(false);

  const activeSite =
    allSites.find((s) => s.id === activeSiteId) || sites[0] || allSites[0];

  // Initialize MapLibre GL 3D Terrain Scene once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialWgs = gcj02ToWgs84(activeSite.coords[0], activeSite.coords[1]);

    const map = new maplibregl.Map({
      container: containerRef.current,
      center: initialWgs,
      zoom: 12.2,
      pitch: 56,
      bearing: -24,
      maxPitch: 70,
      minZoom: 6,
      maxZoom: 14.2,
      attributionControl: false,
      style: {
        version: 8,
        sources: {
          'esri-sat': {
            type: 'raster',
            tiles: [
              'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
            ],
            tileSize: 256,
            maxzoom: 17,
          },
          'terrain-dem': {
            type: 'raster-dem',
            tiles: [
              'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',
            ],
            encoding: 'terrarium',
            tileSize: 256,
            maxzoom: 13,
          },
        },
        sky: {
          'sky-color': '#182436',
          'sky-horizon-blend': 0.55,
          'horizon-color': '#78624b',
          'horizon-fog-blend': 0.65,
          'fog-color': '#2b2621',
          'fog-ground-blend': 0.35,
        },
        layers: [
          {
            id: 'satellite-base',
            type: 'raster',
            source: 'esri-sat',
            paint: {
              'raster-brightness-max': 0.94,
              'raster-contrast': 0.14,
              'raster-saturation': -0.04,
            },
          },
        ],
        terrain: {
          source: 'terrain-dem',
          exaggeration: 1.25,
        },
      },
    });

    map.on('load', () => {
      setReady(true);
    });

    map.on('pitchend', () => {
      setPitchDeg(Math.round(map.getPitch()));
    });

    mapRef.current = map;

    const ro = new ResizeObserver(() => {
      map.resize();
    });
    ro.observe(containerRef.current);

    return () => {
      if (orbitRafRef.current) cancelAnimationFrame(orbitRafRef.current);
      ro.disconnect();
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update Terrain Exaggeration live
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    map.setTerrain({ source: 'terrain-dem', exaggeration });
  }, [exaggeration, ready]);

  // Smooth flyTo whenever activeSiteId changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !activeSite) return;
    const wgs = gcj02ToWgs84(activeSite.coords[0], activeSite.coords[1]);
    map.flyTo({
      center: wgs,
      zoom: Math.min(13.2, Math.max(map.getZoom(), 11.8)),
      pitch: 56,
      speed: 1.15,
      curve: 1.35,
      essential: true,
    });
  }, [activeSite?.id]);

  // Auto-Orbit camera animation around current monument
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!orbiting) {
      if (orbitRafRef.current) {
        cancelAnimationFrame(orbitRafRef.current);
        orbitRafRef.current = null;
      }
      return;
    }

    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (mapRef.current) {
        mapRef.current.setBearing((mapRef.current.getBearing() + dt * 9.5) % 360);
      }
      orbitRafRef.current = requestAnimationFrame(tick);
    };
    orbitRafRef.current = requestAnimationFrame(tick);

    return () => {
      if (orbitRafRef.current) cancelAnimationFrame(orbitRafRef.current);
    };
  }, [orbiting]);

  // Sync 3D Beacon Markers for visible sites
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    for (const site of sites) {
      const isActive = site.id === activeSiteId;
      const st = records[site.id]?.status || 'none';
      const wgs = gcj02ToWgs84(site.coords[0], site.coords[1]);

      const el = document.createElement('div');
      el.className = 'cursor-pointer select-none';

      let color = '#f2c15a';
      if (st === 'visited') color = '#34d399';
      else if (st === 'wishlist') color = '#f46449';

      if (isActive) {
        el.innerHTML = `
          <div style="display:flex;flex-direction:column;align-items:center;transform:translateY(-48%)">
            <div style="display:flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:rgba(18,16,13,0.92);border:1.5px solid #f7d27a;box-shadow:0 6px 20px rgba(0,0,0,0.75);white-space:nowrap;">
              <span style="width:8px;height:8px;border-radius:999px;background:${color};box-shadow:0 0 8px ${color}"></span>
              <span style="font-size:12px;font-weight:700;color:#fbf4e6">#${site.rank} ${site.shortName}</span>
            </div>
            <div style="width:2px;height:28px;background:linear-gradient(to bottom, #f7d27a, rgba(247,210,122,0.15));"></div>
            <div style="width:10px;height:10px;border-radius:999px;background:${color};border:2px solid #fff;box-shadow:0 0 12px ${color}"></div>
          </div>
        `;
      } else {
        el.innerHTML = `
          <div title="#${site.rank} ${site.shortName}" style="width:10px;height:10px;border-radius:999px;background:${color};border:1.5px solid #12110f;box-shadow:0 1px 6px rgba(0,0,0,0.85)"></div>
        `;
      }

      el.addEventListener('click', (e) => {
        e.stopPropagation();
        onSelectSite(site.id);
      });

      const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat(wgs)
        .addTo(map);
      markersRef.current.push(marker);
    }
  }, [sites, activeSiteId, records, onSelectSite]);

  return (
    <div className="relative isolate w-full rounded-2xl border border-[#d4af73]/35 bg-[#141311] overflow-hidden shadow-2xl">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 border-b border-white/10 bg-[#1c1a17]/95 text-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <Mountain className="w-4 h-4 text-[#f2c66d]" />
          <span className="font-semibold text-[#f5ecdc]">3D 实景山川地形沙盘</span>
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#d4af73]/15 text-[#f0cb7a] border border-[#d4af73]/30">
            真实 DEM 高程 · 俯仰 {pitchDeg}°
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Terrain Exaggeration Slider */}
          <label className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#12110f] border border-white/10 text-[11px] text-[#c8bda9]">
            <span>山势起伏</span>
            <input
              type="range"
              min={1.0}
              max={2.2}
              step={0.1}
              value={exaggeration}
              onChange={(e) => setExaggeration(parseFloat(e.target.value))}
              className="w-16 accent-[#d4af73] cursor-pointer"
            />
            <span className="font-mono text-[#f2c96d] w-7">{exaggeration.toFixed(1)}x</span>
          </label>

          <button
            onClick={() => setOrbiting((o) => !o)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-medium transition ${
              orbiting
                ? 'bg-[#d4af73] text-[#171410] border-[#d4af73]'
                : 'bg-[#12110f] text-[#dfd5c5] border-white/10 hover:border-[#d4af73]/50'
            }`}
          >
            {orbiting ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{orbiting ? '暂停环绕' : '360° 环绕'}</span>
          </button>

          <button
            onClick={onSwitchTo2D}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-[11px] font-semibold text-[#f4ecde] transition"
          >
            <MapIcon className="w-3.5 h-3.5 text-[#d4af73]" />
            <span>返回 2D 舆图</span>
          </button>
        </div>
      </div>

      {/* 3D Terrain Viewport */}
      <div className="relative w-full h-[440px] sm:h-[540px] lg:h-[585px]">
        <div ref={containerRef} className="w-full h-full" />

        {/* Mountain Landmarks Quick Fly Bar */}
        <div className="absolute top-3 left-3 z-10 max-w-[calc(100%-175px)] flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-black/75 backdrop-blur-md border border-[#d4af73]/30 text-[11px] overflow-x-auto whitespace-nowrap shadow-lg">
          <span className="text-[#b5a895] shrink-0 mr-0.5">险峻名山速览:</span>
          {MOUNTAIN_PRESETS.map((p) => {
            const active = p.id === activeSiteId;
            return (
              <button
                key={p.id}
                onClick={() => onSelectSite(p.id)}
                className={`px-2 py-0.5 rounded-md font-medium transition shrink-0 ${
                  active
                    ? 'bg-[#d4af73] text-[#181512] font-semibold'
                    : 'bg-white/8 text-[#dfd4c2] hover:bg-white/15 hover:text-white'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        {/* If active site has a Fine 3D Model, show direct studio launch button */}
        {hasFine3D && onOpenFine3D && (
          <button
            onClick={onOpenFine3D}
            className="absolute top-3 right-3 z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#f0c059] to-[#cf9128] hover:brightness-105 text-xs font-bold text-[#181410] shadow-xl transition"
          >
            <Box className="w-3.5 h-3.5" />
            <span>进入 3D 精细拆解工坊</span>
          </button>
        )}

        {/* Bottom-Left Controls Hint */}
        <div className="absolute bottom-3 left-3 z-10 pointer-events-none flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/75 backdrop-blur-md border border-white/10 text-[11px] text-[#d5cab7]">
          <Compass className="w-3.5 h-3.5 text-[#f2c96d]" />
          <span>左键拖拽平移 · 右键 / Ctrl+拖拽 360° 旋转俯仰 · 滚轮推拉山谷</span>
        </div>

        {/* Bottom-Right Zoom & Reset Pitch Controls */}
        <div className="absolute bottom-3 right-3 z-10 flex flex-col gap-1 bg-black/75 backdrop-blur-md border border-white/10 rounded-lg p-1">
          <button
            onClick={() => mapRef.current?.zoomIn()}
            title="拉近山谷视角"
            className="p-1.5 rounded text-[#dfd5c5] hover:bg-white/10 hover:text-white transition"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => mapRef.current?.zoomOut()}
            title="拉远山川全景"
            className="p-1.5 rounded text-[#dfd5c5] hover:bg-white/10 hover:text-white transition"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              const wgs = gcj02ToWgs84(activeSite.coords[0], activeSite.coords[1]);
              mapRef.current?.flyTo({ center: wgs, zoom: 12.2, pitch: 56, bearing: -24, duration: 900 });
            }}
            title="复位当前古建 3D 黄金视角"
            className="p-1.5 rounded text-[#dfd5c5] hover:bg-white/10 hover:text-white transition"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

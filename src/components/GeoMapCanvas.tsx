import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { ZoomIn, ZoomOut, Maximize2, Compass, Layers, RotateCcw, Satellite, Eye, Mountain } from 'lucide-react';
import { shortDynastyLabel, type HeritageSite } from '../data/heritageSites';
import type { CheckInMap } from '../hooks/useCheckInStore';

export type LodStage = 1 | 2 | 3 | 4;
export type BaseMapStyle = 'gaode-sat' | 'gaode-hybrid' | 'esri-sat' | 'ink';

interface GeoMapCanvasProps {
  sites: HeritageSite[];
  allSites: HeritageSite[];
  activeSiteId: string;
  onSelectSite: (id: string) => void;
  records: CheckInMap;
  selectedProvince: string;
  onSelectProvince: (prov: string) => void;
  flyRequest?: { siteId: string; zoom: number; seq: number } | null;
  fitBoundsSeq?: number;
  onSwitchTo3DTerrain?: () => void;
}

const PHOTO_VER = 'v5';
const BASE_URL = import.meta.env.BASE_URL;
const MAP_VIEW_STORAGE_KEY = 'ancient_arch_map_view_v1';

interface SavedMapView {
  lat: number;
  lng: number;
  zoom: number;
  baseStyle: BaseMapStyle;
}

function loadSavedMapView(): SavedMapView | null {
  try {
    const raw = sessionStorage.getItem(MAP_VIEW_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      typeof parsed?.lat === 'number' &&
      typeof parsed?.lng === 'number' &&
      typeof parsed?.zoom === 'number'
    ) {
      return parsed as SavedMapView;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

// Standard GCJ-02 -> WGS-84 conversion so pins & borders align within ~1m on both Gaode and Esri satellite tiles
function outOfChina(lon: number, lat: number): boolean {
  return lon < 72.004 || lon > 137.8347 || lat < 0.8293 || lat > 55.8271;
}

function transformLat(x: number, y: number): number {
  let ret = -100.0 + 2.0 * x + 3.0 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x));
  ret += ((20.0 * Math.sin(6.0 * x * Math.PI) + 20.0 * Math.sin(2.0 * x * Math.PI)) * 2.0) / 3.0;
  ret += ((20.0 * Math.sin(y * Math.PI) + 40.0 * Math.sin((y / 3.0) * Math.PI)) * 2.0) / 3.0;
  ret += ((160.0 * Math.sin((y / 12.0) * Math.PI) + 320 * Math.sin((y * Math.PI) / 30.0)) * 2.0) / 3.0;
  return ret;
}

function transformLon(x: number, y: number): number {
  let ret = 300.0 + x + 2.0 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * Math.sqrt(Math.abs(x));
  ret += ((20.0 * Math.sin(6.0 * x * Math.PI) + 20.0 * Math.sin(2.0 * x * Math.PI)) * 2.0) / 3.0;
  ret += ((20.0 * Math.sin(x * Math.PI) + 40.0 * Math.sin((x / 3.0) * Math.PI)) * 2.0) / 3.0;
  ret += ((150.0 * Math.sin((x / 12.0) * Math.PI) + 300.0 * Math.sin((x / 30.0) * Math.PI)) * 2.0) / 3.0;
  return ret;
}

function gcj02ToWgs84(lon: number, lat: number): [number, number] {
  if (outOfChina(lon, lat)) return [lon, lat];
  const a = 6378245.0;
  const ee = 0.006693421622965943;
  let dLat = transformLat(lon - 105.0, lat - 35.0);
  let dLon = transformLon(lon - 105.0, lat - 35.0);
  const radLat = (lat / 180.0) * Math.PI;
  let magic = Math.sin(radLat);
  magic = 1 - ee * magic * magic;
  const sqrtMagic = Math.sqrt(magic);
  dLat = (dLat * 180.0) / (((a * (1 - ee)) / (magic * sqrtMagic)) * Math.PI);
  dLon = (dLon * 180.0) / ((a / sqrtMagic) * Math.cos(radLat) * Math.PI);
  return [lon - dLon, lat - dLat];
}

function siteLatLng(site: HeritageSite, isWgs: boolean): [number, number] {
  const [lon, lat] = isWgs ? gcj02ToWgs84(site.coords[0], site.coords[1]) : site.coords;
  return [lat, lon];
}

const KEEP_PREFIX_NAMES = new Set(['万荣稷王庙', '稷山稷王庙', '正定开元寺', '泉州开元寺']);

function conciseMapName(shortName: string): string {
  const base = shortName.replace(/东大殿|大殿|双塔|古建群|（.*）|·.*/g, '');
  if (KEEP_PREFIX_NAMES.has(base)) return base;
  const cleaned = base.replace(
    /^(大同|朔州|太原|平遥|介休|晋城|高平|长治|平顺|长子|浑源|五台|新绛|稷山|万荣|永济|蓟州|正定|涞源|蔚县|义县|敦煌|西安|蓝田|韩城|洛阳|开封|天水|张掖|青海|泰安|济南|曲阜|苏州|南京|上海|宁波|杭州|庆元|武义|福州|泉州|广州|容县|重庆|安岳|平武|大理|呼和浩特|当阳|钟祥|襄阳|利川|黄梅)/,
    ''
  );
  return cleaned.length >= 2 ? cleaned : shortName.slice(0, 4);
}

function zoomToLodStage(z: number): LodStage {
  if (z < 5.5) return 1;
  if (z < 7.5) return 2;
  if (z < 10.2) return 3;
  return 4;
}

const TARGET_LEAFLET_ZOOM: Record<LodStage, number> = {
  1: 4,
  2: 6,
  3: 8,
  4: 12,
};

const LOD_META: Record<LodStage, { tag: string; desc: string }> = {
  1: { tag: 'L1 星群', desc: '全量星点 + 极少数头部地标' },
  2: { tag: 'L2 简称', desc: '按综合排名渐进浮现古建简称' },
  3: { tag: 'L3 朝代', desc: '同城密集点自动弹开，展开朝代签' },
  4: { tag: 'L4 图卡', desc: '展开实拍微卡，继续放大可直看古建屋顶卫星影像' },
};

type PinMode = 'dot' | 'name-only' | 'era-pill' | 'photo-card';

function buildPinIconHtml(
  site: HeritageSite,
  shortLabel: string,
  mode: PinMode,
  side: 'left' | 'right',
  isActive: boolean,
  status: 'none' | 'visited' | 'wishlist'
): string {
  const isTop15 = site.rank <= 15;
  let dotColor = isTop15 ? '#f2c15a' : site.tier === 'T0' ? '#d4af73' : '#9ba5b1';
  if (status === 'visited') dotColor = '#34d399';
  else if (status === 'wishlist') dotColor = '#f46449';

  const size = isActive ? 12 : mode === 'dot' ? (isTop15 ? 8 : 6.5) : 9;
  const border = isActive ? '2px solid #ffffff' : '1.5px solid #12110f';
  const haloHtml =
    isActive || status === 'wishlist'
      ? `<span class="arch-pin-halo" style="background:${dotColor}"></span>`
      : '';

  const dotHtml = `<span class="arch-pin-dot" style="width:${size}px;height:${size}px;background:${dotColor};border:${border};box-shadow:0 1px 5px rgba(0,0,0,0.8)"></span>`;

  let labelHtml = '';
  if (mode === 'name-only') {
    const posStyle = side === 'right' ? 'left:8px;' : 'right:8px;';
    const textColor = isActive ? '#ffffff' : status === 'visited' ? '#86efac' : '#f4ecde';
    labelHtml = `<span class="arch-pin-name" style="${posStyle}color:${textColor}">${shortLabel}</span>`;
  } else if (mode === 'era-pill') {
    const posStyle = side === 'right' ? 'left:9px;' : 'right:9px;';
    const borderCol = isActive ? '#f7d27a' : dotColor;
    const era = shortDynastyLabel(site);
    labelHtml = `<span class="arch-pin-pill" style="${posStyle}border:1px solid ${borderCol};color:#f6eee0">${shortLabel} <span style="color:#b5a894;font-weight:400">· ${era}</span></span>`;
  } else if (mode === 'photo-card') {
    const posStyle = side === 'right' ? 'left:10px;' : 'right:10px;';
    const borderCol = isActive ? '#f7d27a' : dotColor;
    const sideCls = side === 'left' ? 'side-left' : '';
    labelHtml = `<div class="arch-pin-card ${sideCls}" style="${posStyle}border:1.2px solid ${borderCol}">
      <img src="${BASE_URL}thumbs/${site.id}.jpg?${PHOTO_VER}" alt="" />
      <span style="font-size:11px;font-weight:600;color:#faf3e6">${shortLabel}</span>
    </div>`;
  }

  return `<div class="arch-pin-wrap">${haloHtml}${dotHtml}${labelHtml}</div>`;
}

export const GeoMapCanvas: React.FC<GeoMapCanvasProps> = ({
  sites,
  allSites,
  activeSiteId,
  onSelectSite,
  records,
  selectedProvince,
  onSelectProvince,
  flyRequest,
  fitBoundsSeq,
  onSwitchTo3DTerrain,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const baseLayersRef = useRef<{ tile?: L.TileLayer; hillshade?: L.TileLayer; labels?: L.TileLayer }>({});
  const geoLayerRef = useRef<L.GeoJSON | null>(null);
  const markersMapRef = useRef<Map<string, { marker: L.Marker; sig: string }>>(new Map());
  const tetherLayerRef = useRef<L.LayerGroup | null>(null);

  const savedInitRef = useRef<SavedMapView | null>(loadSavedMapView());
  const prevProvRef = useRef<string>(selectedProvince);
  const [baseStyle, setBaseStyle] = useState<BaseMapStyle>(
    savedInitRef.current?.baseStyle || 'gaode-sat'
  );
  const [chinaGeoRaw, setChinaGeoRaw] = useState<GeoJSON.FeatureCollection | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(savedInitRef.current?.zoom || 4);

  // Keep latest callbacks/props in refs for Leaflet event listeners
  const latestRef = useRef({
    sites,
    allSites,
    activeSiteId,
    records,
    selectedProvince,
    baseStyle,
    onSelectSite,
    onSelectProvince,
  });
  latestRef.current = {
    sites,
    allSites,
    activeSiteId,
    records,
    selectedProvince,
    baseStyle,
    onSelectSite,
    onSelectProvince,
  };

  // Fetch China province GeoJSON once
  useEffect(() => {
    fetch(`${BASE_URL}geo/china.json`)
      .then((r) => r.json())
      .then((data) => setChinaGeoRaw(data))
      .catch((err) => console.error('Failed to load china.json', err));
  }, []);

  /**
   * Core Rank-Priority Collision Avoidance + Spiderfy Layout on top of Leaflet's Web Mercator projection!
   */
  const syncMarkersLayout = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;

    const { sites: curSites, activeSiteId: curActiveId, records: curRecords, baseStyle: curStyle } = latestRef.current;
    const isWgs = curStyle === 'esri-sat';
    const z = map.getZoom();
    setZoomLevel(z);
    const stage = zoomToLodStage(z);

    const visibleIds = new Set(curSites.map((s) => s.id));
    // Remove markers that are filtered out
    for (const [id, entry] of markersMapRef.current.entries()) {
      if (!visibleIds.has(id)) {
        entry.marker.remove();
        markersMapRef.current.delete(id);
      }
    }

    tetherLayerRef.current?.clearLayers();
    if (curSites.length === 0) return;

    // 1. Project all visible sites to container pixel coordinates (deterministic rank order)
    const rankSorted = curSites.slice().sort((a, b) => a.rank - b.rank);
    const pts = rankSorted.map((s) => {
      const ll = siteLatLng(s, isWgs);
      const p = map.latLngToContainerPoint(ll);
      return { site: s, trueLL: ll, trueX: p.x, trueY: p.y, x: p.x, y: p.y };
    });

    // 2. Spiderfy co-located city pins at intermediate zooms (z = 5.5 .. 13.5);
    //    at z >= 14 rooftop satellite zoom, pins naturally separate to their true roofs!
    if (z >= 5.5 && z <= 13.5 && pts.length > 1) {
      const minSep = z >= 8 ? 24 : 20;
      const minSepSq = minSep * minSep;
      for (let iter = 0; iter < 12; iter++) {
        let moved = false;
        for (let i = 0; i < pts.length; i++) {
          for (let j = i + 1; j < pts.length; j++) {
            const a = pts[i];
            const b = pts[j];
            let dx = b.x - a.x;
            let dy = b.y - a.y;
            const dSq = dx * dx + dy * dy;
            if (dSq < minSepSq) {
              moved = true;
              let dist = Math.sqrt(dSq);
              if (dist < 1e-4) {
                const ang = j * 2.399963;
                dx = Math.cos(ang) * 0.1;
                dy = Math.sin(ang) * 0.1;
                dist = 0.1;
              }
              const push = (minSep - dist) * 0.54;
              const ux = dx / dist;
              const uy = dy / dist;
              a.x -= ux * push * 0.38;
              a.y -= uy * push * 0.38;
              b.x += ux * push * 0.62;
              b.y += uy * push * 0.62;
            }
          }
        }
        if (!moved) break;
      }
    }

    const ptById = new Map(pts.map((p) => [p.site.id, p]));

    // 3. Reserve all dot circles in screen space so cards/labels never cover neighbor dots
    const dotBoxes: Array<{ id: string; x1: number; y1: number; x2: number; y2: number }> = [];
    const occupied: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
    for (const p of pts) {
      const r = 8;
      const box = { x1: p.x - r, y1: p.y - r, x2: p.x + r, y2: p.y + r };
      dotBoxes.push({ id: p.site.id, ...box });
      occupied.push(box);
    }

    const overlaps = (box: { x1: number; y1: number; x2: number; y2: number }) => {
      for (const b of occupied) {
        if (box.x1 < b.x2 && box.x2 > b.x1 && box.y1 < b.y2 && box.y2 > b.y1) return true;
      }
      return false;
    };

    const countDotHits = (selfId: string, box: { x1: number; y1: number; x2: number; y2: number }) => {
      let hits = 0;
      for (const b of dotBoxes) {
        if (b.id === selfId) continue;
        if (box.x1 < b.x2 && box.x2 > b.x1 && box.y1 < b.y2 && box.y2 > b.y1) hits++;
      }
      return hits;
    };

    const preferLeftSet = new Set([
      'yungang', 'nanchansi', 'shuanglinsi', 'guangrenwangmiao', 'guanquelou-tieniu', 'houtuci', 'qiniandian', 'huqiuta',
    ]);

    const prioritized = curSites.slice().sort((a, b) => {
      if (a.id === curActiveId) return -1;
      if (b.id === curActiveId) return 1;
      return a.rank - b.rank;
    });

    const maxLabels = stage === 1 ? 12 : stage === 2 ? 28 : stage === 3 ? 60 : 120;
    const padX = stage === 1 ? 26 : stage === 2 ? 15 : stage === 3 ? 10 : 8;
    const padY = stage === 1 ? 12 : stage === 2 ? 8 : 6;
    let placedCount = 0;

    for (const site of prioritized) {
      const p = ptById.get(site.id)!;
      const isSelected = site.id === curActiveId;
      const status = curRecords[site.id]?.status || 'none';
      const shortLabel = conciseMapName(site.shortName);

      let desired: PinMode = 'dot';
      if (stage === 1) {
        desired = isSelected || (site.rank <= 25 && placedCount < maxLabels) ? 'name-only' : 'dot';
      } else if (stage === 2) {
        desired = isSelected || placedCount < maxLabels ? 'name-only' : 'dot';
      } else if (stage === 3) {
        desired = isSelected || placedCount < maxLabels ? 'era-pill' : 'dot';
      } else {
        desired = isSelected || placedCount < maxLabels ? 'photo-card' : 'dot';
      }

      let finalMode: PinMode = 'dot';
      const prefSide: 'left' | 'right' = preferLeftSet.has(site.id) ? 'left' : 'right';
      let finalSide: 'left' | 'right' = prefSide;

      if (desired !== 'dot') {
        const chars = shortLabel.length;
        let w = chars * 12 + 6;
        let h = 16;
        if (desired === 'era-pill') {
          w = chars * 11.5 + 38;
          h = 21;
        } else if (desired === 'photo-card') {
          w = Math.max(88, chars * 12 + 46);
          h = 35;
        }

        const gap = 9;
        const sides: Array<'left' | 'right'> = [prefSide, prefSide === 'right' ? 'left' : 'right'];
        let chosen: 'left' | 'right' | null = null;

        for (const side of sides) {
          const raw =
            side === 'right'
              ? { x1: p.x + gap, y1: p.y - h / 2, x2: p.x + gap + w, y2: p.y + h / 2 }
              : { x1: p.x - gap - w, y1: p.y - h / 2, x2: p.x - gap, y2: p.y + h / 2 };
          const padded = {
            x1: raw.x1 - (side === 'right' ? 0 : padX),
            y1: raw.y1 - padY,
            x2: raw.x2 + (side === 'right' ? padX : 0),
            y2: raw.y2 + padY,
          };
          if (!overlaps(padded)) {
            chosen = side;
            occupied.push(padded);
            placedCount++;
            break;
          }
        }

        if (!chosen && isSelected) {
          const rBox = { x1: p.x + gap, y1: p.y - h / 2, x2: p.x + gap + w, y2: p.y + h / 2 };
          const lBox = { x1: p.x - gap - w, y1: p.y - h / 2, x2: p.x - gap, y2: p.y + h / 2 };
          chosen = countDotHits(site.id, lBox) < countDotHits(site.id, rBox) ? 'left' : prefSide;
          occupied.push(chosen === 'right' ? rBox : lBox);
          placedCount++;
        }

        if (chosen) {
          finalMode = desired;
          finalSide = chosen;
        }
      }

      const dispDisplaced = Math.hypot(p.x - p.trueX, p.y - p.trueY) > 3.5;
      const dispLL: L.LatLngExpression = dispDisplaced
        ? map.containerPointToLatLng([p.x, p.y])
        : p.trueLL;

      if (dispDisplaced && tetherLayerRef.current) {
        L.polyline([p.trueLL, dispLL], {
          color: '#ebc373',
          weight: 1.1,
          opacity: 0.6,
          dashArray: '3 3',
          interactive: false,
        }).addTo(tetherLayerRef.current);
      }

      const sig = `${finalMode}|${finalSide}|${isSelected ? 1 : 0}|${status}`;
      const zOffset = isSelected ? 2000 : 500 - site.rank;
      const tipText = `#${site.rank} ${site.shortName} · ${shortDynastyLabel(site)}`;

      const existing = markersMapRef.current.get(site.id);
      if (!existing) {
        const icon = L.divIcon({
          className: 'arch-div-icon',
          html: buildPinIconHtml(site, shortLabel, finalMode, finalSide, isSelected, status),
          iconSize: [0, 0],
          iconAnchor: [0, 0],
        });
        const marker = L.marker(dispLL, { icon, zIndexOffset: zOffset });
        marker.bindTooltip(tipText, {
          direction: 'top',
          offset: [0, -10],
          className: 'arch-hover-tip',
        });
        marker.on('click', () => {
          const curId = latestRef.current.activeSiteId;
          // At macro zoom, clicking an already-selected dot cycles through tight stacked neighbors
          if (site.id === curId && map.getZoom() < 5.5) {
            const curPt = map.latLngToContainerPoint(marker.getLatLng());
            const stack = latestRef.current.sites
              .filter((s) => {
                const sp = map.latLngToContainerPoint(siteLatLng(s, latestRef.current.baseStyle === 'esri-sat'));
                return Math.hypot(sp.x - curPt.x, sp.y - curPt.y) < 10;
              })
              .sort((a, b) => a.rank - b.rank);
            if (stack.length > 1) {
              const idx = stack.findIndex((s) => s.id === curId);
              latestRef.current.onSelectSite(stack[(idx + 1) % stack.length].id);
              return;
            }
          }
          latestRef.current.onSelectSite(site.id);
        });
        marker.addTo(map);
        markersMapRef.current.set(site.id, { marker, sig });
      } else {
        existing.marker.setLatLng(dispLL);
        existing.marker.setZIndexOffset(zOffset);
        if (existing.sig !== sig) {
          existing.marker.setIcon(
            L.divIcon({
              className: 'arch-div-icon',
              html: buildPinIconHtml(site, shortLabel, finalMode, finalSide, isSelected, status),
              iconSize: [0, 0],
              iconAnchor: [0, 0],
            })
          );
          existing.sig = sig;
        }
      }
    }
  }, []);

  // Initialize Leaflet Map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const saved = savedInitRef.current;
    const map = L.map(containerRef.current, {
      center: saved ? [saved.lat, saved.lng] : [35.3, 106.5],
      zoom: saved ? saved.zoom : 4,
      minZoom: 3,
      maxZoom: 18,
      zoomSnap: 0.5,
      zoomDelta: 0.75,
      wheelPxPerZoomLevel: 85,
      zoomControl: false,
      attributionControl: false,
      preferCanvas: true,
    });

    tetherLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const handleViewChange = () => {
      syncMarkersLayout();
      try {
        const c = map.getCenter();
        sessionStorage.setItem(
          MAP_VIEW_STORAGE_KEY,
          JSON.stringify({
            lat: Number(c.lat.toFixed(6)),
            lng: Number(c.lng.toFixed(6)),
            zoom: map.getZoom(),
            baseStyle: latestRef.current.baseStyle,
          })
        );
      } catch {
        // ignore storage errors
      }
    };
    map.on('zoomend moveend', handleViewChange);

    const ro = new ResizeObserver(() => {
      map.invalidateSize({ pan: false });
    });
    ro.observe(containerRef.current);

    return () => {
      ro.disconnect();
      markersMapRef.current.clear();
      map.remove();
      mapRef.current = null;
    };
  }, [syncMarkersLayout]);

  // Switch Base Tile Layers (Gaode Satellite / Gaode Hybrid / Esri Satellite / Ink Vector)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (baseLayersRef.current.tile) {
      baseLayersRef.current.tile.remove();
      baseLayersRef.current.tile = undefined;
    }
    if (baseLayersRef.current.hillshade) {
      baseLayersRef.current.hillshade.remove();
      baseLayersRef.current.hillshade = undefined;
    }
    if (baseLayersRef.current.labels) {
      baseLayersRef.current.labels.remove();
      baseLayersRef.current.labels = undefined;
    }

    if (baseStyle === 'gaode-sat' || baseStyle === 'gaode-hybrid') {
      const tile = L.tileLayer(
        'https://webst0{s}.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}',
        {
          subdomains: ['1', '2', '3', '4'],
          maxNativeZoom: 18,
          maxZoom: 19,
          className: 'sat-tiles-toned',
        }
      ).addTo(map);
      tile.bringToBack();
      baseLayersRef.current.tile = tile;

      if (baseStyle === 'gaode-hybrid') {
        const labels = L.tileLayer(
          'https://webst0{s}.is.autonavi.com/appmaptile?style=8&x={x}&y={y}&z={z}',
          {
            subdomains: ['1', '2', '3', '4'],
            maxNativeZoom: 18,
            maxZoom: 19,
            className: 'sat-labels-toned',
          }
        ).addTo(map);
        baseLayersRef.current.labels = labels;
      }
    } else if (baseStyle === 'esri-sat') {
      const tile = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        {
          maxNativeZoom: 18,
          maxZoom: 19,
          className: 'sat-tiles-toned',
        }
      ).addTo(map);
      tile.bringToBack();
      baseLayersRef.current.tile = tile;
    } else if (baseStyle === 'ink') {
      // 1) 2x Retina pure geography layer (rivers, lakes, moats, parks, street & courtyard outlines; GCJ-02 0-offset)
      const tile = L.tileLayer(
        'https://wprd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scl=2&style=7&ltype=3&x={x}&y={y}&z={z}',
        {
          subdomains: ['1', '2', '3', '4'],
          maxNativeZoom: 18,
          maxZoom: 19,
          className: 'ink-tiles-toned',
        }
      ).addTo(map);
      tile.bringToBack();
      baseLayersRef.current.tile = tile;

      // 2) Mountain & valley relief ink wash across all zoom levels (over-zooms smoothly above Z16)
      const hillshade = L.tileLayer(
        'https://services.arcgisonline.com/ArcGIS/rest/services/Elevation/World_Hillshade_Dark/MapServer/tile/{z}/{y}/{x}',
        {
          maxNativeZoom: 16,
          maxZoom: 19,
          className: 'ink-hillshade-toned',
        }
      ).addTo(map);
      baseLayersRef.current.hillshade = hillshade;

      // 3) Desaturated parchment-ash geographic annotations (non-intrusive background place/river/street names)
      const labels = L.tileLayer(
        'https://wprd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scl=1&style=8&ltype=4&x={x}&y={y}&z={z}',
        {
          subdomains: ['1', '2', '3', '4'],
          maxNativeZoom: 18,
          maxZoom: 19,
          className: 'ink-labels-toned',
        }
      ).addTo(map);
      baseLayersRef.current.labels = labels;
    }

    syncMarkersLayout();
    try {
      const c = map.getCenter();
      sessionStorage.setItem(
        MAP_VIEW_STORAGE_KEY,
        JSON.stringify({
          lat: Number(c.lat.toFixed(6)),
          lng: Number(c.lng.toFixed(6)),
          zoom: map.getZoom(),
          baseStyle,
        })
      );
    } catch {
      // ignore storage errors
    }
  }, [baseStyle, syncMarkersLayout]);

  // Render translucent golden Province Borders over satellite / ink canvas
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !chinaGeoRaw) return;

    if (geoLayerRef.current) {
      geoLayerRef.current.remove();
      geoLayerRef.current = null;
    }

    const isWgs = baseStyle === 'esri-sat';
    const isInk = baseStyle === 'ink';

    // Transform GeoJSON coordinates if viewing WGS-84 Esri imagery
    const mapCoords = (coords: unknown): unknown => {
      if (!Array.isArray(coords)) return coords;
      if (typeof coords[0] === 'number' && typeof coords[1] === 'number') {
        return isWgs ? gcj02ToWgs84(coords[0], coords[1]) : coords;
      }
      return coords.map(mapCoords);
    };

    const geoForLayer: GeoJSON.FeatureCollection = isWgs
      ? {
          type: 'FeatureCollection',
          features: chinaGeoRaw.features.map((f) => ({
            ...f,
            geometry: f.geometry
              ? ({ ...f.geometry, coordinates: mapCoords((f.geometry as GeoJSON.Polygon).coordinates) } as GeoJSON.Geometry)
              : f.geometry,
          })),
        }
      : chinaGeoRaw;

    const layer = L.geoJSON(geoForLayer, {
      style: (feature) => {
        const rawName = String(feature?.properties?.name || '');
        const shortName = rawName.replace(/省|市|自治区|壮族|回族|维吾尔|特别行政区/g, '');
        const isSel = selectedProvince !== 'ALL' && shortName === selectedProvince;

        if (isInk) {
          return {
            color: isSel ? '#f5cc74' : 'rgba(218, 180, 114, 0.44)',
            weight: isSel ? 2.1 : 1.15,
            fillColor: isSel ? '#f2c66d' : '#000000',
            fillOpacity: isSel ? 0.07 : 0.0,
          };
        }

        return {
          color: isSel ? '#f7d27a' : 'rgba(235, 198, 125, 0.36)',
          weight: isSel ? 2.0 : 1.0,
          fillColor: isSel ? '#f7d27a' : '#000000',
          fillOpacity: isSel ? 0.06 : 0.01,
        };
      },
      onEachFeature: (feature, lyr) => {
        const rawName = String(feature?.properties?.name || '');
        const shortName = rawName.replace(/省|市|自治区|壮族|回族|维吾尔|特别行政区/g, '');
        if (!shortName) return;

        lyr.on('click', () => {
          // Only trigger province jump at macro zoom (z <= 6.5) so deep street exploration isn't interrupted
          if (map.getZoom() > 6.5 && latestRef.current.selectedProvince === shortName) return;
          const provSites = latestRef.current.allSites
            .filter((s) => s.province === shortName)
            .sort((a, b) => a.rank - b.rank);
          if (provSites.length === 0) return;

          if (latestRef.current.selectedProvince === shortName && map.getZoom() <= 6.5) {
            latestRef.current.onSelectProvince('ALL');
          } else if (map.getZoom() <= 6.5) {
            latestRef.current.onSelectProvince(shortName);
            latestRef.current.onSelectSite(provSites[0].id);
          }
        });
      },
    }).addTo(map);

    geoLayerRef.current = layer;
  }, [chinaGeoRaw, baseStyle, selectedProvince]);

  // Re-sync markers whenever sites, activeSiteId, or check-in records change
  useEffect(() => {
    syncMarkersLayout();
  }, [sites, activeSiteId, records, syncMarkersLayout]);

  // Keep newly selected site inside viewport if chosen from gallery/search while zoomed into another region
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !activeSiteId) return;
    const target = latestRef.current.allSites.find((s) => s.id === activeSiteId);
    if (!target) return;
    const ll = siteLatLng(target, latestRef.current.baseStyle === 'esri-sat');
    if (!map.getBounds().pad(-0.1).contains(ll)) {
      map.panTo(ll, { animate: true, duration: 0.55 });
    }
  }, [activeSiteId]);

  // Fly smoothly to selected province bounds (skip initial mount so refresh restores exact viewport)
  useEffect(() => {
    if (prevProvRef.current === selectedProvince) return;
    prevProvRef.current = selectedProvince;
    const map = mapRef.current;
    if (!map) return;

    if (selectedProvince === 'ALL') {
      map.flyTo([35.3, 106.5], 4, { duration: 0.7 });
      return;
    }

    const provSites = allSites.filter((s) => s.province === selectedProvince);
    if (provSites.length === 0) return;
    const isWgs = baseStyle === 'esri-sat';
    const bounds = L.latLngBounds(provSites.map((s) => siteLatLng(s, isWgs)));
    map.flyToBounds(bounds.pad(0.28), { maxZoom: 9.5, duration: 0.75 });
  }, [selectedProvince]); // intentionally trigger only when selectedProvince changes

  // Explicit fly-to-rooftop request from parent (e.g. "卫星俯瞰" button)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !flyRequest) return;
    const target = latestRef.current.allSites.find((s) => s.id === flyRequest.siteId);
    if (!target) return;
    let curStyle = latestRef.current.baseStyle;
    if (curStyle === 'ink' && flyRequest.zoom >= 16) {
      curStyle = 'gaode-sat';
      setBaseStyle('gaode-sat');
    }
    const isWgs = curStyle === 'esri-sat';
    map.flyTo(siteLatLng(target, isWgs), flyRequest.zoom, { duration: 1.0 });
  }, [flyRequest?.seq]);

  // Smoothly frame all currently filtered sites when switching a curated collection
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !fitBoundsSeq) return;
    const curSites = latestRef.current.sites;
    if (curSites.length === 0) return;
    const isWgs = latestRef.current.baseStyle === 'esri-sat';
    if (curSites.length === 1) {
      map.flyTo(siteLatLng(curSites[0], isWgs), 11, { duration: 0.75 });
      return;
    }
    const bounds = L.latLngBounds(curSites.map((s) => siteLatLng(s, isWgs)));
    map.flyToBounds(bounds.pad(0.28), { maxZoom: 9.2, duration: 0.75 });
  }, [fitBoundsSeq]);

  const lodStage = zoomToLodStage(zoomLevel);

  const jumpToStage = (stage: LodStage) => {
    const map = mapRef.current;
    if (!map) return;
    const targetZ = TARGET_LEAFLET_ZOOM[stage];
    if (stage === 1) {
      map.flyTo([35.3, 106.5], 4, { duration: 0.7 });
      return;
    }
    const focus =
      sites.find((s) => s.id === activeSiteId) ||
      sites.slice().sort((a, b) => a.rank - b.rank)[0];
    if (focus) {
      map.flyTo(siteLatLng(focus, baseStyle === 'esri-sat'), targetZ, { duration: 0.75 });
    } else {
      map.setZoom(targetZ);
    }
  };

  const flyToActiveRooftop = () => {
    const map = mapRef.current;
    if (!map) return;
    const active = allSites.find((s) => s.id === activeSiteId);
    if (!active) return;
    if (baseStyle === 'ink') setBaseStyle('gaode-sat');
    map.flyTo(siteLatLng(active, baseStyle === 'esri-sat'), 16.5, { duration: 1.05 });
  };

  const resetView = () => {
    if (selectedProvince !== 'ALL') {
      onSelectProvince('ALL');
    } else {
      mapRef.current?.flyTo([35.3, 106.5], 4, { duration: 0.7 });
    }
  };

  // Same-city / nearby cluster quick switcher
  const nearbyClusterSites = useMemo(() => {
    const cur = allSites.find((s) => s.id === activeSiteId);
    if (!cur) return [];
    const cluster = allSites
      .filter((s) => {
        const dLon = (s.coords[0] - cur.coords[0]) * 0.82;
        const dLat = s.coords[1] - cur.coords[1];
        return Math.hypot(dLon, dLat) < 0.24;
      })
      .sort((a, b) => a.rank - b.rank);
    return cluster.length >= 2 ? cluster : [];
  }, [allSites, activeSiteId]);

  return (
    <div className="relative isolate w-full rounded-2xl border border-[#d4af73]/25 bg-[#161513] overflow-hidden shadow-2xl">
      {/* Top Toolbar: Map Title + Satellite Base Layer Switcher + Semantic Zoom Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 border-b border-white/10 bg-[#1c1a17]/95 text-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <Compass className="w-4 h-4 text-[#d4af73]" />
          <span className="font-semibold text-[#efe6d6]">
            {selectedProvince === 'ALL' ? '中国古建筑卫星舆图' : `${selectedProvince} · 卫星舆图`}
          </span>
          <span className="text-[11px] text-[#9b907f]">（{sites.length} 处）</span>

          {selectedProvince !== 'ALL' && (
            <button
              onClick={() => onSelectProvince('ALL')}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/8 hover:bg-white/15 text-[11px] text-[#e7c47d] transition"
            >
              <RotateCcw className="w-3 h-3" />
              返回全国
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Base Map Mode Switcher */}
          <div className="flex items-center gap-0.5 bg-[#12110f] p-1 rounded-lg border border-white/10 text-[11px]">
            <Satellite className="w-3.5 h-3.5 text-[#d4af73] mx-1 hidden sm:block" />
            {(
              [
                ['gaode-sat', '高清卫星'],
                ['gaode-hybrid', '卫星+地名'],
                ['esri-sat', '全球地形'],
                ['ink', '水墨底图'],
              ] as Array<[BaseMapStyle, string]>
            ).map(([modeKey, label]) => (
              <button
                key={modeKey}
                onClick={() => setBaseStyle(modeKey)}
                className={`px-2 py-0.5 rounded font-medium transition ${
                  baseStyle === modeKey
                    ? 'bg-[#d4af73] text-[#181512] font-semibold'
                    : 'text-[#a39887] hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
            {onSwitchTo3DTerrain && (
              <button
                onClick={onSwitchTo3DTerrain}
                title="切换至 MapLibre 真实高程 3D 实景山川地形沙盘"
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded font-semibold bg-[#2b2318] hover:bg-[#3a2f1f] text-[#f4cc76] border border-[#d4af73]/40 ml-0.5 transition"
              >
                <Mountain className="w-3 h-3" />
                <span>3D 山川</span>
              </button>
            )}
          </div>

          {/* 4-Stage Semantic Zoom Switcher */}
          <div className="hidden md:flex items-center gap-0.5 bg-[#12110f] p-1 rounded-lg border border-white/10 text-[11px]">
            <Layers className="w-3.5 h-3.5 text-[#d4af73] mx-1" />
            {([1, 2, 3, 4] as LodStage[]).map((st) => {
              const active = lodStage === st;
              const labels: Record<LodStage, string> = {
                1: 'L1 星群',
                2: 'L2 简称',
                3: 'L3 朝代',
                4: 'L4 图卡',
              };
              return (
                <button
                  key={st}
                  onClick={() => jumpToStage(st)}
                  title={LOD_META[st].desc}
                  className={`px-2 py-0.5 rounded font-medium transition ${
                    active
                      ? 'bg-[#d4af73]/25 text-[#f7d78c] border border-[#d4af73]/50'
                      : 'text-[#9e9485] hover:text-white'
                  }`}
                >
                  {labels[st]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Leaflet Satellite Canvas */}
      <div className="relative w-full h-[420px] sm:h-[540px] lg:h-[585px]">
        <div ref={containerRef} className="w-full h-full z-0" />

        {/* Nearby Same-City Cluster Quick Switcher */}
        {nearbyClusterSites.length > 1 && (
          <div className="absolute top-3 left-3 z-[450] max-w-[calc(100%-150px)] flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-black/75 backdrop-blur-md border border-[#d4af73]/30 text-[11px] overflow-x-auto whitespace-nowrap shadow-lg">
            <span className="text-[#b5a895] shrink-0 mr-0.5">同域邻近 ({nearbyClusterSites.length}):</span>
            {nearbyClusterSites.map((s) => {
              const active = s.id === activeSiteId;
              const st = records[s.id]?.status || 'none';
              return (
                <button
                  key={s.id}
                  onClick={() => onSelectSite(s.id)}
                  className={`px-2 py-0.5 rounded-md font-medium transition shrink-0 flex items-center gap-1 ${
                    active
                      ? 'bg-[#d4af73] text-[#181512] font-semibold'
                      : 'bg-white/8 text-[#dfd4c2] hover:bg-white/15 hover:text-white'
                  }`}
                >
                  {st === 'visited' && <span className="w-1.5 h-1.5 rounded-full bg-[#34d399]" />}
                  {st === 'wishlist' && <span className="w-1.5 h-1.5 rounded-full bg-[#f46449]" />}
                  <span>{conciseMapName(s.shortName)}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Top-Right 1-Click "Fly to Rooftop Satellite View" Button */}
        <button
          onClick={flyToActiveRooftop}
          title="将卫星镜头直接俯冲推近到当前选中古建的屋顶上空（17级卫星特写）"
          className="absolute top-3 right-3 z-[450] flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/75 hover:bg-[#2a231a] backdrop-blur-md border border-[#d4af73]/45 text-xs font-semibold text-[#f5d284] shadow-lg transition"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>俯瞰当前古建屋顶</span>
        </button>

        {/* Bottom-Left Status HUD */}
        <div className="absolute bottom-3 left-3 z-[450] pointer-events-none flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-black/75 backdrop-blur-md border border-white/10 text-[11px] text-[#d5cab7]">
          <span className="font-mono font-semibold text-[#f2c96d]">
            Z{zoomLevel.toFixed(1)} · {LOD_META[lodStage].tag}
          </span>
          <span className="hidden sm:inline text-white/20">|</span>
          <span className="hidden sm:inline-flex items-center gap-2.5 text-[10.5px] text-[#bfb4a2]">
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#34d399]" />已去过
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#f46449]" />想去
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#f2c15a]" />国保点位
            </span>
          </span>
        </div>

        {/* Bottom-Right Zoom Controls */}
        <div className="absolute bottom-3 right-3 z-[450] flex flex-col gap-1 bg-black/75 backdrop-blur-md border border-white/10 rounded-lg p-1">
          <button
            onClick={() => mapRef.current?.zoomIn(1)}
            title="放大卫星图（最高 18 级院落屋顶特写）"
            className="p-1.5 rounded text-[#dfd5c5] hover:bg-white/10 hover:text-white transition"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => mapRef.current?.zoomOut(1)}
            title="缩小卫星图"
            className="p-1.5 rounded text-[#dfd5c5] hover:bg-white/10 hover:text-white transition"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={resetView}
            title="复位全国视图"
            className="p-1.5 rounded text-[#dfd5c5] hover:bg-white/10 hover:text-white transition"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

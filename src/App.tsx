import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Star,
  Download,
  Upload,
  Search,
  MapPin,
  Calendar,
  FileText,
  X,
  RotateCcw,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  Trophy,
  ArrowUpDown,
  Satellite,
  Box,
  Mountain,
  Bookmark,
} from 'lucide-react';
import {
  HERITAGE_SITES,
  shortDynastyLabel,
  type ArchCategory,
  type EraCategory,
  type HeritageSite,
} from './data/heritageSites';
import { ARCH_COLLECTIONS, type ArchCollection } from './data/archCollections';
import { GeoMapCanvas } from './components/GeoMapCanvas';
import { useCheckInStore } from './hooks/useCheckInStore';
import { hasFine3DModel } from './three/fineModelRegistry';

const Terrain3DCanvas = lazy(() =>
  import('./components/Terrain3DCanvas').then((m) => ({ default: m.Terrain3DCanvas }))
);
const ArchStudio3D = lazy(() =>
  import('./components/ArchStudio3D').then((m) => ({ default: m.ArchStudio3D }))
);

type StatusFilter = 'all' | 'visited' | 'wishlist' | 'unmarked' | 'T0';
type SortMode = 'rank' | 'era-asc' | 'status';

const PHOTO_VER = 'v5';
const BASE_URL = import.meta.env.BASE_URL;
const heroSrc = (id: string) => `${BASE_URL}photos/${id}.jpg?${PHOTO_VER}`;
const thumbSrc = (id: string) => `${BASE_URL}thumbs/${id}.jpg?${PHOTO_VER}`;

function readInitialUrlState() {
  if (typeof window === 'undefined') {
    return {
      siteId: 'foguangsi',
      province: 'ALL',
      collectionId: null as string | null,
      mapMode: '2d' as '2d' | '3d-terrain',
      studio3DSiteId: null as string | null,
    };
  }
  const params = new URLSearchParams(window.location.search);
  const rawSite = params.get('site');
  const validSite = rawSite && HERITAGE_SITES.some((s) => s.id === rawSite) ? rawSite : 'foguangsi';
  const rawProv = params.get('prov');
  const validProv =
    rawProv && HERITAGE_SITES.some((s) => s.province === rawProv) ? rawProv : 'ALL';
  const rawCol = params.get('col');
  const validCol = rawCol && ARCH_COLLECTIONS.some((c) => c.id === rawCol) ? rawCol : null;
  const mapMode: '2d' | '3d-terrain' = params.get('mode') === '3d' ? '3d-terrain' : '2d';
  const wantStudio = params.get('studio') === '1' && hasFine3DModel(validSite);
  return {
    siteId: validSite,
    province: validProv,
    collectionId: validCol,
    mapMode,
    studio3DSiteId: wantStudio ? validSite : null,
  };
}

export const App: React.FC = () => {
  const { records, setStatus, updateDetails, exportBackup, importBackup } = useCheckInStore();
  const init = useMemo(() => readInitialUrlState(), []);

  const [selectedProvince, setSelectedProvince] = useState<string>(init.province);
  const [selectedCollectionId, setSelectedCollectionId] = useState<string | null>(init.collectionId);
  const [activeSiteId, setActiveSiteId] = useState<string>(init.siteId);

  // Filters & Sort
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [eraFilter, setEraFilter] = useState<EraCategory | 'ALL'>('ALL');
  const [catFilter, setCatFilter] = useState<ArchCategory | 'ALL'>('ALL');
  const [sortMode, setSortMode] = useState<SortMode>('rank');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const decodedSetRef = useRef<Set<string>>(new Set());
  const [heroReady, setHeroReady] = useState<boolean>(false);
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);
  const [flyRequest, setFlyRequest] = useState<{ siteId: string; zoom: number; seq: number } | null>(null);
  const [fitBoundsSeq, setFitBoundsSeq] = useState<number>(0);
  const [mapMode, setMapMode] = useState<'2d' | '3d-terrain'>(init.mapMode);
  const [studio3DSiteId, setStudio3DSiteId] = useState<string | null>(init.studio3DSiteId);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Keep URL query params synced with current site / province / collection / 3D mode / 3D studio so refresh stays in place
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    params.set('site', activeSiteId);
    if (selectedProvince !== 'ALL') params.set('prov', selectedProvince);
    else params.delete('prov');
    if (selectedCollectionId) params.set('col', selectedCollectionId);
    else params.delete('col');
    if (mapMode === '3d-terrain') params.set('mode', '3d');
    else params.delete('mode');
    if (studio3DSiteId) params.set('studio', '1');
    else params.delete('studio');
    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`;
    window.history.replaceState(null, '', nextUrl);
  }, [activeSiteId, selectedProvince, selectedCollectionId, mapMode, studio3DSiteId]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  // Global stats & province options
  const { stats, provinceOptions } = useMemo(() => {
    let visitedTotal = 0;
    let wishlistTotal = 0;
    const allProvMap = new Map<string, number>();
    const visitedProvs = new Set<string>();

    for (const s of HERITAGE_SITES) {
      allProvMap.set(s.province, (allProvMap.get(s.province) || 0) + 1);
      const st = records[s.id]?.status || 'none';
      if (st === 'visited') {
        visitedTotal++;
        visitedProvs.add(s.province);
      }
      if (st === 'wishlist') wishlistTotal++;
    }

    const sortedProvs = [...allProvMap.entries()].sort((a, b) => b[1] - a[1]);
    return {
      stats: {
        visitedTotal,
        wishlistTotal,
        visitedProvCount: visitedProvs.size,
        totalProvCount: allProvMap.size,
      },
      provinceOptions: sortedProvs,
    };
  }, [records]);

  const activeCollection: ArchCollection | null = useMemo(() => {
    if (!selectedCollectionId) return null;
    return ARCH_COLLECTIONS.find((c) => c.id === selectedCollectionId) || null;
  }, [selectedCollectionId]);

  const collectionProgressMap = useMemo(() => {
    const out: Record<string, { visited: number; total: number }> = {};
    for (const col of ARCH_COLLECTIONS) {
      let visited = 0;
      for (const id of col.siteIds) {
        if (records[id]?.status === 'visited') visited++;
      }
      out[col.id] = { visited, total: col.siteIds.length };
    }
    return out;
  }, [records]);

  const handleSelectCollection = useCallback((colId: string | null) => {
    if (!colId || colId === selectedCollectionId) {
      setSelectedCollectionId(null);
      return;
    }
    const col = ARCH_COLLECTIONS.find((c) => c.id === colId);
    if (!col) return;
    setSelectedCollectionId(col.id);
    // Clear conflicting filters so every monument in the collection appears cleanly on the map
    setSelectedProvince('ALL');
    setStatusFilter('all');
    setEraFilter('ALL');
    setCatFilter('ALL');
    setSearchQuery('');
    if (col.siteIds.length > 0) {
      setHeroReady(decodedSetRef.current.has(col.siteIds[0]));
      setActiveSiteId(col.siteIds[0]);
    }
    setFitBoundsSeq((n) => n + 1);
  }, [selectedCollectionId]);

  // Filtered & Sorted sites
  const filteredSites = useMemo(() => {
    const colSet = activeCollection ? new Set(activeCollection.siteIds) : null;
    const matched = HERITAGE_SITES.filter((site) => {
      if (colSet && !colSet.has(site.id)) return false;
      if (selectedProvince !== 'ALL' && site.province !== selectedProvince) return false;

      const st = records[site.id]?.status || 'none';
      if (statusFilter === 'visited' && st !== 'visited') return false;
      if (statusFilter === 'wishlist' && st !== 'wishlist') return false;
      if (statusFilter === 'unmarked' && st !== 'none') return false;
      if (statusFilter === 'T0' && site.tier !== 'T0') return false;

      if (eraFilter !== 'ALL' && site.eraCategory !== eraFilter) return false;
      if (catFilter !== 'ALL' && !site.categories.includes(catFilter)) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = `#${site.rank} ${site.name} ${site.province} ${site.city} ${site.county} ${site.dynasty} ${site.highlights} ${site.categories.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return matched.sort((a, b) => {
      // Preserve curated chronological/canonical order inside a collection unless user chose a specific sort
      if (activeCollection && sortMode === 'rank') {
        return activeCollection.siteIds.indexOf(a.id) - activeCollection.siteIds.indexOf(b.id);
      }
      if (sortMode === 'era-asc') {
        return a.eraYear - b.eraYear || a.rank - b.rank;
      }
      if (sortMode === 'status') {
        const weight = (id: string) => {
          const st = records[id]?.status;
          return st === 'visited' ? 0 : st === 'wishlist' ? 1 : 2;
        };
        return weight(a.id) - weight(b.id) || a.rank - b.rank;
      }
      return a.rank - b.rank;
    });
  }, [activeCollection, selectedProvince, records, statusFilter, eraFilter, catFilter, searchQuery, sortMode]);

  const activeSite: HeritageSite = useMemo(() => {
    return HERITAGE_SITES.find((s) => s.id === activeSiteId) || filteredSites[0] || HERITAGE_SITES[0];
  }, [activeSiteId, filteredSites]);

  const activeIndexInFiltered = useMemo(() => {
    return filteredSites.findIndex((s) => s.id === activeSite.id);
  }, [filteredSites, activeSite.id]);

  const stepSite = useCallback(
    (delta: number) => {
      const list = filteredSites.length > 0 ? filteredSites : HERITAGE_SITES.slice().sort((a, b) => a.rank - b.rank);
      const idx = list.findIndex((s) => s.id === activeSite.id);
      const nextIdx = idx === -1 ? 0 : (idx + delta + list.length) % list.length;
      const nextId = list[nextIdx].id;
      setHeroReady(decodedSetRef.current.has(nextId));
      setActiveSiteId(nextId);
    },
    [filteredSites, activeSite.id]
  );

  // Preload adjacent hero photos
  useEffect(() => {
    const list = filteredSites.length > 0 ? filteredSites : HERITAGE_SITES;
    const idx = list.findIndex((s) => s.id === activeSite.id);
    const neighbors = [
      list[(idx + 1 + list.length) % list.length],
      list[(idx - 1 + list.length) % list.length],
      list[(idx + 2 + list.length) % list.length],
    ].filter(Boolean);

    for (const nb of neighbors) {
      if (decodedSetRef.current.has(nb.id)) continue;
      const img = new Image();
      img.src = heroSrc(nb.id);
      img.onload = () => decodedSetRef.current.add(nb.id);
    }
  }, [activeSite.id, filteredSites]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'Escape' && lightboxOpen) {
        setLightboxOpen(false);
      } else if (e.key === 'ArrowRight') {
        stepSite(1);
      } else if (e.key === 'ArrowLeft') {
        stepSite(-1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, stepSite]);

  const activeRecord = records[activeSite.id];
  const activeStatus = activeRecord?.status || 'none';

  const handleSelectSite = useCallback((id: string) => {
    setHeroReady(decodedSetRef.current.has(id));
    setActiveSiteId(id);
  }, []);

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const count = await importBackup(file);
      showToast(`已成功导入 ${count} 条古建打卡记录`);
    } catch {
      showToast('导入失败：请确认选择的是导出的 JSON 备份文件');
    } finally {
      e.target.value = '';
    }
  };

  const hasActiveFilters =
    Boolean(selectedCollectionId) || selectedProvince !== 'ALL' || statusFilter !== 'all' || eraFilter !== 'ALL' || catFilter !== 'ALL' || Boolean(searchQuery);

  return (
    <div className="min-h-screen bg-[#121110] text-[#efe9df] pb-12">
      {toastMsg && (
        <div className="fixed top-4 right-4 z-[1100] px-4 py-2.5 rounded-xl bg-[#25211c] border border-[#d4af73] text-xs font-medium text-[#f8eedc] shadow-2xl">
          {toastMsg}
        </div>
      )}

      {/* Clean Symmetric Header */}
      <header className="border-b border-[#d4af73]/15 bg-[#171513]/95 sticky top-0 z-30 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#c95338] to-[#8f291b] flex items-center justify-center font-serif font-bold text-white text-base shadow-md border border-[#f5cf76]/30">
              营造
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold tracking-wide text-[#f6efe2]">
                  华夏营造录 · 中国古建筑寻访舆图
                </h1>
                <span className="hidden sm:inline-block text-[11px] px-2 py-0.5 rounded-full bg-[#d4af73]/15 text-[#e7c47d] border border-[#d4af73]/30">
                  收录 {HERITAGE_SITES.length} 处国保名迹
                </span>
              </div>
              <p className="text-[11px] text-[#9f9585]">
                高清卫星底图支持 18 级无极放大俯瞰古建院落屋顶 · 四级语义标签（星群 → 简称 → 朝代 → 实拍微卡）
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <div className="flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-[#201d19] border border-white/10">
              <button
                onClick={() => setStatusFilter(statusFilter === 'visited' ? 'all' : 'visited')}
                className="flex items-center gap-1.5 hover:opacity-85 transition"
                title="点击仅看已去过"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#34d399]" />
                <span className="text-[#bfb5a4]">已去过</span>
                <strong className="text-[#34d399] font-mono text-sm">
                  {stats.visitedTotal}/{HERITAGE_SITES.length}
                </strong>
              </button>
              <div className="w-px h-3.5 bg-white/10" />
              <button
                onClick={() => setStatusFilter(statusFilter === 'wishlist' ? 'all' : 'wishlist')}
                className="flex items-center gap-1.5 hover:opacity-85 transition"
                title="点击仅看想去清单"
              >
                <Star className="w-3.5 h-3.5 text-[#f46449]" />
                <span className="text-[#bfb5a4]">想去</span>
                <strong className="text-[#f46449] font-mono text-sm">{stats.wishlistTotal}</strong>
              </button>
              <div className="hidden md:block w-px h-3.5 bg-white/10" />
              <div className="hidden md:flex items-center gap-1.5">
                <span className="text-[#bfb5a4]">点亮省份</span>
                <strong className="text-[#e7c47d] font-mono">
                  {stats.visitedProvCount}/{stats.totalProvCount}
                </strong>
              </div>
            </div>

            <button
              onClick={exportBackup}
              title="导出打卡数据 JSON 备份"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#221f1b] hover:bg-[#2c2823] border border-white/10 text-[#d9cebc] transition"
            >
              <Download className="w-3.5 h-3.5 text-[#d4af73]" />
              <span className="hidden sm:inline">导出足迹</span>
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              title="导入打卡 JSON 备份"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#221f1b] hover:bg-[#2c2823] border border-white/10 text-[#d9cebc] transition"
            >
              <Upload className="w-3.5 h-3.5 text-[#d4af73]" />
              <span className="hidden sm:inline">导入</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
        </div>
      </header>

      {/* Filter, Sort & Search Bar */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-4">
        <div className="rounded-xl bg-[#191715] border border-white/10 p-3 flex flex-wrap items-center justify-between gap-2.5 text-xs">
          <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap">
            {(
              [
                ['all', `全部 (${HERITAGE_SITES.length})`],
                ['T0', '★ T0 镇国之宝'],
                ['visited', `✓ 已去过 (${stats.visitedTotal})`],
                ['wishlist', `★ 想去 (${stats.wishlistTotal})`],
                ['unmarked', '未标记'],
              ] as Array<[StatusFilter, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setStatusFilter(key)}
                className={`px-2.5 py-1 rounded-md font-medium transition ${
                  statusFilter === key
                    ? 'bg-[#d4af73] text-[#181512] font-semibold'
                    : 'bg-[#221f1c] text-[#b4aa99] hover:text-white border border-white/5'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Province Filter */}
            <select
              value={selectedProvince}
              onChange={(e) => setSelectedProvince(e.target.value)}
              className="bg-[#221f1c] text-[#e5dccb] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#d4af73]"
            >
              <option value="ALL">全部省份 ({provinceOptions.length})</option>
              {provinceOptions.map(([prov, cnt]) => (
                <option key={prov} value={prov}>
                  {prov} ({cnt})
                </option>
              ))}
            </select>

            {/* Sort Selector */}
            <div className="flex items-center gap-1 bg-[#221f1c] border border-white/10 rounded-lg px-2 py-1">
              <ArrowUpDown className="w-3.5 h-3.5 text-[#d4af73]" />
              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                className="bg-transparent text-[#f0e6d6] text-xs focus:outline-none cursor-pointer"
              >
                <option value="rank" className="bg-[#1c1a17]">按综合排名 (NO.1→{HERITAGE_SITES.length})</option>
                <option value="era-asc" className="bg-[#1c1a17]">按建造年代由古及今</option>
                <option value="status" className="bg-[#1c1a17]">按已打卡 / 心愿优先</option>
              </select>
            </div>

            <select
              value={eraFilter}
              onChange={(e) => setEraFilter(e.target.value as EraCategory | 'ALL')}
              className="bg-[#221f1c] text-[#e5dccb] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#d4af73]"
            >
              <option value="ALL">全部朝代</option>
              <option value="唐五代">唐 · 五代（含北魏）</option>
              <option value="宋辽金">宋 · 辽 · 金</option>
              <option value="元代">元代遗构</option>
              <option value="明清">明 · 清巅峰</option>
            </select>

            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value as ArchCategory | 'ALL')}
              className="bg-[#221f1c] text-[#e5dccb] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#d4af73]"
            >
              <option value="ALL">全部营造看点</option>
              <option value="木构">大木作 · 斗拱楼阁</option>
              <option value="壁画">寺观巨幅壁画</option>
              <option value="彩塑">悬塑 · 彩塑神品</option>
              <option value="砖石琉璃塔">古塔 · 琉璃宝塔</option>
              <option value="石窟崖阁">石窟 · 悬崖飞阁</option>
              <option value="古城衙署">古城 · 州衙大院</option>
            </select>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#9a9080] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜古建 / 城市 / 唐构..."
                className="bg-[#221f1c] text-[#efe9df] placeholder-[#7f7668] border border-white/10 rounded-lg pl-8 pr-7 py-1.5 text-xs w-40 sm:w-48 focus:outline-none focus:border-[#d4af73]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#9a9080] hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {hasActiveFilters && (
              <button
                onClick={() => {
                  setSelectedCollectionId(null);
                  setSelectedProvince('ALL');
                  setStatusFilter('all');
                  setEraFilter('ALL');
                  setCatFilter('ALL');
                  setSearchQuery('');
                }}
                className="flex items-center gap-1 px-2 py-1 text-xs text-[#d8896c] hover:underline"
              >
                <RotateCcw className="w-3 h-3" />
                重置
              </button>
            )}
          </div>
        </div>

        {/* Curated Ancient Architecture Collections Strip (唐代木构 / 八大辽构 / 五代木构 / 四大石窟 ...) */}
        <div className="mt-2.5 rounded-xl bg-[#171513] border border-white/8 px-3 py-2 flex items-center gap-2 overflow-x-auto whitespace-nowrap text-xs">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#d4af73] shrink-0 pr-1 border-r border-white/10">
            <Bookmark className="w-3.5 h-3.5" />
            <span>古建集合</span>
          </span>
          <button
            onClick={() => setSelectedCollectionId(null)}
            className={`px-2.5 py-1 rounded-lg font-medium transition shrink-0 ${
              !selectedCollectionId
                ? 'bg-[#2a2620] text-[#f5ecd9] border border-[#d4af73]/45'
                : 'text-[#a39988] hover:text-white hover:bg-white/5'
            }`}
          >
            全部 ({HERITAGE_SITES.length})
          </button>
          {ARCH_COLLECTIONS.map((col) => {
            const isSel = selectedCollectionId === col.id;
            const prog = collectionProgressMap[col.id];
            const completed = prog.visited === prog.total && prog.total > 0;
            return (
              <button
                key={col.id}
                onClick={() => handleSelectCollection(col.id)}
                title={`${col.name} · ${col.subtitle}`}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-medium transition shrink-0 border ${
                  isSel
                    ? 'bg-[#262119] text-[#faf2e3] shadow-sm'
                    : 'bg-[#1e1c19] text-[#cfc4b2] border-white/6 hover:border-white/20 hover:text-white'
                }`}
                style={isSel ? { borderColor: col.accent } : undefined}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: completed ? '#34d399' : col.accent }}
                />
                <span>{col.shortName}</span>
                <span
                  className={`font-mono text-[10.5px] px-1.5 py-0.2 rounded ${
                    completed
                      ? 'bg-[#34d399]/20 text-[#6ee7b7]'
                      : isSel
                        ? 'bg-white/12 text-[#f6e4bc]'
                        : 'bg-white/6 text-[#9e9382]'
                  }`}
                >
                  {prog.visited}/{prog.total}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Collection Dossier Banner with Clickable Member Checklist */}
        {activeCollection && (
          <div
            className="mt-2.5 rounded-xl bg-[#1a1714] border px-4 py-3 space-y-2.5"
            style={{ borderColor: `${activeCollection.accent}55` }}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-0.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: activeCollection.accent }}
                  />
                  <h2 className="text-sm font-bold text-[#faf2e2]">{activeCollection.name}</h2>
                  <span
                    className="text-[10.5px] font-mono px-2 py-0.5 rounded-full border"
                    style={{
                      color: activeCollection.accent,
                      borderColor: `${activeCollection.accent}55`,
                      backgroundColor: `${activeCollection.accent}18`,
                    }}
                  >
                    {activeCollection.badge}
                  </span>
                  <span className="text-[11px] font-mono text-[#6ee7b7]">
                    已打卡 {collectionProgressMap[activeCollection.id].visited} / {collectionProgressMap[activeCollection.id].total}
                  </span>
                </div>
                <p className="text-xs text-[#c7bca9] leading-relaxed">{activeCollection.subtitle}</p>
                {activeCollection.note && (
                  <p className="text-[11px] text-[#9b907f]">{activeCollection.note}</p>
                )}
              </div>
              <button
                onClick={() => setSelectedCollectionId(null)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/8 hover:bg-white/15 text-xs text-[#e3d9c8] shrink-0 transition"
              >
                <X className="w-3.5 h-3.5" />
                <span>退出集合</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {activeCollection.siteIds.map((sid, idx) => {
                const s = HERITAGE_SITES.find((x) => x.id === sid);
                if (!s) return null;
                const st = records[sid]?.status || 'none';
                const isAct = activeSite.id === sid;
                return (
                  <button
                    key={sid}
                    onClick={() => {
                      handleSelectSite(sid);
                      setFlyRequest((prev) => ({ siteId: sid, zoom: 11.5, seq: (prev?.seq || 0) + 1 }));
                    }}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs border transition ${
                      isAct
                        ? 'bg-[#2c251b] text-[#fff6e5] font-semibold'
                        : 'bg-[#141311] text-[#d0c5b4] border-white/8 hover:border-white/25 hover:text-white'
                    }`}
                    style={isAct ? { borderColor: activeCollection.accent } : undefined}
                  >
                    <span className="font-mono text-[10px] text-[#8d8272]">{idx + 1}.</span>
                    {st === 'visited' ? (
                      <CheckCircle2 className="w-3 h-3 text-[#34d399]" />
                    ) : st === 'wishlist' ? (
                      <Star className="w-3 h-3 text-[#f46449]" />
                    ) : (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#6d6558]" />
                    )}
                    <span>{s.shortName}</span>
                    <span className="text-[10px] text-[#938878]">· {shortDynastyLabel(s)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Main Two-Column Workspace */}
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 7 Cols: Unified National Map (2D Satellite / 3D Terrain) + Ranked Gallery */}
        <div className="lg:col-span-7 space-y-5 min-w-0">
          {mapMode === '2d' ? (
            <GeoMapCanvas
              sites={filteredSites}
              allSites={HERITAGE_SITES}
              activeSiteId={activeSite.id}
              onSelectSite={handleSelectSite}
              records={records}
              selectedProvince={selectedProvince}
              onSelectProvince={setSelectedProvince}
              flyRequest={flyRequest}
              fitBoundsSeq={fitBoundsSeq}
              onSwitchTo3DTerrain={() => setMapMode('3d-terrain')}
            />
          ) : (
            <Suspense
              fallback={
                <div className="w-full h-[540px] rounded-2xl border border-[#d4af73]/25 bg-[#161513] flex items-center justify-center text-xs text-[#d4af73]">
                  正在加载 3D 实景山川地形沙盘…
                </div>
              }
            >
              <Terrain3DCanvas
                sites={filteredSites}
                allSites={HERITAGE_SITES}
                activeSiteId={activeSite.id}
                onSelectSite={handleSelectSite}
                records={records}
                onSwitchTo2D={() => setMapMode('2d')}
                hasFine3D={hasFine3DModel(activeSite.id)}
                onOpenFine3D={() => setStudio3DSiteId(activeSite.id)}
              />
            </Suspense>
          )}

          {/* Ranked Gallery Cards Grid below map */}
          <section className="rounded-2xl border border-white/10 bg-[#171614] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-[#e9bc5b]" />
                <h2 className="text-sm font-bold text-[#f4ecde]">
                  古建排行榜与名录（{filteredSites.length} 处）
                </h2>
              </div>
              <span className="text-[11px] text-[#9a8f7e]">
                按木构断代稀缺度与彩塑壁画学术价值综合排定 NO.01–NO.{HERITAGE_SITES.length}
              </span>
            </div>

            {filteredSites.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#9c9181]">
                当前筛选条件下暂无古建，点击上方「重置」恢复全部名录。
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5 max-h-[520px] overflow-y-auto pr-1">
                {filteredSites.map((site) => {
                  const st = records[site.id]?.status || 'none';
                  const selected = site.id === activeSite.id;
                  const isTop10 = site.rank <= 10;

                  return (
                    <div
                      key={site.id}
                      onClick={() => handleSelectSite(site.id)}
                      className={`gallery-card-item group cursor-pointer rounded-xl border p-2.5 flex gap-2.5 items-center transition-colors duration-150 ${
                        selected
                          ? 'bg-[#28231d] border-[#d4af73] shadow-md'
                          : 'bg-[#1d1b18] border-white/8 hover:border-[#d4af73]/45 hover:bg-[#23201c]'
                      }`}
                    >
                      <div className="w-14 h-14 rounded-lg overflow-hidden bg-[#131210] border border-white/10 shrink-0 relative">
                        <img
                          src={thumbSrc(site.id)}
                          alt={site.shortName}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <span
                          className={`absolute top-0.5 left-0.5 px-1.5 py-0.2 rounded text-[9.5px] font-mono font-bold shadow ${
                            isTop10
                              ? 'bg-gradient-to-r from-[#f0c059] to-[#d4962a] text-[#181410]'
                              : 'bg-black/75 text-[#e6c884] border border-[#d4af73]/30'
                          }`}
                        >
                          #{site.rank}
                        </span>
                        {hasFine3DModel(site.id) && (
                          <span className="absolute bottom-0.5 right-0.5 px-1 py-0.2 rounded bg-[#181410]/90 border border-[#f0c059]/70 text-[9px] font-mono font-bold text-[#f7d586] shadow">
                            3D
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <h3 className="text-xs font-bold text-[#f3eadb] truncate">{site.shortName}</h3>
                          {st === 'visited' && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#34d399]/15 text-[#34d399] font-semibold shrink-0">
                              ✓ 已去
                            </span>
                          )}
                          {st === 'wishlist' && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#f46449]/15 text-[#f46449] font-semibold shrink-0">
                              ★ 想去
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#a79c8b] truncate mt-0.5">
                          {site.province} · {site.city.replace('市', '')}
                          {site.county}
                        </p>
                        <p className="text-[10px] text-[#887e6e] truncate mt-0.5">
                          公元{site.eraYear}年 · {shortDynastyLabel(site)} · {site.categories[0]}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right 5 Cols: Sticky Real Photography Hero & Personal Check-in Dossier */}
        <aside className="lg:col-span-5 lg:sticky lg:top-[74px] space-y-4 min-w-0">
          <div className="rounded-2xl border border-[#d4af73]/25 bg-[#181614] overflow-hidden shadow-2xl">
            <div className="relative w-full h-[270px] sm:h-[320px] bg-[#131210] overflow-hidden group">
              <img
                src={thumbSrc(activeSite.id)}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover scale-105 blur-sm opacity-75"
              />
              <img
                key={activeSite.id}
                ref={(el) => {
                  if (el && el.complete && el.naturalWidth > 0) {
                    decodedSetRef.current.add(activeSite.id);
                    if (!heroReady) setHeroReady(true);
                  }
                }}
                src={heroSrc(activeSite.id)}
                alt={activeSite.name}
                decoding="async"
                onLoad={() => {
                  decodedSetRef.current.add(activeSite.id);
                  setHeroReady(true);
                }}
                onClick={() => setLightboxOpen(true)}
                className={`relative w-full h-full object-cover cursor-zoom-in transition-all duration-200 group-hover:scale-[1.02] ${
                  heroReady ? 'opacity-100' : 'opacity-0'
                }`}
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#181614] via-black/20 to-black/35 pointer-events-none" />

              <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-md bg-gradient-to-r from-[#f0c059] to-[#cf9128] text-[#181410] shadow">
                    NO.{String(activeSite.rank).padStart(2, '0')}
                  </span>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-black/65 backdrop-blur-md text-[#ede2d0] border border-white/15">
                    公元 {activeSite.eraYear} 年
                  </span>
                  {activeStatus === 'visited' && (
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#123d2c]/90 border border-[#34d399]/60 text-[#6ee7b7] backdrop-blur-md">
                      ✓ 已去过
                    </span>
                  )}
                  {activeStatus === 'wishlist' && (
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#441d16]/90 border border-[#f46449]/60 text-[#fca5a5] backdrop-blur-md">
                      ★ 想去
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {hasFine3DModel(activeSite.id) && (
                    <button
                      onClick={() => setStudio3DSiteId(activeSite.id)}
                      title="打开精雕 3D 营造拆解工坊（可逐层爆炸拆解与斗拱特写）"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-[#f0c059] to-[#cf9128] hover:brightness-105 text-[11px] font-bold text-[#181410] shadow-lg transition"
                    >
                      <Box className="w-3.5 h-3.5" />
                      <span>3D 拆解</span>
                    </button>
                  )}
                  <button
                    onClick={() => {
                      if (mapMode === '3d-terrain') {
                        setMapMode('2d');
                      }
                      setFlyRequest((prev) => ({
                        siteId: activeSite.id,
                        zoom: 16.5,
                        seq: (prev?.seq || 0) + 1,
                      }));
                    }}
                    title="在左侧卫星图上俯瞰该古建屋顶与院落格局"
                    className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-black/65 hover:bg-[#2b2319]/90 backdrop-blur-md border border-[#d4af73]/45 text-[11px] font-semibold text-[#f5d284] transition"
                  >
                    <Satellite className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">卫星俯瞰</span>
                  </button>
                  <button
                    onClick={() => setMapMode(mapMode === '3d-terrain' ? '2d' : '3d-terrain')}
                    title="在 3D 实景山川地形沙盘中查看周边山势"
                    className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-black/65 hover:bg-[#2b2319]/90 backdrop-blur-md border border-white/15 text-[11px] font-medium text-[#e9dfd0] transition"
                  >
                    <Mountain className="w-3.5 h-3.5 text-[#f0c568]" />
                  </button>
                  <button
                    onClick={() => stepSite(-1)}
                    title="上一处古建 (快捷键 ←)"
                    className="p-1.5 rounded-lg bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/15 text-[#e9dfd0] transition"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => stepSite(1)}
                    title="下一处古建 (快捷键 →)"
                    className="p-1.5 rounded-lg bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/15 text-[#e9dfd0] transition"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setLightboxOpen(true)}
                    title="全屏查看高清大图"
                    className="p-1.5 rounded-lg bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/15 text-[#e9dfd0] transition"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="absolute bottom-2.5 inset-x-4 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#dfd3c0]">
                  <MapPin className="w-3.5 h-3.5 text-[#d4af73]" />
                  <button
                    onClick={() =>
                      setSelectedProvince(selectedProvince === activeSite.province ? 'ALL' : activeSite.province)
                    }
                    className="hover:text-white underline-offset-2 hover:underline"
                    title="点击聚焦该省"
                  >
                    {activeSite.province}
                  </button>
                  <span>·</span>
                  <span>{activeSite.city}</span>
                  <span>·</span>
                  <span>{activeSite.county}</span>
                  {activeIndexInFiltered >= 0 && (
                    <span className="ml-auto text-[11px] font-mono text-white/60">
                      {activeIndexInFiltered + 1} / {filteredSites.length}
                    </span>
                  )}
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-[#faf3e6] leading-snug drop-shadow">
                  {activeSite.name}
                </h2>
              </div>
            </div>

            <div className="p-4 sm:p-5 pt-3 space-y-4">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-[#e3be7a] font-semibold">{activeSite.dynasty}</span>
                <span className="text-white/20 mx-0.5">·</span>
                {activeSite.categories.map((cat) => (
                  <span
                    key={cat}
                    className="text-[11px] px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[#c5bba9]"
                  >
                    {cat}
                  </span>
                ))}
              </div>

              {hasFine3DModel(activeSite.id) && (
                <button
                  onClick={() => setStudio3DSiteId(activeSite.id)}
                  className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-[#2c2317] via-[#241d15] to-[#1d1812] hover:from-[#362b1c] border border-[#d4af73]/45 text-left transition group shadow-md"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#f0c059] to-[#c68420] flex items-center justify-center text-[#181410] shrink-0 shadow">
                      <Box className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#f9e1a0]">
                        精雕 3D 营造拆解工坊已上线（首作）
                      </div>
                      <div className="text-[11px] text-[#c4b69e] truncate">
                        支持五层爆炸拆解、七铺作斗拱特写、内部月梁大叉手与白模视图
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#f2c66d] group-hover:translate-x-0.5 transition shrink-0">
                    进入把玩 →
                  </span>
                </button>
              )}

              <div className="rounded-xl bg-[#201d19] border border-[#d4af73]/20 p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#e9dfd0]">我的寻访打卡标记</span>
                  {activeStatus !== 'none' && (
                    <button
                      onClick={() => setStatus(activeSite.id, 'none')}
                      className="text-[11px] text-[#9b907f] hover:text-white"
                    >
                      清除标记
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() => setStatus(activeSite.id, activeStatus === 'visited' ? 'none' : 'visited')}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold border transition ${
                      activeStatus === 'visited'
                        ? 'bg-[#173d2e] border-[#34d399] text-[#6ee7b7] shadow-inner'
                        : 'bg-[#161513] border-white/10 text-[#c9bfb0] hover:border-[#34d399]/50 hover:text-white'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{activeStatus === 'visited' ? '✓ 已打卡去过' : '标记「我去过」'}</span>
                  </button>

                  <button
                    onClick={() => setStatus(activeSite.id, activeStatus === 'wishlist' ? 'none' : 'wishlist')}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold border transition ${
                      activeStatus === 'wishlist'
                        ? 'bg-[#3f1f19] border-[#f46449] text-[#fca5a5] shadow-inner'
                        : 'bg-[#161513] border-white/10 text-[#c9bfb0] hover:border-[#f46449]/50 hover:text-white'
                    }`}
                  >
                    <Star className="w-4 h-4" />
                    <span>{activeStatus === 'wishlist' ? '★ 已在心愿单' : '标记「想去」'}</span>
                  </button>
                </div>

                {activeStatus !== 'none' && (
                  <div className="pt-2 border-t border-white/10 grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
                    {activeStatus === 'visited' && (
                      <label className="sm:col-span-5 flex flex-col gap-1 text-[#b5aa99]">
                        <span className="inline-flex items-center gap-1 text-[11px]">
                          <Calendar className="w-3 h-3 text-[#34d399]" />
                          寻访日期
                        </span>
                        <input
                          type="date"
                          value={activeRecord?.visitedDate || ''}
                          onChange={(e) => updateDetails(activeSite.id, { visitedDate: e.target.value })}
                          className="bg-[#141311] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-[#efe9df] focus:outline-none focus:border-[#34d399]"
                        />
                      </label>
                    )}
                    <label className={`${activeStatus === 'visited' ? 'sm:col-span-7' : 'sm:col-span-12'} flex flex-col gap-1 text-[#b5aa99]`}>
                      <span className="inline-flex items-center gap-1 text-[11px]">
                        <FileText className="w-3 h-3 text-[#d4af73]" />
                        {activeStatus === 'visited' ? '观建随笔 / 印象' : '出行备忘'}
                      </span>
                      <input
                        type="text"
                        value={activeRecord?.note || ''}
                        onChange={(e) => updateDetails(activeSite.id, { note: e.target.value })}
                        placeholder={activeStatus === 'visited' ? '记录当时的天气、光线或震撼细节...' : '记录计划寻访的时间或路线...'}
                        className="bg-[#141311] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-[#efe9df] placeholder-[#6e6659] focus:outline-none focus:border-[#d4af73]"
                      />
                    </label>
                  </div>
                )}
              </div>

              <div className="space-y-3 text-xs leading-relaxed">
                <p className="text-[#e7dfd1] bg-[#141311] border border-white/8 rounded-xl p-3">
                  {activeSite.highlights}
                </p>

                <div className="space-y-1.5">
                  <h3 className="font-bold text-[#e7c47d]">现场必看三处细节</h3>
                  <ul className="space-y-1 text-[#cfc4b2]">
                    {activeSite.mustSeeDetails.map((detail, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-[#d4af73] font-mono font-bold">0{idx + 1}.</span>
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-2.5 rounded-xl bg-[#221d17] border border-[#d4af73]/20 text-[#d6c9b4]">
                  <strong className="text-[#f0cb83]">寻访贴士：</strong>
                  {activeSite.tips}
                </div>
              </div>
            </div>
          </div>
        </aside>
      </main>

      {lightboxOpen && (
        <div
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-[1000] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 cursor-zoom-out"
        >
          <div className="relative max-w-5xl max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
            <img
              src={heroSrc(activeSite.id)}
              alt={activeSite.name}
              className="max-w-full max-h-[84vh] rounded-xl border border-white/15 shadow-2xl object-contain"
            />
            <div className="mt-2 flex items-center justify-between text-xs text-[#e3d9c8]">
              <span>
                NO.{String(activeSite.rank).padStart(2, '0')} · {activeSite.name}（{activeSite.province} · {activeSite.city}{activeSite.county}）
              </span>
              <button
                onClick={() => setLightboxOpen(false)}
                className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white"
              >
                关闭预览 (Esc)
              </button>
            </div>
          </div>
        </div>
      )}
      {studio3DSiteId && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-[1000] bg-black/85 backdrop-blur-md flex items-center justify-center text-sm text-[#f0c568]">
              正在装配 3D 大木作营造工坊（3,000+ 构件）…
            </div>
          }
        >
          <ArchStudio3D siteId={studio3DSiteId} onClose={() => setStudio3DSiteId(null)} />
        </Suspense>
      )}
    </div>
  );
};

export default App;

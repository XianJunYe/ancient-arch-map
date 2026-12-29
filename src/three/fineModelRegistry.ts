export interface Fine3DModelMeta {
  siteId: string;
  title: string;
  subtitle: string;
  scaleNote: string;
  architecturalNotes: Array<{ layer: string; title: string; desc: string }>;
}

export const FINE_3D_MODELS: Record<string, Fine3DModelMeta> = {
  foguangsi: {
    siteId: 'foguangsi',
    title: '五台佛光寺东大殿 · 唐构大木作工坊',
    subtitle: '唐大中十一年（公元 857 年）· 梁思成实测比例 1:1 还原',
    scaleNote: '面阔七间 34.0m × 进深四间 17.66m · 金厢斗底槽 · 约 4m 深远出檐',
    architecturalNotes: [
      {
        layer: 'roof',
        title: '单檐庑殿顶 · 举折反宇与唐代鸱尾',
        desc: '坡度平缓（举高约 1:4.77）呈柔美凹曲面，四角起翘生出，正脊两端立内卷唐式大鸱尾，檐下密排圆椽出檐近四米。',
      },
      {
        layer: 'truss',
        title: '草栿暗阁 · 月梁与人字大叉手',
        desc: '严格遵从晚唐形制：天花板以下明栿做弧背月梁，天花板以上暗阁藏草栿承重；屋脊处仅用人字形大叉手托脊槠，不设宋明常见的垂直侏儒柱。',
      },
      {
        layer: 'ceiling',
        title: '唐代平闇天花 · 佛坛藻井格栅',
        desc: '全殿覆盖木作「平闇」方格天花板，将殿内礼佛空间与上部粗犷草栿暗阁分隔开来，明间佛坛正中设叠涩藻井；1937 年梁思成正是钻过此层平闇才揭开唐构草栿之谜。',
      },
      {
        layer: 'dougong',
        title: '七铺作双抄双下昂 · 斗拱之巅',
        desc: '外檐柱头铺作高达两米（近柱高一半），两跳弯曲华拱接两跳斜出批竹下昂，无普拍枋，栌斗直接坐于粗壮阑额之上。',
      },
      {
        layer: 'columns',
        title: '卷杀梭柱 · 生起侧脚与直棂窗',
        desc: '外檐柱自明间向转角逐级增高形成柔和“生起”曲线并微向内倾；明间至梢间设朱红版门配铜门钉，尽间设唐式直棂窗。',
      },
      {
        layer: 'podium',
        title: '台明石阶与金厢斗底槽佛坛',
        desc: '三道石阶踏道配垂带石；内外两圈柱网构成“金厢斗底槽”，内槽居中设五开间须弥座佛坛，供奉 35 尊唐代原塑。',
      },
    ],
  },
};

export function hasFine3DModel(siteId: string): boolean {
  return Boolean(FINE_3D_MODELS[siteId]);
}

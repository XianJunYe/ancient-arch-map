export type ArchArchetype =
  | 'tang-hall'
  | 'oct-pagoda'
  | 'glazed-pagoda'
  | 'square-pagoda'
  | 'cross-pavilion'
  | 'double-palace'
  | 'cliff-pavilion'
  | 'grotto-cliff'
  | 'interior-hall'
  | 'circular-temple'
  | 'ancient-town';

export type EraCategory = '唐五代' | '宋辽金' | '元代' | '明清';
export type ArchCategory = '木构' | '壁画' | '彩塑' | '砖石琉璃塔' | '石窟崖阁' | '古城衙署';
export type ShanxiRegion = '晋北' | '晋中' | '晋东南' | '晋南';

export interface Model3DSpec {
  archetype: ArchArchetype;
  bays: number;
  floors: number;
  roofStyle: 'wudian' | 'xieshan' | 'cross-xieshan' | 'zanjian' | 'helmet';
  tileColor: string;
  woodColor: string;
  wallColor?: string;
  interiorType?: 'xuansu-gold' | 'mural-cyan' | 'statues-ring';
  hasDragonPillars?: boolean;
  caption3D: string;
}

export interface HeritageSite {
  id: string;
  rank: number;
  eraYear: number;
  name: string;
  shortName: string;
  province: string;
  city: string;
  county: string;
  shanxiRegion?: ShanxiRegion;
  coords: [number, number]; // [lon, lat]
  eraCategory: EraCategory;
  dynasty: string;
  tier: 'T0' | 'T1';
  categories: ArchCategory[];
  highlights: string;
  mustSeeDetails: string[];
  tips: string;
  wikiQueries: string[];
  modelSpec: Model3DSpec;
}

/** Extract accurate concise dynasty tag (e.g. 北魏, 辽, 金, 五代, 隋, 西夏) from site.dynasty instead of coarse filter buckets */
export function shortDynastyLabel(site: HeritageSite): string {
  const full = site.dynasty;
  const head = full.split('·')[0].trim();

  if (/十六国/.test(head)) return '十六国—元';
  if (/北魏.*盛唐/.test(head)) return '北魏—唐';
  if (/北魏始建/.test(head) && /明清/.test(full)) return '北魏/明清';
  if (/北魏/.test(head)) return '北魏';
  if (/东汉/.test(head)) return '东汉';
  if (/吐蕃/.test(head)) return '吐蕃/清';
  if (/隋代/.test(head) && /元代/.test(full)) return '隋/元';
  if (/隋/.test(head)) return '隋';
  if (/西夏/.test(head)) return '西夏';
  if (/五代宋金元明清/.test(head)) return '五代—清';
  if (/五代/.test(head)) return '五代';
  if (/晚唐至南宋|唐至北宋|唐宋/.test(head)) return '唐宋';
  if (/唐/.test(head)) return '唐';
  if (/辽金/.test(head)) return '辽金';
  if (/辽/.test(head)) return '辽';
  if (/北宋至元/.test(head)) return '宋元';
  if (/北宋/.test(head)) return '北宋';
  if (/南宋/.test(head)) return '南宋';
  if (/金元明清/.test(head)) return '金—清';
  if (/金代/.test(head) && /明代/.test(full)) return '金/明';
  if (/^金/.test(head)) return '金';
  if (/宋元明/.test(head)) return '宋—明';
  if (/宋元/.test(head)) return '宋元';
  if (/宋/.test(head)) return '宋';
  if (/元明/.test(head)) return '元明';
  if (/^元/.test(head)) return '元';
  if (/明清|明末至清/.test(head) || (/^明/.test(head) && /清康熙|清乾隆|清代/.test(full))) return '明清';
  if (/清末民初/.test(head)) return '清末民初';
  if (/^清/.test(head)) return '清';
  if (/^明/.test(head)) return '明';

  if (site.eraCategory === '唐五代') return '唐五代';
  if (site.eraCategory === '宋辽金') return '宋辽金';
  if (site.eraCategory === '元代') return '元';
  return '明清';
}

export const HERITAGE_SITES: HeritageSite[] = [
  {
    "id": "foguangsi",
    "rank": 1,
    "eraYear": 857,
    "name": "五台佛光寺东大殿",
    "shortName": "佛光寺东大殿",
    "province": "山西",
    "city": "忻州市",
    "county": "五台县",
    "shanxiRegion": "晋北",
    "coords": [
      113.394809,
      38.870099
    ],
    "eraCategory": "唐五代",
    "dynasty": "唐大中十一年（857年）· 中国古建第一国宝",
    "tier": "T0",
    "categories": [
      "木构",
      "彩塑",
      "壁画"
    ],
    "highlights": "1937 年梁思成、林徽因据敦煌壁画寻获的“中国第一国宝”，打破日本学者“中国已无唐代木构”断言。集唐代木构、唐塑、唐壁画、唐墨迹四绝于一殿。",
    "mustSeeDetails": [
      "七开间单檐庑殿顶、七铺作双抄双下昂宏伟唐代斗拱与月梁",
      "殿内 35 尊气韵饱满的唐代原塑彩塑与宁公遇供养人像",
      "拱眼壁上的唐代圆光壁画、板门墨书题记与北魏祖师塔"
    ],
    "tips": "位于五台山台外豆村镇，山路弯多，进门需爬一段陡直长石阶，推门望见深远大唐出檐瞬间热泪盈眶。",
    "wikiQueries": [
      "佛光寺 (五台)",
      "Foguang Temple"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 7,
      "floors": 1,
      "roofStyle": "wudian",
      "tileColor": "#4d5359",
      "woodColor": "#764935",
      "caption3D": "七开间单檐庑殿顶唐构之巅 · 七铺作巨型斗拱、近四米深远出檐与生起曲线"
    }
  },
  {
    "id": "nanchansi",
    "rank": 2,
    "eraYear": 782,
    "name": "五台南禅寺大殿",
    "shortName": "南禅寺大殿",
    "province": "山西",
    "city": "忻州市",
    "county": "五台县",
    "shanxiRegion": "晋北",
    "coords": [
      113.120804,
      38.702103
    ],
    "eraCategory": "唐五代",
    "dynasty": "唐建中三年（782年）· 中国现存最古老木建筑",
    "tier": "T0",
    "categories": [
      "木构",
      "彩塑"
    ],
    "highlights": "现存年代最早的中国木结构建筑，距今逾 1240 年！躲过唐武宗灭佛浩劫，殿内同时保留一坛极其珍贵的唐代原塑佛像。",
    "mustSeeDetails": [
      "三开间单檐歇山顶古朴舒展的早期唐风比例",
      "平梁墨书“因旧名旹大唐建中三年岁次壬戌”纪年铁证",
      "佛坛上 17 尊秀美生动的唐代彩塑（似敦煌彩塑立体再现）"
    ],
    "tips": "与佛光寺同在五台县（相距约 1 小时车程），必与佛光寺组成“双唐朝圣一日线”。",
    "wikiQueries": [
      "南禅寺大殿",
      "Nanchan Temple"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 3,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#565c63",
      "woodColor": "#6d513d",
      "caption3D": "华夏最古木构（782年）· 三开间方形平面单檐歇山顶，简练雄劲的初盛唐遗风"
    }
  },
  {
    "id": "yingxian-muta",
    "rank": 3,
    "eraYear": 1056,
    "name": "应县木塔（佛宫寺释迦塔）",
    "shortName": "应县木塔",
    "province": "山西",
    "city": "朔州市",
    "county": "应县",
    "shanxiRegion": "晋北",
    "coords": [
      113.188915,
      39.566455
    ],
    "eraCategory": "宋辽金",
    "dynasty": "辽清宁二年（1056年）· 世界最高最古纯木高塔",
    "tier": "T0",
    "categories": [
      "木构",
      "彩塑"
    ],
    "highlights": "通高 67.31 米（相当于二十多层现代楼房），全塔不用一颗铁钉，耗红松木料三千立方、组合 54 种斗拱（“斗拱博物馆”），屹立千年历经强震炮击不倒。",
    "mustSeeDetails": [
      "明五暗四九层八角纯木结构与二层明显千年倾斜奇观",
      "全塔 54 种形态各异的辽代斗拱与历代帝王名家牌匾（“峻极神功”“天下奇观”）",
      "一层高达 11 米的辽代释迦牟尼金身彩塑与飞天壁画"
    ],
    "tips": "目前仅开放一层入内瞻仰，黄昏日落时万千麻燕绕塔归巢画面极震撼。",
    "wikiQueries": [
      "应县木塔",
      "Pagoda of Fogong Temple",
      "佛宫寺释迦塔"
    ],
    "modelSpec": {
      "archetype": "oct-pagoda",
      "bays": 3,
      "floors": 5,
      "roofStyle": "zanjian",
      "tileColor": "#485058",
      "woodColor": "#6f4833",
      "caption3D": "八角五明四暗纯木高塔 · 底层副阶重檐、层层平坐暗层与 14 米铁刹直指苍穹"
    }
  },
  {
    "id": "mogaoku",
    "rank": 4,
    "eraYear": 366,
    "name": "甘肃敦煌莫高窟（第96窟九层楼）",
    "shortName": "敦煌莫高窟",
    "province": "甘肃",
    "city": "酒泉市",
    "county": "敦煌市",
    "coords": [
      94.806132,
      40.038741
    ],
    "eraCategory": "唐五代",
    "dynasty": "十六国至元代 · 丝路石窟壁画彩塑宇宙",
    "tier": "T0",
    "categories": [
      "石窟崖阁",
      "壁画",
      "彩塑"
    ],
    "highlights": "鸣沙山断崖上绵延千年的 735 个洞窟、4.5 万平方米壁画与 2400 余尊彩塑，不仅本身是艺术宝库，其唐代经变画更帮梁思成按图索骥找到了山西佛光寺！",
    "mustSeeDetails": [
      "依崖高达 45 米的标志性九层飞檐木阁与窟内 35.5 米武则天时期北大像",
      "盛唐经变壁画中的大唐木构殿堂伽蓝与飞天乐舞",
      "藏经洞历史陈列与特窟精绝彩塑壁画"
    ],
    "tips": "旺季务必提前一个月抢购 A 类正常票（含数字电影 + 8 个实体洞窟）。",
    "wikiQueries": [
      "莫高窟",
      "Mogao Caves"
    ],
    "modelSpec": {
      "archetype": "cliff-pavilion",
      "bays": 5,
      "floors": 5,
      "roofStyle": "xieshan",
      "tileColor": "#3a5d56",
      "woodColor": "#863326",
      "caption3D": "鸣沙山砂砾断崖与标志性依崖重层飞檐大木阁（九层楼意象）"
    }
  },
  {
    "id": "yungang",
    "rank": 5,
    "eraYear": 460,
    "name": "大同云冈石窟",
    "shortName": "云冈石窟",
    "province": "山西",
    "city": "大同市",
    "county": "云冈区",
    "shanxiRegion": "晋北",
    "coords": [
      113.129655,
      40.111327
    ],
    "eraCategory": "唐五代",
    "dynasty": "北魏皇家开凿 · 中西交融石窟巅峰",
    "tier": "T0",
    "categories": [
      "石窟崖阁",
      "木构"
    ],
    "highlights": "北魏皇室举全国之力在武州山砂岩壁开凿的皇家石窟群，既有融合犍陀罗与希腊柱式的异域绚烂彩窟，也有第 20 窟气吞山河的露天大佛与清代依崖木构大阁。",
    "mustSeeDetails": [
      "第 20 窟高 13.7 米北魏露天释迦坐像",
      "第 5、6 窟四层清代依崖木阁及窟内满壁北魏胡风彩绘浮雕",
      "第 9–13“五华洞”希腊爱奥尼与波斯柱头、音乐窟伎乐天"
    ],
    "tips": "石窟绵延 1 公里共 45 个主窟，建议至少留出 3.5–4 小时或请讲解员精讲。",
    "wikiQueries": [
      "云冈石窟",
      "Yungang Grottoes"
    ],
    "modelSpec": {
      "archetype": "grotto-cliff",
      "bays": 5,
      "floors": 4,
      "roofStyle": "xieshan",
      "tileColor": "#2d6d5e",
      "woodColor": "#843125",
      "caption3D": "武州山砂岩峭壁石窟群 · 露天大佛龛与五、六窟四层重檐依崖木构窟檐"
    }
  },
  {
    "id": "longmen",
    "rank": 6,
    "eraYear": 675,
    "name": "洛阳龙门石窟（奉先寺卢舍那大佛）",
    "shortName": "龙门石窟",
    "province": "河南",
    "city": "洛阳市",
    "county": "洛龙区",
    "coords": [
      112.477305,
      34.553324
    ],
    "eraCategory": "唐五代",
    "dynasty": "北魏孝文帝至盛唐 · 大唐皇家石刻最高典范",
    "tier": "T0",
    "categories": [
      "石窟崖阁"
    ],
    "highlights": "伊水两岸峭壁上绵延一公里的十万尊佛像：武则天捐脂粉钱助建的奉先寺卢舍那大佛高 17.14 米，丰颐秀目、含笑俯视苍生，凝结了盛唐帝国最自信雍容的气象。",
    "mustSeeDetails": [
      "西山奉先寺盛唐皇家巨龛：卢舍那大佛、阿难迦叶、天王力士群雕",
      "北魏古阳洞与宾阳中洞“龙门二十品”魏碑书法与褒衣博带秀骨清像",
      "对岸香山寺礼佛台隔伊河远眺西山万龛亮灯夜景"
    ],
    "tips": "强烈建议下午 4 点入园，一次看完白日石刻细节与傍晚华灯初上的梦幻奉先寺。",
    "wikiQueries": [
      "龙门石窟",
      "Longmen Grottoes"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "taihedian",
    "rank": 7,
    "eraYear": 1420,
    "name": "北京故宫太和殿",
    "shortName": "故宫太和殿",
    "province": "北京",
    "city": "北京市",
    "county": "东城区",
    "coords": [
      116.396797,
      39.917235
    ],
    "eraCategory": "明清",
    "dynasty": "明永乐始建 · 清康熙重建皇权官式木构极巅",
    "tier": "T0",
    "categories": [
      "木构",
      "古城衙署"
    ],
    "highlights": "中国现存规制等级最高的木结构宫殿：三层汉白玉须弥座高台之上，十一开间重檐庑殿金琉璃顶巍峨横展，垂脊十只仙人走兽为天下孤例。",
    "mustSeeDetails": [
      "三层汉白玉丹陛千龙吐水螭首与铜鹤铜龟",
      "最高等级重檐庑殿黄琉璃瓦顶与全国唯一的十脊兽配置",
      "金砖墁地、六根沥粉贴金蟠龙金柱与轩辕镜蟠龙藻井"
    ],
    "tips": "须提前 7 天在故宫博物院小程序抢票，周一闭馆。",
    "wikiQueries": [
      "太和殿",
      "Hall of Supreme Harmony"
    ],
    "modelSpec": {
      "archetype": "double-palace",
      "bays": 11,
      "floors": 2,
      "roofStyle": "wudian",
      "tileColor": "#dfa128",
      "woodColor": "#9b291f",
      "caption3D": "三层汉白玉须弥座 · 十一开间重檐庑殿金瓦皇极巨殿"
    }
  },
  {
    "id": "xiaoxitian",
    "rank": 8,
    "eraYear": 1634,
    "name": "隰县小西天（千佛庵）",
    "shortName": "小西天",
    "province": "山西",
    "city": "临汾市",
    "county": "隰县",
    "shanxiRegion": "晋南",
    "coords": [
      110.932324,
      36.701578
    ],
    "eraCategory": "明清",
    "dynasty": "明崇祯年间 · 满堂悬塑绝唱",
    "tier": "T0",
    "categories": [
      "彩塑",
      "木构"
    ],
    "highlights": "仅 169㎡ 的大雄宝殿内悬空排布近两千尊贴金彩塑，五重天宫楼阁与凌空飞天层叠倾泻而下，被誉为中国悬塑艺术的终极巅峰。",
    "mustSeeDetails": [
      "大殿正中五大佛龛与五重天宫楼阁",
      "梁架上方凌空奏乐的十二乐伎飞天",
      "历经近四百年纤尘不染的贴金彩绘"
    ],
    "tips": "冬季 08:00–17:30（每月最后一天例行检修闭园），须提前实名预约；建议早 8 点进园并带 8 倍小望远镜看高处细节。",
    "wikiQueries": [
      "小西天 (隰县)",
      "千佛庵",
      "Xiaoxitian"
    ],
    "modelSpec": {
      "archetype": "interior-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#3f4a56",
      "woodColor": "#7b3226",
      "wallColor": "#8d3b2d",
      "interiorType": "xuansu-gold",
      "caption3D": "五开间单檐歇山殿宇 · 拖动「拆解/揭顶」滑块可透视殿内满堂贴金悬塑天宫"
    }
  },
  {
    "id": "yonglegong",
    "rank": 9,
    "eraYear": 1262,
    "name": "芮城永乐宫",
    "shortName": "永乐宫",
    "province": "山西",
    "city": "运城市",
    "county": "芮城县",
    "shanxiRegion": "晋南",
    "coords": [
      110.692887,
      34.720789
    ],
    "eraCategory": "元代",
    "dynasty": "元代 · 道教宫观与壁画巅峰",
    "tier": "T0",
    "categories": [
      "壁画",
      "木构"
    ],
    "highlights": "中国现存最大元代道教宫观建筑群，四座元代木构大殿内保存逾 1000 平方米元代壁画，三清殿《朝元图》堪称东方美术史神作。",
    "mustSeeDetails": [
      "三清殿 4.26 米高《朝元图》290 位神仙满壁风动",
      "三清殿殿顶华丽的元代藻井与粗壮官式斗拱",
      "纯阳殿与重阳殿连环画式元代世俗山水壁画"
    ],
    "tips": "冬季 09:00–17:00（16:30停检），殿内完全依赖自然采光且严禁闪光灯，晴天上午至午后观赏最佳。",
    "wikiQueries": [
      "永乐宫",
      "Yongle Palace",
      "朝元图"
    ],
    "modelSpec": {
      "archetype": "interior-hall",
      "bays": 7,
      "floors": 1,
      "roofStyle": "wudian",
      "tileColor": "#334d5c",
      "woodColor": "#6d4532",
      "wallColor": "#785a46",
      "interiorType": "mural-cyan",
      "caption3D": "七开间单檐庑殿巨制（三清殿）· 揭顶可见殿内扇面墙《朝元图》青绿壁画空间布局"
    }
  },
  {
    "id": "dulesi",
    "rank": 10,
    "eraYear": 984,
    "name": "天津蓟州独乐寺（观音阁 & 山门）",
    "shortName": "蓟州独乐寺",
    "province": "天津",
    "city": "天津市",
    "county": "蓟州区",
    "coords": [
      117.403352,
      40.045599
    ],
    "eraCategory": "宋辽金",
    "dynasty": "辽统和二年（984年）· 中国最古老高层木构楼阁",
    "tier": "T0",
    "categories": [
      "木构",
      "彩塑"
    ],
    "highlights": "距北京最近（1.5 小时车程）的千年辽代巨构！观音阁明二暗三高 23 米，围绕一尊 16 米高辽代十一面泥塑观音拔地而起，梁思成评价其“上承唐代遗风，下启宋式营造”。",
    "mustSeeDetails": [
      "中国现存最早庑殿顶山门与辽代力士彩塑",
      "观音阁 24 种辽代斗拱、明二暗三抗震刚性暗层与李白手书传世“观音之阁”匾",
      "穿破二三层楼板井口直抵藻井的 16 米辽代十一面观音巨塑"
    ],
    "tips": "从北京自驾或坐京蓟城际列车半天即可往返，古建迷入门必朝圣第一站。",
    "wikiQueries": [
      "独乐寺",
      "Dule Temple"
    ],
    "modelSpec": {
      "archetype": "double-palace",
      "bays": 5,
      "floors": 2,
      "roofStyle": "xieshan",
      "tileColor": "#4c535a",
      "woodColor": "#75392b",
      "caption3D": "辽代明二暗三高阁（观音阁）· 上下重檐平坐腰檐与深远辽风出跳斗拱"
    }
  },
  {
    "id": "longxingsi",
    "rank": 11,
    "eraYear": 1052,
    "name": "河北正定隆兴寺（摩尼殿 & 转轮藏阁）",
    "shortName": "正定隆兴寺",
    "province": "河北",
    "city": "石家庄市",
    "county": "正定县",
    "coords": [
      114.582567,
      38.144872
    ],
    "eraCategory": "宋辽金",
    "dynasty": "北宋皇祐四年（1052年）· 梁思成一生挚爱宋构孤例",
    "tier": "T0",
    "categories": [
      "木构",
      "彩塑",
      "壁画"
    ],
    "highlights": "一座寺院坐拥六处全国之最：北宋摩尼殿四面出抱厦的十字形歇山顶为海内孤例，殿内被鲁迅赞为“东方美神”的五彩倒坐观音悬塑倾倒众生。",
    "mustSeeDetails": [
      "摩尼殿四面山花向前的北宋十字抱厦绿琉璃剪边歇山顶",
      "摩尼殿背屏鲁迅收藏照片同款“倒坐观音”悬塑",
      "北宋转轮藏阁八角旋转书架与大悲阁 21.3 米北宋铜铸千手观音"
    ],
    "tips": "北京高铁 1 小时直达正定机场/石家庄，正定古城内还有开元寺唐代钟楼与四座千年古塔！",
    "wikiQueries": [
      "隆兴寺",
      "Longxing Temple"
    ],
    "modelSpec": {
      "archetype": "cross-pavilion",
      "bays": 7,
      "floors": 2,
      "roofStyle": "cross-xieshan",
      "tileColor": "#3d5c50",
      "woodColor": "#724634",
      "caption3D": "北宋摩尼殿海内孤例形制 · 方形重檐主体配四面歇山抱厦，飞檐如画"
    }
  },
  {
    "id": "yuhuangmiao",
    "rank": 12,
    "eraYear": 1076,
    "name": "晋城府城玉皇庙（二十八宿彩塑）",
    "shortName": "府城玉皇庙",
    "province": "山西",
    "city": "晋城市",
    "county": "泽州县",
    "shanxiRegion": "晋东南",
    "coords": [
      112.942786,
      35.545993
    ],
    "eraCategory": "元代",
    "dynasty": "北宋至元代木构 · 元代道教彩塑最高峰",
    "tier": "T0",
    "categories": [
      "彩塑",
      "木构"
    ],
    "highlights": "被誉为中国古代道教肖像雕塑无上神品——西配殿内元代雕塑大师刘元（或同派名匠）塑出的“二十八星宿”将天文星象化作性格各异的人物与伴生神兽，震撼海内外。",
    "mustSeeDetails": [
      "元代二十八宿殿内亢金龙、娄金狗、虚日鼠等 28 尊神品彩塑（《黑神话》片尾名场面）",
      "北宋始建的成汤殿与金元玉皇殿木构",
      "全庙共 260 余尊宋元明三代道教诸神彩塑谱系"
    ],
    "tips": "二十八宿殿空间狭长，旺季分批限流参观，离晋城东高铁站仅 20 分钟车程。",
    "wikiQueries": [
      "府城玉皇庙",
      "玉皇庙 (泽州)"
    ],
    "modelSpec": {
      "archetype": "interior-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#45515a",
      "woodColor": "#6b4735",
      "interiorType": "statues-ring",
      "caption3D": "宋元道教殿院与二十八宿殿 · 揭顶可见殿内列坐神坛的二十八星宿彩塑阵列"
    }
  },
  {
    "id": "dazu",
    "rank": 13,
    "eraYear": 1179,
    "name": "重庆大足石刻（宝顶山千手观音 & 北山石刻）",
    "shortName": "重庆大足石刻",
    "province": "重庆",
    "city": "重庆市",
    "county": "大足区",
    "coords": [
      105.797971,
      29.751439
    ],
    "eraCategory": "宋辽金",
    "dynasty": "晚唐至南宋 · 世界石窟艺术最后一座丰碑（《黑神话》重磅取景）",
    "tier": "T0",
    "categories": [
      "石窟崖阁",
      "彩塑"
    ],
    "highlights": "北方石窟在唐以后渐趋衰落，巴蜀大足石刻却将中国石窟推向最后一座辉煌高峰！南宋名僧赵智凤耗时七十年在宝顶山U形大佛湾雕出连环巨制——拥有真真切切 1007 只金手金眼的贴金千手观音、31 米释迦涅槃圣迹图与地狱变相（《黑神话》整窟 1:1 扫描入游戏！）。",
    "mustSeeDetails": [
      "88 平米崖壁上真雕出 1007 只手臂、每掌一眼一法器的南宋贴金千手观音巨龛",
      "高 7 米、戏剧冲突惊心动魄的《地狱变相》与世俗温情的《父母恩重经变》《牧牛图》",
      "北山佛湾被誉为“中国石窟艺术皇冠明珠”的南宋普贤菩萨与转轮经藏窟"
    ],
    "tips": "从重庆主城坐高铁至大足南站或自驾 1.5 小时即达，宝顶山石刻博物馆球幕电影必看。",
    "wikiQueries": [
      "大足石刻",
      "宝顶山石刻",
      "Dazu Rock Carvings"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "guangshengsi",
    "rank": 14,
    "eraYear": 1324,
    "name": "洪洞广胜寺（飞虹塔 + 水神庙）",
    "shortName": "广胜寺",
    "province": "山西",
    "city": "临汾市",
    "county": "洪洞县",
    "shanxiRegion": "晋南",
    "coords": [
      111.812911,
      36.301453
    ],
    "eraCategory": "元代",
    "dynasty": "元代戏剧壁画 · 明代第一琉璃塔",
    "tier": "T0",
    "categories": [
      "砖石琉璃塔",
      "壁画",
      "彩塑"
    ],
    "highlights": "上寺飞虹塔是世界最高的多彩琉璃塔（通高 47.31 米），满身黄绿蓝紫琉璃盘龙菩萨流光溢彩；山脚水神庙藏有全国孤品元代戏剧壁画。",
    "mustSeeDetails": [
      "上寺十三层八角飞虹琉璃宝塔（《西游记》扫塔辨奇冤取景地）",
      "下寺后大殿斜梁结构与大都会博物馆同源壁画遗迹",
      "水神庙明应王殿《大行散乐忠都秀在此作场》元杂剧壁画"
    ],
    "tips": "分上寺、下寺、水神庙三处，水神庙在下寺旁千万别漏；晴天阳光照在飞虹塔琉璃上极美。",
    "wikiQueries": [
      "广胜寺",
      "飞虹塔",
      "Guangsheng Temple"
    ],
    "modelSpec": {
      "archetype": "glazed-pagoda",
      "bays": 3,
      "floors": 13,
      "roofStyle": "zanjian",
      "tileColor": "#d49a2a",
      "woodColor": "#1d7874",
      "caption3D": "八角十三层飞虹彩釉琉璃宝塔 · 底层带副阶周匝回廊，塔身黄绿蓝三彩琉璃光泽"
    }
  },
  {
    "id": "potala",
    "rank": 15,
    "eraYear": 1645,
    "name": "西藏拉萨布达拉宫",
    "shortName": "布达拉宫",
    "province": "西藏",
    "city": "拉萨市",
    "county": "城关区",
    "coords": [
      91.118461,
      29.655095
    ],
    "eraCategory": "明清",
    "dynasty": "吐蕃始建 · 清顺治康熙扩建藏式宫堡之巅",
    "tier": "T0",
    "categories": [
      "石窟崖阁",
      "古城衙署"
    ],
    "highlights": "海拔 3700 米红山之上拔地而起十三层、高逾 115 米的世界屋脊建筑奇迹：梯形收分白宫石墙拱托中央绛红红宫与鎏金歇山金顶群，石木结合的气势冠绝全球。",
    "mustSeeDetails": [
      "顺红山山脊梯形收分而上的白宫墙垣与中央红宫强烈色彩张力",
      "红宫顶端融合汉藏歇山风格的鎏金铜瓦金顶群",
      "法王洞吐蕃早期遗迹与历代灵塔殿壁画珍宝"
    ],
    "tips": "旺季提前在官方小程序预约分时门票，初到高原注意慢走缓爬台阶。",
    "wikiQueries": [
      "布达拉宫",
      "Potala Palace"
    ],
    "modelSpec": {
      "archetype": "cliff-pavilion",
      "bays": 9,
      "floors": 5,
      "roofStyle": "xieshan",
      "tileColor": "#e2a829",
      "woodColor": "#9e2f25",
      "wallColor": "#ece7df",
      "caption3D": "红山依山叠筑藏式宫堡 · 梯形白宫石墙、中央绛红宫殿与鎏金歇山金顶"
    }
  },
  {
    "id": "qiniandian",
    "rank": 16,
    "eraYear": 1420,
    "name": "北京天坛祈年殿",
    "shortName": "天坛祈年殿",
    "province": "北京",
    "city": "北京市",
    "county": "东城区",
    "coords": [
      116.412629,
      39.883625
    ],
    "eraCategory": "明清",
    "dynasty": "明永乐始建 · 三重檐蓝琉璃圆殿宇宙象征",
    "tier": "T0",
    "categories": [
      "木构"
    ],
    "highlights": "将中国天圆地方宇宙观化为纯木结构的神作：三层汉白玉祈谷坛上，三重蓝色琉璃圆攒尖顶层层收束于鎏金宝顶，全殿无大梁长檩，28 根楠木巨柱暗合四季、十二月、十二时辰与二十八星宿。",
    "mustSeeDetails": [
      "中央四根高达 19.2 米象征四季的“龙井柱”与内外二十四柱天文寓意",
      "深邃华美的三重湛蓝琉璃瓦攒尖圆顶与鎏金宝顶",
      "无一根横梁全凭斗拱圈梁层层承托的圆形木构奇迹"
    ],
    "tips": "购买天坛联票（含祈年殿、回音壁、圜丘），傍晚亮灯瞬间蓝金交辉极惊艳。",
    "wikiQueries": [
      "祈年殿",
      "Temple of Heaven"
    ],
    "modelSpec": {
      "archetype": "circular-temple",
      "bays": 7,
      "floors": 3,
      "roofStyle": "zanjian",
      "tileColor": "#1f4e8c",
      "woodColor": "#932b20",
      "caption3D": "三层汉白玉圆坛 · 三重檐宝蓝琉璃瓦攒尖圆殿与鎏金宝顶"
    }
  },
  {
    "id": "maijishan",
    "rank": 17,
    "eraYear": 400,
    "name": "天水麦积山石窟",
    "shortName": "麦积山石窟",
    "province": "甘肃",
    "city": "天水市",
    "county": "麦积区",
    "coords": [
      106.010014,
      34.348703
    ],
    "eraCategory": "唐五代",
    "dynasty": "后秦北魏至宋明 · 绝壁栈道上的东方泥塑陈列馆",
    "tier": "T0",
    "categories": [
      "石窟崖阁",
      "彩塑"
    ],
    "highlights": "中国四大石窟中最惊险奇秀的一座！孤峰突起如农家麦垛，221 个洞窟全部开凿在离地数十米的垂直红砂岩悬崖上，凌空飞架十二层栈道，保存七千余尊北魏“秀骨清像”与西魏“东方微笑”泥塑。",
    "mustSeeDetails": [
      "悬崖外壁高达 15 米的隋唐摩崖东崖大佛与十余层凌空飞栈",
      "第 133/44 窟被誉为“东方蒙娜丽莎”的西魏小沙弥与乙弗皇后浅笑泥塑",
      "第 4 窟（散花楼）北周仿木构七开间崖阁窟檐与薄肉塑飞天"
    ],
    "tips": "宝兰高铁天水南站有直达公交；若想看 133、44、121 等精华微笑小窟需现场加购特窟票。",
    "wikiQueries": [
      "麦积山石窟",
      "Maijishan Grottoes"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "xuankongsi",
    "rank": 18,
    "eraYear": 491,
    "name": "浑源悬空寺",
    "shortName": "悬空寺",
    "province": "山西",
    "city": "大同市",
    "county": "浑源县",
    "shanxiRegion": "晋北",
    "coords": [
      113.711745,
      39.666933
    ],
    "eraCategory": "明清",
    "dynasty": "北魏始建 · 明清重修悬崖木阁奇观",
    "tier": "T0",
    "categories": [
      "石窟崖阁",
      "木构"
    ],
    "highlights": "悬挂在恒山金龙峡翠屏峰 90 度垂直绝壁半空，依托深插岩石的铁杉横梁承重（立木多为装饰与辅助稳定），佛道儒三教同殿，入选《时代》世界十大奇险建筑。",
    "mustSeeDetails": [
      "嵌入绝壁深处的 27 根铁杉木悬挑横梁力学智慧",
      "仅容一人侧身通行的悬空栈道与三层飞阁",
      "最高处三教殿内释迦牟尼、孔子、老子同坐一堂"
    ],
    "tips": "登临票每日严格限量（需提前抢“登临票”而非仅入园票），上午阳光直射东向崖壁时拍照最亮。",
    "wikiQueries": [
      "悬空寺",
      "Hanging Temple"
    ],
    "modelSpec": {
      "archetype": "cliff-pavilion",
      "bays": 5,
      "floors": 3,
      "roofStyle": "xieshan",
      "tileColor": "#4a555f",
      "woodColor": "#7f3528",
      "caption3D": "绝壁悬挑三层飞阁 · 垂直峭壁岩体、插石挑梁、纤细立木与凌空连廊"
    }
  },
  {
    "id": "jinci",
    "rank": 19,
    "eraYear": 1023,
    "name": "太原晋祠（圣母殿 & 鱼沼飞梁）",
    "shortName": "太原晋祠",
    "province": "山西",
    "city": "太原市",
    "county": "晋源区",
    "shanxiRegion": "晋中",
    "coords": [
      112.442429,
      37.709151
    ],
    "eraCategory": "宋辽金",
    "dynasty": "北宋皇家祠堂园林 · 盘龙木柱与十字古桥",
    "tier": "T0",
    "categories": [
      "木构",
      "彩塑"
    ],
    "highlights": "中国现存最早的皇家祭祀园林。北宋圣母殿前廊八根木雕盘龙柱开创中国盘龙柱先河，殿前“鱼沼飞梁”更是海内孤例的北宋十字形立交石桥。",
    "mustSeeDetails": [
      "圣母殿前八根北宋木雕怒目盘龙柱与副阶周匝重檐歇山顶",
      "殿内 43 尊神情灵动如真人的北宋宫廷侍女彩塑",
      "鱼沼飞梁（北宋十字桥）、金代献殿与三千年周柏难老泉"
    ],
    "tips": "距太原市区/太原南站仅半小时车程，山西古建之旅最佳起点站。",
    "wikiQueries": [
      "晋祠",
      "Jinci"
    ],
    "modelSpec": {
      "archetype": "double-palace",
      "bays": 7,
      "floors": 2,
      "roofStyle": "xieshan",
      "tileColor": "#2d6d5a",
      "woodColor": "#734532",
      "hasDragonPillars": true,
      "caption3D": "北宋重檐歇山圣母殿 · 副阶周匝宽阔前廊与八根木雕盘龙檐柱"
    }
  },
  {
    "id": "guangrenwangmiao",
    "rank": 20,
    "eraYear": 831,
    "name": "芮城广仁王庙（五龙庙）",
    "shortName": "广仁王庙",
    "province": "山西",
    "city": "运城市",
    "county": "芮城县",
    "shanxiRegion": "晋南",
    "coords": [
      110.687316,
      34.72912
    ],
    "eraCategory": "唐五代",
    "dynasty": "唐大和五年（831年）· 稀世唐构",
    "tier": "T0",
    "categories": [
      "木构"
    ],
    "highlights": "全国仅存的几座唐代木结构建筑之一，比佛光寺东大殿还早 26 年。五开间单檐歇山顶出檐深远、举折平缓，大唐风骨扑面而来。",
    "mustSeeDetails": [
      "五铺作单抄单下昂硕大柱头斗拱",
      "殿内无柱彻上明造的简洁唐代梁架",
      "正殿对面精巧的清代清音戏台古今对话"
    ],
    "tips": "就在永乐宫以北约 2 公里（车程 5 分钟），院内古建科普展陈极佳，必与永乐宫联游。",
    "wikiQueries": [
      "广仁王庙",
      "Guangrenwang Temple"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#555b61",
      "woodColor": "#6e503b",
      "caption3D": "唐代五开间单檐歇山木构 · 平缓屋坡、深远出檐与雄浑五铺作斗拱层"
    }
  },
  {
    "id": "huayansi",
    "rank": 21,
    "eraYear": 1038,
    "name": "大同华严寺（大雄宝殿 & 薄伽教藏殿）",
    "shortName": "大同华严寺",
    "province": "山西",
    "city": "大同市",
    "county": "平城区",
    "shanxiRegion": "晋北",
    "coords": [
      113.29505,
      40.092572
    ],
    "eraCategory": "宋辽金",
    "dynasty": "辽金皇家巨刹 · 九开间殿王与露齿菩萨",
    "tier": "T0",
    "categories": [
      "木构",
      "彩塑"
    ],
    "highlights": "上寺大雄宝殿面阔九间，是中国现存体量最大的辽金佛殿（屋顶一对高达 4.5 米的金代琉璃鸱吻傲视全国）；下寺辽代薄伽教藏殿内藏“东方维纳斯”合掌露齿菩萨与天宫楼阁壁藏。",
    "mustSeeDetails": [
      "大雄宝殿 4.5 米高的金代巨型黄绿琉璃鸱吻与五米高月台",
      "辽重熙七年薄伽教藏殿 29 尊辽塑与含笑露齿胁侍菩萨",
      "梁思成赞为“海内孤品”的辽代重层木雕天宫楼阁藏经橱"
    ],
    "tips": "就在大同古城内，与善化寺、九龙壁步行/骑行即可串联。",
    "wikiQueries": [
      "华严寺 (大同)",
      "Huayan Temple (Datong)"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 9,
      "floors": 1,
      "roofStyle": "wudian",
      "tileColor": "#434b53",
      "woodColor": "#7a3126",
      "caption3D": "面阔九间辽金第一巨殿 · 4米高须弥月台、单檐庑殿巨顶与 4.5 米琉璃大鸱吻"
    }
  },
  {
    "id": "fengguosi",
    "rank": 22,
    "eraYear": 1020,
    "name": "辽宁义县奉国寺大雄殿",
    "shortName": "义县奉国寺",
    "province": "辽宁",
    "city": "锦州市",
    "county": "义县",
    "coords": [
      121.248279,
      41.544942
    ],
    "eraCategory": "宋辽金",
    "dynasty": "辽开泰九年（1020年）· 中国现存最大单檐木构巨殿",
    "tier": "T0",
    "categories": [
      "木构",
      "彩塑",
      "壁画"
    ],
    "highlights": "中国古代单层木构殿堂的体量之王（面阔九间长 48.2 米，比大同华严寺还早且为辽代原构）！殿内并排端坐七尊高达 9 米的辽代过去七佛巨塑，梁架上还保留着辽代飞天彩绘。",
    "mustSeeDetails": [
      "辽代原构九开间单檐庑殿顶无与伦比的宏阔气场",
      "一字排开的七尊九米高辽代巨佛与十四尊胁侍菩萨（尤其最美倒坐观音与胁侍）",
      "梁架上历经千年依然绚丽的辽代飞天彩画"
    ],
    "tips": "从北京坐高铁至锦州北站再打车 40 分钟即达，东北古建第一圣地。",
    "wikiQueries": [
      "奉国寺",
      "Fengguo Temple"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 9,
      "floors": 1,
      "roofStyle": "wudian",
      "tileColor": "#4a5158",
      "woodColor": "#734431",
      "caption3D": "面阔九间辽代单檐庑殿第一巨构 · 3米高辽代大台基与深沉巨檐"
    }
  },
  {
    "id": "fahaisi",
    "rank": 23,
    "eraYear": 1443,
    "name": "北京法海寺（明代宫廷沥粉贴金壁画）",
    "shortName": "北京法海寺",
    "province": "北京",
    "city": "北京市",
    "county": "石景山区",
    "coords": [
      116.159628,
      39.941369
    ],
    "eraCategory": "明清",
    "dynasty": "明正统八年（1443年）· 中国明代宫廷壁画最高峰",
    "tier": "T0",
    "categories": [
      "壁画",
      "木构"
    ],
    "highlights": "小红书北京古建口碑第一神作！由明英宗大太监李童集结十五位皇家宫廷画师耗时四年绘制，水月观音身上的透明薄纱六菱花瓣连发丝级金线都历历可见，打冷光手电欣赏真迹震撼至极。",
    "mustSeeDetails": [
      "水月观音披肩上用高难度“叠晕烘染”画出的半透明金线薄纱（精细入微冠绝全国）",
      "帝释梵天图与沥粉贴金立体铠甲金光",
      "大雄宝殿顶部三个原装明代曼陀罗毗卢遮那佛藻井"
    ],
    "tips": "大殿真迹壁画票每日严格分批次限额（配讲解员发专用冷光手电带看 20 分钟），务必提前在公众号抢真迹票！",
    "wikiQueries": [
      "法海寺",
      "Fahai Temple"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "kaiyuansi-zhengding",
    "rank": 24,
    "eraYear": 880,
    "name": "正定开元寺（全国唯一唐代钟楼 & 须弥塔）",
    "shortName": "正定开元寺",
    "province": "河北",
    "city": "石家庄市",
    "county": "正定县",
    "coords": [
      114.570936,
      38.140002
    ],
    "eraCategory": "唐五代",
    "dynasty": "晚唐遗构 · 海内唯一唐代二层木构钟楼",
    "tier": "T0",
    "categories": [
      "木构",
      "砖石琉璃塔"
    ],
    "highlights": "正定古城“九楼四塔八大寺”中最硬核的一处：东侧钟楼经梁思成鉴定并由碳十四确认下层梁架斗拱为纯正晚唐木构（全国现存唯一唐代钟楼！），西侧唐贞观须弥塔与之唐风对峙。",
    "mustSeeDetails": [
      "海内孤例的唐代木构钟楼底层雄浑粗壮的柱头斗拱与唐代铜钟",
      "高 42 米方正刚健的唐代九层密檐砖塔“须弥塔”",
      "院内出土重达 107 吨的五代巨型石赑屃（天下第一大赑屃）"
    ],
    "tips": "距离正定隆兴寺步行/骑行仅 10 分钟，正定一日可连刷隆兴寺+开元寺+临济寺+广惠寺华塔！",
    "wikiQueries": [
      "正定开元寺",
      "开元寺 (正定)",
      "Kaiyuan Temple (Zhengding)"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "zhenguosi",
    "rank": 25,
    "eraYear": 963,
    "name": "平遥镇国寺万佛殿",
    "shortName": "平遥镇国寺",
    "province": "山西",
    "city": "晋中市",
    "county": "平遥县",
    "shanxiRegion": "晋中",
    "coords": [
      112.277242,
      37.286139
    ],
    "eraCategory": "唐五代",
    "dynasty": "五代北汉天会七年（963年）· 稀世五代木构与彩塑",
    "tier": "T0",
    "categories": [
      "木构",
      "彩塑"
    ],
    "highlights": "与平遥古城同列世界文化遗产，万佛殿是中国极罕见的五代十国木构遗存，斗拱总高占柱高近三分之二，殿内同时拥有全国唯一的五代寺院彩塑群！",
    "mustSeeDetails": [
      "七铺作双抄双下昂超大斗拱（承袭晚唐豪迈之风）",
      "佛坛上 11 尊丰腴俊秀的五代北汉原塑彩塑",
      "幽静清雅、游人极少的世界文化遗产小院"
    ],
    "tips": "距平遥古城东北约 12 公里，千万别只逛古城漏了这座五代真迹。",
    "wikiQueries": [
      "镇国寺",
      "Zhenguo Temple"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 3,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#525860",
      "woodColor": "#6b4c37",
      "caption3D": "五代三开间单檐歇山顶 · 斗拱高达柱身2/3、出檐舒展的唐宋过渡典范"
    }
  },
  {
    "id": "kaihuasi-gaoping",
    "rank": 26,
    "eraYear": 1073,
    "name": "高平开化寺（北宋壁画孤本）",
    "shortName": "高平开化寺",
    "province": "山西",
    "city": "晋城市",
    "county": "高平市",
    "shanxiRegion": "晋东南",
    "coords": [
      113.043513,
      35.870314
    ],
    "eraCategory": "宋辽金",
    "dynasty": "北宋熙宁六年（1073年）· 全国唯一北宋大型寺观壁画",
    "tier": "T0",
    "categories": [
      "壁画",
      "木构"
    ],
    "highlights": "中国现存唯一的大面积北宋寺观壁画真迹！画师郭发在北宋木构大雄宝殿内绘出 88 平米细腻入微的宋代界画楼阁、织布耕作与华严经变故事，珍贵程度无可估量。",
    "mustSeeDetails": [
      "西壁《善友太子本生》与织女踏机图等北宋社会生活实录壁画",
      "北宋熙宁六年大雄宝殿拱眼壁宋代彩画原迹",
      "金代观音阁与山门古朴院落"
    ],
    "tips": "与高平铁佛寺、崇明寺相距仅二三十分钟车程，可一日连刷高平三大国保。",
    "wikiQueries": [
      "高平开化寺",
      "开化寺 (高平)",
      "高平市"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "feiyunlou",
    "rank": 27,
    "eraYear": 1506,
    "name": "万荣东岳庙 · 飞云楼",
    "shortName": "飞云楼",
    "province": "山西",
    "city": "运城市",
    "county": "万荣县",
    "shanxiRegion": "晋南",
    "coords": [
      110.834703,
      35.416199
    ],
    "eraCategory": "明清",
    "dynasty": "明清形制 · 中华第一木楼",
    "tier": "T0",
    "categories": [
      "木构"
    ],
    "highlights": "与应县木塔并称“南楼北塔”。全楼纯木榫卯不用一钉，明三暗五层高 23 米，345 组斗拱密集攒簇如云朵盛放。",
    "mustSeeDetails": [
      "四面出抱厦的十字歇山顶翼角飞翘",
      "四根通天金柱与 345 组云朵般层叠的斗拱",
      "东岳庙午门与献殿精美的木雕琉璃"
    ],
    "tips": "门票仅 10–20 元，冬季 17:10 停检；目前保护性不开放登楼，绕楼一周仰拍四角飞檐最佳。",
    "wikiQueries": [
      "万荣东岳庙",
      "飞云楼",
      "Wanrong Dongyue Temple"
    ],
    "modelSpec": {
      "archetype": "cross-pavilion",
      "bays": 3,
      "floors": 3,
      "roofStyle": "cross-xieshan",
      "tileColor": "#43535e",
      "woodColor": "#694934",
      "caption3D": "明三暗五纯木楼阁 · 四面抱厦与十字歇山顶，密布 345 组云朵式斗拱"
    }
  },
  {
    "id": "tiefosi-gaoping",
    "rank": 28,
    "eraYear": 1167,
    "name": "高平铁佛寺",
    "shortName": "高平铁佛寺",
    "province": "山西",
    "city": "晋城市",
    "county": "高平市",
    "shanxiRegion": "晋东南",
    "coords": [
      112.974615,
      35.765708
    ],
    "eraCategory": "明清",
    "dynasty": "金代正殿基址 · 明代“以铁为骨”二十四诸天狂草彩塑",
    "tier": "T0",
    "categories": [
      "彩塑",
      "木构"
    ],
    "highlights": "曾锁在村落深处数十年的“隐秘王者”：小小正殿四周环立 27 尊高逾两米的明代二十四诸天彩塑，用铁丝挑出飞扬如狂草的胡须飘带与怒目神威，张力爆炸。",
    "mustSeeDetails": [
      "以铁线为骨塑出飞扬发须与飘带的崇宁真君、大梵天、散脂大将",
      "主尊释迦牟尼巨大环形火焰背光",
      "殿门青石门槛金大定七年题记"
    ],
    "tips": "殿内面积极小（每批限几人入内静观数分钟），务必提前在官方小程序实名抢约时段！",
    "wikiQueries": [
      "铁佛寺 (高平)"
    ],
    "modelSpec": {
      "archetype": "interior-hall",
      "bays": 3,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#4b5258",
      "woodColor": "#634332",
      "interiorType": "statues-ring",
      "caption3D": "三开间紧凑金明佛殿 · 揭顶可见环殿高耸威严的二十四诸天环形彩塑阵"
    }
  },
  {
    "id": "longmensi",
    "rank": 29,
    "eraYear": 925,
    "name": "平顺龙门寺",
    "shortName": "平顺龙门寺",
    "province": "山西",
    "city": "长治市",
    "county": "平顺县",
    "shanxiRegion": "晋东南",
    "coords": [
      113.629264,
      36.390113
    ],
    "eraCategory": "唐五代",
    "dynasty": "五代宋金元明清 · 一寺集齐六朝木构孤例",
    "tier": "T0",
    "categories": [
      "木构"
    ],
    "highlights": "全国唯一一座在同一寺院内同时集齐五代、北宋、金、元、明、清六个朝代木结构建筑的“活着的中国建筑通史教科书”，藏于太行山深谷。",
    "mustSeeDetails": [
      "五代后唐西配殿（全国唯一五代悬山顶木构）",
      "北宋绍圣五年大雄宝殿斗拱与琉璃脊兽",
      "金代天王殿、元代燃灯佛殿与太行峡谷群山胜景"
    ],
    "tips": "位于晋豫交界太行山深处，自驾风景绝美，适合与天台庵、大云院串成“浊漳河古建走廊”。",
    "wikiQueries": [
      "龙门寺 (平顺)"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#4b555c",
      "woodColor": "#6b4d38",
      "caption3D": "太行深谷六朝木构丛林 · 北宋五开间单檐歇山大雄宝殿与五代配殿形制"
    }
  },
  {
    "id": "yuquansi-dangyang",
    "rank": 30,
    "eraYear": 1061,
    "name": "宜昌当阳玉泉寺 & 北宋棱金铁塔",
    "shortName": "当阳玉泉寺",
    "province": "湖北",
    "city": "宜昌市",
    "county": "当阳市",
    "coords": [
      111.686165,
      30.787126
    ],
    "eraCategory": "宋辽金",
    "dynasty": "北宋嘉祐六年铁塔 · 元代巨型黄柏大雄宝殿",
    "tier": "T0",
    "categories": [
      "木构",
      "砖石琉璃塔"
    ],
    "highlights": "与浙江天台国清寺、山东灵岩寺、南京栖霞寺并称“天下四绝”！大雄宝殿是湖北现存最古老宏大的元代早期楠柏木构巨殿；山门外耸立的北宋嘉祐六年八角十三层生铁塔重逾 7.6 万斤，为中国现存最高、最重、最完整的北宋铁塔。",
    "mustSeeDetails": [
      "高 17.9 米、由 7.6 万斤生铁分节铸造榫卯叠装的北宋仿木斗拱铁塔",
      "面阔七间进深五间、72 根珍贵楠柏巨柱支撑的元代大雄宝殿减柱梁架",
      "殿前隋代大铁镬与千余年珍珠泉古柏林"
    ],
    "tips": "距宜昌东站或荆州均约 1 小时车程，湖北早期木构与宋塔第一必看圣地！",
    "wikiQueries": [
      "当阳玉泉寺",
      "玉泉寺及铁塔"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "wudangshan",
    "rank": 31,
    "eraYear": 1412,
    "name": "湖北武当山古建筑群（金顶铜殿 & 紫霄宫 & 南岩宫）",
    "shortName": "武当山古建群",
    "province": "湖北",
    "city": "十堰市",
    "county": "丹江口市",
    "coords": [
      111.028759,
      32.424487
    ],
    "eraCategory": "明清",
    "dynasty": "明永乐十年三十万工匠敕建 · 云海绝壁上的皇家道教仙山宫阙",
    "tier": "T0",
    "categories": [
      "木构",
      "石窟崖阁"
    ],
    "highlights": "明成祖朱棣“北建故宫，南修武当”，调集三十万军民工匠历时十二年在七十二峰悬崖云海间筑起九宫八观：海拔 1612 米天柱峰顶耸立中国最大明代铜铸鎏金大殿“金殿”，南岩宫更凌空伸出悬崖两米九的“天下第一石雕龙头香”！",
    "mustSeeDetails": [
      "天柱峰极顶由二十吨精铜铸件榫卯拼装、雷火炼殿越劈越金亮的明永乐金殿",
      "紫霄宫重檐歇山孔雀蓝琉璃顶紫霄大殿与层叠崇台",
      "南岩宫镶嵌绝壁的两仪殿与探出深渊的元代透雕石梁“龙头香”"
    ],
    "tips": "世界文化遗产，建议索道或徒步登金顶后串联紫霄宫、南岩宫与太子坡九曲黄河墙。",
    "wikiQueries": [
      "武当山古建筑群",
      "武当山",
      "Wudang Mountains"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "shuanglinsi",
    "rank": 32,
    "eraYear": 1499,
    "name": "平遥双林寺",
    "shortName": "平遥双林寺",
    "province": "山西",
    "city": "晋中市",
    "county": "平遥县",
    "shanxiRegion": "晋中",
    "coords": [
      112.131623,
      37.171512
    ],
    "eraCategory": "明清",
    "dynasty": "宋元明彩塑宝库 · 东方彩塑艺术馆",
    "tier": "T0",
    "categories": [
      "彩塑",
      "木构"
    ],
    "highlights": "十座殿堂内保存两千余尊宋元明清彩塑，其中千佛殿“韦驮像”被公认为全国武神彩塑第一神品，S 形扭腰蓄力、眼神如电。",
    "mustSeeDetails": [
      "千佛殿身高 1.6 米却气震山河的明代第一韦驮彩塑与自在观音",
      "天王殿四大金刚与菩萨殿千手千眼二十六臂观音悬塑",
      "大雄宝殿与释迦殿连绵的立体悬塑佛传故事"
    ],
    "tips": "距平遥古城西南约 6 公里（打车 15 分钟），世界文化遗产组成之一。",
    "wikiQueries": [
      "双林寺",
      "Shuanglin Temple"
    ],
    "modelSpec": {
      "archetype": "interior-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#4a525a",
      "woodColor": "#7a3327",
      "interiorType": "statues-ring",
      "caption3D": "堡垒式寺院五开间彩塑殿 · 揭顶可见殿内环绕四壁的满堂彩塑与韦驮立像位"
    }
  },
  {
    "id": "hualinsi",
    "rank": 33,
    "eraYear": 964,
    "name": "福建福州华林寺大殿",
    "shortName": "福州华林寺",
    "province": "福建",
    "city": "福州市",
    "county": "鼓楼区",
    "coords": [
      119.296825,
      26.100372
    ],
    "eraCategory": "唐五代",
    "dynasty": "北宋乾德二年（964年，吴越国）· 长江以南最古木构",
    "tier": "T0",
    "categories": [
      "木构"
    ],
    "highlights": "长江以南现存最古老的木结构建筑！虽建于北宋建立之初，当时福建尚属五代吴越国，满身保留浓烈的唐五代甚至日本大佛样、云拱丁头拱源头特征。",
    "mustSeeDetails": [
      "七铺作双抄双下昂超大斗拱与造型奇特的“云形驼峰/搏风板”",
      "梭形圆润柱身与不用一枚铁钉的千年吴越国巨木构架",
      "藏在福州市中心屏山脚下闹中取静的千年遗珍"
    ],
    "tips": "就在福州市中心地铁屏山站步行几分钟处，门票极便宜且清幽绝尘。",
    "wikiQueries": [
      "华林寺 (福州)",
      "Hualin Temple (Fuzhou)"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 3,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#4c5258",
      "woodColor": "#664632",
      "caption3D": "长江以南第一古木构 · 三开间九架椽八角单檐歇山顶与超大尺度吴越斗拱"
    }
  },
  {
    "id": "yongansi-hunyuan",
    "rank": 34,
    "eraYear": 1315,
    "name": "浑源永安寺（传法正宗殿壁画）",
    "shortName": "浑源永安寺",
    "province": "山西",
    "city": "大同市",
    "county": "浑源县",
    "shanxiRegion": "晋北",
    "coords": [
      113.692553,
      39.701906
    ],
    "eraCategory": "元代",
    "dynasty": "元延祐二年 · 十大明王水陆壁画神品",
    "tier": "T0",
    "categories": [
      "壁画",
      "木构"
    ],
    "highlights": "距悬空寺仅 10 分钟车程的壁画神殿！元代传法正宗殿四壁绘满 895 尊儒释道神祇与表情狂放诡谲的“十大明王”，殿顶外墙题有巨大“庄严”二字，小红书与《黑神话》巡礼爆款。",
    "mustSeeDetails": [
      "北壁表情极富张力的元代十大明王与三面六臂忿怒尊壁画",
      "传法正宗殿正面檐下气势磅礴的“庄严”巨幅灰塑大字",
      "元代减柱造殿堂梁架与金代铁钟"
    ],
    "tips": "就在浑源古城内，逛完悬空寺必顺路进城看永安寺与圆觉寺金代砖塔。",
    "wikiQueries": [
      "浑源永安寺",
      "永安寺 (浑源)",
      "浑源县"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "baoguosi",
    "rank": 35,
    "eraYear": 1013,
    "name": "浙江宁波保国寺大殿",
    "shortName": "宁波保国寺",
    "province": "浙江",
    "city": "宁波市",
    "county": "江北区",
    "coords": [
      121.520382,
      29.980007
    ],
    "eraCategory": "宋辽金",
    "dynasty": "北宋大中祥符六年（1013年）· 江南《营造法式》活源头",
    "tier": "T0",
    "categories": [
      "木构"
    ],
    "highlights": "长江以南保存最完好的北宋木结构大殿，比李诫《营造法式》成书还早 90 年！以“鸟不栖、虫不入、蛛不结网、梁不见顶”和前槽三个镂空藻井惊艳建筑界。",
    "mustSeeDetails": [
      "八瓣瓜棱拼合柱与天花板之上隐蔽承重的奇巧斜拱梁架",
      "前槽并列三个精美绝伦的北宋镂空木藻井",
      "空气动力学通风构造令千年大殿鸟雀不巢"
    ],
    "tips": "寺内设古建博物馆详解《营造法式》与榫卯模型，对古建迷极度友好。",
    "wikiQueries": [
      "保国寺",
      "Baoguo Temple"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 3,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#434b52",
      "woodColor": "#5c402f",
      "caption3D": "江南进深大于面阔的北宋单檐歇山大殿 · 秀逸飞翘的南方翼角曲线"
    }
  },
  {
    "id": "faxingsi",
    "rank": 36,
    "eraYear": 1112,
    "name": "长子法兴寺（唐代舍利塔 & 宋塑十二圆觉）",
    "shortName": "长子法兴寺",
    "province": "山西",
    "city": "长治市",
    "county": "长子县",
    "shanxiRegion": "晋东南",
    "coords": [
      112.91279,
      35.984197
    ],
    "eraCategory": "宋辽金",
    "dynasty": "唐咸亨石舍利塔 · 北宋政和二年最美圆觉菩萨",
    "tier": "T0",
    "categories": [
      "彩塑",
      "砖石琉璃塔",
      "木构"
    ],
    "highlights": "一院坐拥三件顶级国宝：唐代方形楼阁式石舍利塔、唐大历八角石雕燃灯塔，以及圆觉殿内被公认为“中国最美宋代菩萨群像”的北宋十二圆觉彩塑！",
    "mustSeeDetails": [
      "圆觉殿内体态婀娜、色彩温润如初的北宋政和二年十二圆觉菩萨",
      "海内孤例的唐咸亨四年仿木方形石殿式舍利塔",
      "雕刻精微的唐代石燃灯塔"
    ],
    "tips": "位于翠云山腰，景区管理规范，无需找守庙人，体验极佳。",
    "wikiQueries": [
      "法兴寺",
      "长子法兴寺",
      "石舍利塔"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "chongqingsi",
    "rank": 37,
    "eraYear": 1079,
    "name": "长子崇庆寺（北宋十八罗汉彩塑）",
    "shortName": "长子崇庆寺",
    "province": "山西",
    "city": "长治市",
    "county": "长子县",
    "shanxiRegion": "晋东南",
    "coords": [
      112.965953,
      35.980379
    ],
    "eraCategory": "宋辽金",
    "dynasty": "北宋元丰二年（1079年）· “宋塑之冠”写实罗汉",
    "tier": "T0",
    "categories": [
      "彩塑",
      "木构"
    ],
    "highlights": "紫云山腰的宋塑圣地，《黑神话：悟空》取景地之一。三大士殿与千佛殿均保存纯正北宋木构与北宋元丰二年原塑，罗汉衣纹如流水、神情似活人，被美术界奉为“宋塑之冠”。",
    "mustSeeDetails": [
      "三大士殿北宋元丰二年三大士与悬塑护法",
      "西配殿罗汉殿内神态入微的北宋十八罗汉与明代地藏十王像",
      "千佛殿北宋大木作梁架"
    ],
    "tips": "常与相距 25 分钟的长子法兴寺合并为“长子双宋塑朝圣半日游”。",
    "wikiQueries": [
      "崇庆寺",
      "长子崇庆寺",
      "长子县"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "kaiyuansi-quanzhou",
    "rank": 38,
    "eraYear": 1228,
    "name": "福建泉州开元寺（仁寿塔 & 镇国塔）",
    "shortName": "泉州开元寺双塔",
    "province": "福建",
    "city": "泉州市",
    "county": "鲤城区",
    "coords": [
      118.585454,
      24.913805
    ],
    "eraCategory": "宋辽金",
    "dynasty": "南宋花岗岩仿木双石塔巅峰 · 紫云大殿飞天乐伎",
    "tier": "T0",
    "categories": [
      "砖石琉璃塔",
      "木构"
    ],
    "highlights": "中国最高的一对宋代花岗岩石塔（高逾 44 米、48 米），用坚硬无比的泉州花岗岩完全按宋代木构榫卯斗拱建造，历经八级泉州大地震毫发无损；大雄宝殿内更有 24 尊迦陵频伽妙音鸟飞天斗拱！",
    "mustSeeDetails": [
      "东西双塔八角五层花岗岩仿木斗拱与塔壁 160 尊精妙石刻浮雕（含猴行者形象）",
      "大雄宝殿百柱殿梁间展翅飞翔的 24 尊明代妙音鸟飞天斗拱",
      "殿后廊一对印度教湿婆神庙石柱跨文明奇观"
    ],
    "tips": "泉州西街步行可达，免费开放，西街天台咖啡馆可拍红砖古厝与双塔同框。",
    "wikiQueries": [
      "泉州开元寺",
      "Kaiyuan Temple (Quanzhou)"
    ],
    "modelSpec": {
      "archetype": "oct-pagoda",
      "bays": 3,
      "floors": 5,
      "roofStyle": "zanjian",
      "tileColor": "#a89f91",
      "woodColor": "#8d8478",
      "caption3D": "南宋八角五层花岗岩仿木巨石塔 · 石雕斗拱平坐栏杆与葫芦铜刹"
    }
  },
  {
    "id": "dayanta",
    "rank": 39,
    "eraYear": 652,
    "name": "西安大慈恩寺大雁塔",
    "shortName": "西安大雁塔",
    "province": "陕西",
    "city": "西安市",
    "county": "雁塔区",
    "coords": [
      108.964042,
      34.218203
    ],
    "eraCategory": "唐五代",
    "dynasty": "唐永徽三年（652年）· 玄奘主持盛唐楼阁式方塔",
    "tier": "T0",
    "categories": [
      "砖石琉璃塔"
    ],
    "highlights": "玄奘法师自天竺取经归来亲自主持建造的皇家藏经宝塔，四方七层通高 64.5 米，砖砌仿唐代木构柱枋斗拱，底层门楣石刻《大唐三藏圣教序》与唐代殿堂线刻极为珍贵。",
    "mustSeeDetails": [
      "稳重雄浑的方形七层仿木楼阁式唐塔比例",
      "底层西门楣珍贵的唐代佛殿建筑阴线石刻画（研究初盛唐木构铁证）",
      "褚遂良书《大唐三藏圣教序》原碑"
    ],
    "tips": "可登塔俯瞰长安城南北轴线，就在西安地铁大雁塔站旁。",
    "wikiQueries": [
      "大雁塔",
      "Giant Wild Goose Pagoda"
    ],
    "modelSpec": {
      "archetype": "square-pagoda",
      "bays": 3,
      "floors": 7,
      "roofStyle": "zanjian",
      "tileColor": "#9e8569",
      "woodColor": "#836b52",
      "caption3D": "盛唐方形七层仿木楼阁式砖塔 · 层层递收的雄健方正轮廓"
    }
  },
  {
    "id": "anyue",
    "rank": 40,
    "eraYear": 960,
    "name": "四川安岳石窟（毗卢洞紫竹观音 & 茗山寺）",
    "shortName": "安岳紫竹观音",
    "province": "四川",
    "city": "资阳市",
    "county": "安岳县",
    "coords": [
      105.624443,
      29.923215
    ],
    "eraCategory": "宋辽金",
    "dynasty": "唐至北宋 · 跷二郎腿的“东方维纳斯”紫竹观音与风化巨佛",
    "tier": "T0",
    "categories": [
      "石窟崖阁"
    ],
    "highlights": "“上承龙门，下启大足”的巴蜀石刻秘境，小红书与《黑神话：悟空》巡礼顶流！毗卢洞北宋“紫竹观音”斜倚峭壁、右腿曲起左足轻踏莲叶，英气与妩媚兼具；山巅茗山寺六米高北宋摩崖菩萨历经千年风化出如流动沙丘般的波纹奇观！",
    "mustSeeDetails": [
      "毗卢洞内打破一切宗教拘谨、闲适潇洒的北宋水月紫竹观音半圆雕彩绘像",
      "虎头山巅茗山寺被山风雕刻出绝美流线纹理的北宋文殊普贤巨像（《黑神话》取景）",
      "卧佛院唐代 23 米左侧卧大佛与华严洞精美宋刻十圣像"
    ],
    "tips": "安岳各石窟散落乡野山头（毗卢洞、茗山寺、华严洞、圆觉洞），自驾串联体验最佳！",
    "wikiQueries": [
      "毗卢洞石刻造像",
      "茗山寺摩崖造像",
      "安岳石窟",
      "安岳县"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "songyuesita",
    "rank": 41,
    "eraYear": 523,
    "name": "河南登封嵩岳寺塔 & 少林寺初祖庵",
    "shortName": "嵩岳寺塔·初祖庵",
    "province": "河南",
    "city": "郑州市",
    "county": "登封市",
    "coords": [
      113.02212,
      34.50048
    ],
    "eraCategory": "唐五代",
    "dynasty": "北魏正光四年（523年）最古砖塔 · 北宋营造法式标本",
    "tier": "T0",
    "categories": [
      "砖石琉璃塔",
      "木构"
    ],
    "highlights": "嵩山“天地之中”古建群双璧：嵩岳寺塔是中国现存最古老的砖塔（近 1500 年历史）且为海内孤例十二边形密檐塔；少林初祖庵大殿则是与北宋《营造法式》完全吻合的宋构石柱木殿标本。",
    "mustSeeDetails": [
      "嵩岳寺塔优美的抛物线外轮廓与海内唯一十二边形十五层密檐",
      "少林寺初祖庵北宋宣和七年八角石柱浮雕与宋代斗拱",
      "周边更可串联元代观星台与汉三阙"
    ],
    "tips": "位于河南嵩山南麓，一日即可刷完北魏、汉、唐、宋、元历代国保。",
    "wikiQueries": [
      "嵩岳寺塔",
      "Songyue Pagoda"
    ],
    "modelSpec": {
      "archetype": "oct-pagoda",
      "bays": 3,
      "floors": 9,
      "roofStyle": "zanjian",
      "tileColor": "#9b8367",
      "woodColor": "#856e54",
      "caption3D": "北魏十二边形密檐古砖塔意象 · 高大塔身配层层紧密抛物线叠涩密檐"
    }
  },
  {
    "id": "lingyansi",
    "rank": 42,
    "eraYear": 1066,
    "name": "济南长清灵岩寺（四十尊宋塑罗汉 & 辟支塔）",
    "shortName": "济南灵岩寺",
    "province": "山东",
    "city": "济南市",
    "county": "长清区",
    "coords": [
      116.983771,
      36.362549
    ],
    "eraCategory": "宋辽金",
    "dynasty": "北宋嘉祐至明代 · 梁启超盛赞“海内第一名塑”",
    "tier": "T0",
    "categories": [
      "彩塑",
      "砖石琉璃塔"
    ],
    "highlights": "海内四大名刹之首！千佛殿内环坐 40 尊北宋至明代泥塑罗汉（其中 27 尊为纯正北宋原塑），血管青筋、骨骼肌肉与内心悲喜刻画到极致，被梁启超亲笔题赞为“海内第一名塑”！",
    "mustSeeDetails": [
      "千佛殿内神情逼真如真人的 40 尊宋明泥塑罗汉（1980年代维修甚至在腹腔发现宋代丝绸五脏！）",
      "高 55.7 米的北宋八角九层楼阁式砖塔“辟支塔”",
      "北魏至唐宋历代高僧石塔云集的墓塔林"
    ],
    "tips": "距济南市区或泰安均仅约 45 分钟车程，《黑神话》第三回墓塔林原型参考之一。",
    "wikiQueries": [
      "灵岩寺 (济南)",
      "灵岩寺",
      "Lingyan Temple (Jinan)"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "baoensi-pingwu",
    "rank": 43,
    "eraYear": 1440,
    "name": "四川平武报恩寺",
    "shortName": "平武报恩寺",
    "province": "四川",
    "city": "绵阳市",
    "county": "平武县",
    "coords": [
      104.530579,
      32.408729
    ],
    "eraCategory": "明清",
    "dynasty": "明正统五年（1440年）· 全金丝楠木“深山故宫”",
    "tier": "T0",
    "categories": [
      "木构",
      "彩塑",
      "壁画"
    ],
    "highlights": "明代土司王玺仿北京皇宫规制在川西北深山倾力建造的皇家级寺院！全寺清一色珍稀金丝楠木建造（不生虫不腐朽），斗拱多达 48 种，华严殿内一座 11 米高明代转轮经藏至今仍能推动旋转。",
    "mustSeeDetails": [
      "华严殿内高 11 米、巧夺天工的明代楠木转轮藏（全国保存最好）",
      "大悲殿 9 米高楠木千手观音与全寺近三百条盘龙木石雕",
      "绿琉璃剪边重檐歇山大雄宝殿与明代壁画"
    ],
    "tips": "位于绵阳去九寨沟必经路上，自驾九环线千万留半天给这座深山奇迹。",
    "wikiQueries": [
      "平武报恩寺",
      "Bao'en Temple (Pingwu)"
    ],
    "modelSpec": {
      "archetype": "double-palace",
      "bays": 5,
      "floors": 2,
      "roofStyle": "xieshan",
      "tileColor": "#2a6f54",
      "woodColor": "#5c3c28",
      "hasDragonPillars": true,
      "caption3D": "川北深山全楠木皇家规制重檐殿阁 · 翠绿琉璃瓦顶与蟠龙檐柱"
    }
  },
  {
    "id": "fujian-tulou",
    "rank": 44,
    "eraYear": 1662,
    "name": "南靖 & 永定福建土楼群（田螺坑 / 承启楼）",
    "shortName": "福建客家土楼",
    "province": "福建",
    "city": "漳州市",
    "county": "南靖县",
    "coords": [
      116.979687,
      24.655773
    ],
    "eraCategory": "明清",
    "dynasty": "明清生土夯筑巨堡 · 世界独一无二的家族圆形木土城堡",
    "tier": "T0",
    "categories": [
      "古城衙署",
      "木构"
    ],
    "highlights": "世界建筑史上的东方奇迹：厚达近两米的夯土外墙拔地四五层，内部却是严整精密的数百间纯木构悬挑通廊围合院落——田螺坑“四菜一汤”、东歪西斜七百年的裕昌楼、“土楼王”四环承启楼震撼世界。",
    "mustSeeDetails": [
      "田螺坑观景台俯瞰一圆三方一椭圆五座土楼同框的“四菜一汤”奇景",
      "元代始建裕昌楼三层往左歪、四层往右斜达15度却屹立七百年的木构韧性",
      "永定承启楼四圈同心圆四百间房聚族而居的空间秩序"
    ],
    "tips": "从厦门或漳州租车自驾约 2 小时可达，傍晚土楼内百盏红灯笼亮起时氛围绝佳。",
    "wikiQueries": [
      "福建土楼",
      "田螺坑土楼群",
      "Fujian Tulou"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "dayunyuan",
    "rank": 45,
    "eraYear": 940,
    "name": "平顺大云院（五代木构 & 五代壁画孤品）",
    "shortName": "平顺大云院",
    "province": "山西",
    "city": "长治市",
    "county": "平顺县",
    "shanxiRegion": "晋东南",
    "coords": [
      113.445571,
      36.367145
    ],
    "eraCategory": "唐五代",
    "dynasty": "五代后晋天福五年（940年）· 唯一五代寺庙壁画",
    "tier": "T0",
    "categories": [
      "木构",
      "壁画",
      "砖石琉璃塔"
    ],
    "highlights": "浊漳河谷五代遗珍：弥陀殿不仅本身是全国屈指可数的五代后晋木构，东壁与扇面墙更留存着全国唯一一处五代寺观壁画真迹（维摩诘经变），院外还有后周七宝石塔！",
    "mustSeeDetails": [
      "五代后晋弥陀殿大叉手与直棂窗早期木构细节",
      "全国仅存的 21 平米五代寺院壁画《维摩经变》与飞天",
      "院外雕刻华美的五代后周显德元年七宝塔"
    ],
    "tips": "位于平顺天台庵与龙门寺之间，三座唐五代国保一线串联仅半小时车程！",
    "wikiQueries": [
      "大云院",
      "平顺大云院",
      "七宝塔"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "shanhuasi",
    "rank": 46,
    "eraYear": 1128,
    "name": "大同善化寺",
    "shortName": "大同善化寺",
    "province": "山西",
    "city": "大同市",
    "county": "平城区",
    "shanxiRegion": "晋北",
    "coords": [
      113.300616,
      40.087301
    ],
    "eraCategory": "宋辽金",
    "dynasty": "辽金完整寺院布局 · 二十四诸天金塑",
    "tier": "T1",
    "categories": [
      "木构",
      "彩塑"
    ],
    "highlights": "中国现存规模最大、中轴最完整的辽金时期寺院建筑群（山门、三圣殿、大雄宝殿全为辽金原构），没有过度修缮，古意盎然。",
    "mustSeeDetails": [
      "辽代大雄宝殿内 33 尊金代彩塑（尤以鬼子母与大辩才天女最动人）",
      "金代三圣殿奇特壮观的斜拱（如意斗拱）盛开如花",
      "清净古朴的辽金高低错落台基院落格局"
    ],
    "tips": "免费预约入寺，午后阳光斜射入辽代大殿门窗时氛围极静谧。",
    "wikiQueries": [
      "善化寺",
      "Shanhua Temple"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 7,
      "floors": 1,
      "roofStyle": "wudian",
      "tileColor": "#4f565d",
      "woodColor": "#694734",
      "caption3D": "七开间辽代单檐庑殿佛殿 · 舒缓大屋顶与金代斜拱美学代表"
    }
  },
  {
    "id": "feilaifeng",
    "rank": 47,
    "eraYear": 960,
    "name": "杭州灵隐飞来峰造像 & 钱塘六和塔",
    "shortName": "飞来峰·六和塔",
    "province": "浙江",
    "city": "杭州市",
    "county": "西湖区",
    "coords": [
      120.131428,
      30.196041
    ],
    "eraCategory": "宋辽金",
    "dynasty": "五代吴越至宋元 · 江南第一石窟摩崖与钱塘镇潮巨塔",
    "tier": "T0",
    "categories": [
      "石窟崖阁",
      "砖石琉璃塔"
    ],
    "highlights": "《黑神话：悟空》重磅取景地！灵隐寺门前飞来峰石灰岩溪畔雕满 340 余尊五代、北宋与元代汉藏两系摩崖石刻；钱塘江畔北宋六和塔外木内砖（南宋砖身+清代十三层木外檐），登塔可揽钱塘江大桥壮景。",
    "mustSeeDetails": [
      "飞来峰溪涧旁全国最早最著名的南宋袒腹大笑布袋弥勒摩崖巨像",
      "元代杨琏真迦开凿的极具西夏藏传梵式风格的金刚手菩萨与多闻天王",
      "六和塔南宋砖塔芯内精美的宋代砖雕须弥座与牡丹飞天"
    ],
    "tips": "很多人直奔灵隐寺烧香却忽略了入口溪边峭壁上的五代宋元国宝造像，务必沿冷泉溪慢看！",
    "wikiQueries": [
      "飞来峰造像",
      "六和塔",
      "Liuhe Pagoda"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "chongfusi",
    "rank": 48,
    "eraYear": 1143,
    "name": "朔州崇福寺弥陀殿",
    "shortName": "朔州崇福寺",
    "province": "山西",
    "city": "朔州市",
    "county": "朔城区",
    "shanxiRegion": "晋北",
    "coords": [
      112.432444,
      39.3152
    ],
    "eraCategory": "宋辽金",
    "dynasty": "金皇统三年（1143年）· 金代五绝巨殿",
    "tier": "T1",
    "categories": [
      "木构",
      "彩塑",
      "壁画"
    ],
    "highlights": "金代建筑艺术集大成者：弥陀殿集金代匾额、琉璃脊兽、隔扇窗棂花、金代背光彩塑与千佛壁画“五绝”于一身，15 种几何棂花隔扇门窗冠绝天下。",
    "mustSeeDetails": [
      "殿前通排 15 种精密几何纹样的金代原装木雕窗棂",
      "屋顶近两米高的金代绿色琉璃武士与大鸱吻",
      "殿内通顶火焰背光金代西方三圣巨塑"
    ],
    "tips": "距应县木塔约 1 小时车程，走晋北线必顺路造访。",
    "wikiQueries": [
      "崇福寺 (朔州)",
      "Chongfu Temple"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 7,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#3d5852",
      "woodColor": "#75382a",
      "caption3D": "七开间高台金代单檐歇山巨殿 · 高耸殿身与绿色琉璃正脊鸱吻"
    }
  },
  {
    "id": "yiheyuan",
    "rank": 49,
    "eraYear": 1750,
    "name": "北京颐和园（佛香阁 & 画中游长廊）",
    "shortName": "颐和园佛香阁",
    "province": "北京",
    "city": "北京市",
    "county": "海淀区",
    "coords": [
      116.273981,
      39.999282
    ],
    "eraCategory": "明清",
    "dynasty": "清乾隆清漪园始建 · 中国皇家山水造园极巅",
    "tier": "T0",
    "categories": [
      "木构",
      "古城衙署"
    ],
    "highlights": "万寿山与昆明湖构筑的集江南园林与北方宫殿大成之作：20 米高石台之上耸立八角三层四重檐佛香阁统领全园天际线，后山须弥灵境更融合汉藏建筑风貌。",
    "mustSeeDetails": [
      "高台八角四重檐佛香阁与排云殿恢弘中轴建筑群",
      "全长 728 米绘有 1.4 万幅苏式彩画的昆明湖长廊与“画中游”山地阁楼",
      "十七孔桥冬至“金光穿洞”与谐趣园园中之园"
    ],
    "tips": "西山晴雪或傍晚夕阳照亮万寿山佛香阁金瓦时拍照最佳。",
    "wikiQueries": [
      "颐和园",
      "Summer Palace"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "yanshansi",
    "rank": 50,
    "eraYear": 1158,
    "name": "繁峙岩山寺文殊殿",
    "shortName": "繁峙岩山寺",
    "province": "山西",
    "city": "忻州市",
    "county": "繁峙县",
    "shanxiRegion": "晋北",
    "coords": [
      113.65979,
      39.230159
    ],
    "eraCategory": "宋辽金",
    "dynasty": "金大定七年（1167年）· 墙上《清明上河图》",
    "tier": "T1",
    "categories": [
      "壁画",
      "木构"
    ],
    "highlights": "金代宫廷画师王逵历时十年绘制的文殊殿壁画，界画宫苑楼阁毫发毕现、市井酒肆市集栩栩如生，被誉为“墙壁上的《清明上河图》”。",
    "mustSeeDetails": [
      "西壁与东壁精密绝伦的金代皇家界画宫殿与市井百态壁画",
      "水月观音半跏趺坐金代残塑",
      "五台山北麓静谧山村中的金代遗殿"
    ],
    "tips": "位于五台山北侧繁峙天岩村，与应县木塔、佛光寺恰好连成一线。",
    "wikiQueries": [
      "岩山寺"
    ],
    "modelSpec": {
      "archetype": "interior-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#4e555c",
      "woodColor": "#684a37",
      "interiorType": "mural-cyan",
      "caption3D": "金代五开间文殊殿 · 揭顶可观四壁金代宫廷界画巨制空间"
    }
  },
  {
    "id": "wanrong-jiwangmiao",
    "rank": 51,
    "eraYear": 1023,
    "name": "万荣太赵稷王庙（唯一北宋庑殿顶孤例）",
    "shortName": "万荣稷王庙",
    "province": "山西",
    "city": "运城市",
    "county": "万荣县",
    "shanxiRegion": "晋南",
    "coords": [
      110.780039,
      35.449086
    ],
    "eraCategory": "宋辽金",
    "dynasty": "北宋天圣元年（1023年）· 海内孤例北宋单檐庑殿顶",
    "tier": "T0",
    "categories": [
      "木构"
    ],
    "highlights": "古建硬核玩家来运城必朝圣的隐秘重器！2011 年考古确认为北宋天圣元年原构，是中国现存唯一的北宋庑殿顶建筑（最高等级屋顶形制），无普拍枋、斗拱直接坐于柱头，唐宋过渡气息纯正。",
    "mustSeeDetails": [
      "全国孤例的北宋单檐庑殿顶舒缓屋坡与生起曲线",
      "柱头无普拍枋、直接承托五铺作双下昂斗拱的古制",
      "元代戏台同院对望"
    ],
    "tips": "位于万荣南张乡太赵村，就在运城去万荣飞云楼的顺路省道旁（绕行仅 10 分钟）！",
    "wikiQueries": [
      "万荣稷王庙",
      "稷王庙 (万荣)"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "zhenwuge",
    "rank": 52,
    "eraYear": 1573,
    "name": "广西容县经略台真武阁（四柱悬空杠杆奇构）",
    "shortName": "容县真武阁",
    "province": "广西",
    "city": "玉林市",
    "county": "容县",
    "coords": [
      110.56002,
      22.85492
    ],
    "eraCategory": "明清",
    "dynasty": "明万历元年（1573年）· 二层四根承重内柱全部悬空不落地的神迹",
    "tier": "T0",
    "categories": [
      "木构"
    ],
    "highlights": "与岳阳楼、黄鹤楼、滕王阁并称江南四大名楼，且是梁思成专门撰文解密的力学神作：三层纯格木楼阁中，承受上层重屋顶的四根二层金柱竟然全部悬空离楼板两三厘米！全靠下层挑枋像天平杠杆一样撬起整座顶层，四百五十年台风地震纹丝不动！",
    "mustSeeDetails": [
      "亲自上二楼低头看四根粗大承重内柱柱脚“悬空不沾地”的杠杆天平奇观",
      "全楼三千格木构件纯榫卯咬合、绿琉璃瓦脊轻盈翘角",
      "唐代诗人元结所筑经略台古基与绣江风光"
    ],
    "tips": "中国古建木构力学最具戏剧性的一处现场实物，任何古建迷亲眼见到悬柱都会起鸡皮疙瘩！",
    "wikiQueries": [
      "经略台真武阁",
      "真武阁",
      "Zhenwu Pavilion"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "guanyintang",
    "rank": 53,
    "eraYear": 1582,
    "name": "长治观音堂",
    "shortName": "长治观音堂",
    "province": "山西",
    "city": "长治市",
    "county": "潞州区",
    "shanxiRegion": "晋东南",
    "coords": [
      113.083333,
      36.228021
    ],
    "eraCategory": "明清",
    "dynasty": "明万历十年（1582年）· 与小西天并称明代悬塑双璧",
    "tier": "T1",
    "categories": [
      "彩塑",
      "木构"
    ],
    "highlights": "比小西天早建半个多世纪的明代三教合一悬塑殿堂！三开间小殿四壁直达梁顶悬塑出五百余尊佛、道、儒三教神仙，精致繁密如立体微雕画卷。",
    "mustSeeDetails": [
      "主龛观音大士与头顶横梁上三教鼻祖（释迦、老子、孔子）并坐悬塑",
      "南北两壁层层叠叠的二十四诸天、十二圆觉与十八罗汉渡海",
      "离长治市区极近却游人清净的宝藏国保"
    ],
    "tips": "就在长治市区西北郊梁家庄，打车 15 分钟即达，必带小望远镜细品梁顶悬塑。",
    "wikiQueries": [
      "长治观音堂",
      "观音堂 (长治)"
    ],
    "modelSpec": {
      "archetype": "interior-hall",
      "bays": 3,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#455159",
      "woodColor": "#763428",
      "interiorType": "xuansu-gold",
      "caption3D": "三开间明代悬山/歇山小殿 · 揭顶透视满墙直达梁架的三教五百神佛悬塑"
    }
  },
  {
    "id": "qudansi",
    "rank": 54,
    "eraYear": 1392,
    "name": "青海海东瞿昙寺（高原小故宫）",
    "shortName": "青海瞿昙寺",
    "province": "青海",
    "city": "海东市",
    "county": "乐都区",
    "coords": [
      102.297986,
      36.354655
    ],
    "eraCategory": "明清",
    "dynasty": "明洪武至宣德敕建 · 青藏高原上的明初皇家紫禁城标本",
    "tier": "T0",
    "categories": [
      "木构",
      "壁画"
    ],
    "highlights": "古建圈公认的“北京故宫明初原貌活化石”！明太祖至宣宗三朝皇帝直接在青藏高原边缘按南京/北京明初皇宫图纸赐建，北京故宫早已被清代改建，这里却原封不动保留着明宣德隆国殿与 400 平米明代巨幅壁画长廊！",
    "mustSeeDetails": [
      "与北京故宫奉天殿同源的明宣德二年重檐庑殿顶“隆国殿”及六抹头隔扇",
      "东西抄手回廊绵延 51 间的明清汉藏交融巨幅佛传壁画廊",
      "明初御赐碑亭、小钟鼓楼与原装明代彩画"
    ],
    "tips": "距西宁市区仅约 1.5 小时车程，游客极少、震撼度拉满的顶级冷门神作。",
    "wikiQueries": [
      "瞿昙寺",
      "Qutan Temple"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "tiantaian",
    "rank": 55,
    "eraYear": 929,
    "name": "平顺天台庵",
    "shortName": "平顺天台庵",
    "province": "山西",
    "city": "长治市",
    "county": "平顺县",
    "shanxiRegion": "晋东南",
    "coords": [
      113.405338,
      36.383291
    ],
    "eraCategory": "唐五代",
    "dynasty": "晚唐五代后唐（929年）· 山巅孤高早期木构",
    "tier": "T1",
    "categories": [
      "木构"
    ],
    "highlights": "孤立于太行山村高岗之上的三开间小佛殿，出檐深广、翼角轻盈。2014 年落架大修发现五代后唐天成四年题记，是晚唐至五代过渡的经典孤本。",
    "mustSeeDetails": [
      "三开间单檐歇山顶极优美的晚唐五代屋面举折曲线",
      "四椽栿通达前后的极简早期无内柱梁架",
      "浊漳河谷俯瞰山野的旷远意境"
    ],
    "tips": "院落虽小却如一件大型古建筑盆景艺术品，距长治市区约 1 小时车程。",
    "wikiQueries": [
      "天台庵"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 3,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#565c62",
      "woodColor": "#6d503c",
      "caption3D": "高台三开间单檐歇山早期小殿 · 飞檐深远如翼、纯粹简练的唐五代木构美学"
    }
  },
  {
    "id": "zhaozhouqiao",
    "rank": 56,
    "eraYear": 605,
    "name": "赵县安济桥（赵州桥） & 柏林禅寺",
    "shortName": "赵州桥",
    "province": "河北",
    "city": "石家庄市",
    "county": "赵县",
    "coords": [
      114.76923,
      37.720939
    ],
    "eraCategory": "唐五代",
    "dynasty": "隋大业年间（约605年）· 世界最早敞肩坦弧石拱桥",
    "tier": "T0",
    "categories": [
      "砖石琉璃塔"
    ],
    "highlights": "隋代匠师李春设计建造，比欧洲同类敞肩拱桥早 1100 多年！37.4 米单孔跨度屹立洨河 1400 余年历经八次大地震与十次水灾安然无恙，县城内还可同看元代柏林禅寺赵州塔。",
    "mustSeeDetails": [
      "主拱肩部左右各开两个小腹拱的“敞肩拱”泄洪减重旷世发明",
      "28 道独立并列纵向砌筑拱券与隋唐蟠龙吸水兽栏板浮雕",
      "顺路 10 分钟可看赵县陀罗尼经幢（全国最高北宋石经幢）与柏林禅寺"
    ],
    "tips": "现已免费预约入园，距石家庄正定约 50 分钟车程。",
    "wikiQueries": [
      "安济桥",
      "赵州桥",
      "Anji Bridge"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "jingzhou-taihuiguan",
    "rank": 57,
    "eraYear": 1393,
    "name": "荆州古城墙 & 荆州三观（太晖观 / 玄妙观）",
    "shortName": "荆州古城·三观",
    "province": "湖北",
    "city": "荆州市",
    "county": "荆州区",
    "coords": [
      112.170847,
      30.360607
    ],
    "eraCategory": "明清",
    "dynasty": "明洪武湘王宫改建太晖观 · 11公里南方最完整砖城垣",
    "tier": "T0",
    "categories": [
      "古城衙署",
      "木构"
    ],
    "highlights": "三国名城荆州不仅拥有周长 11.28 公里、六座城门瓮城俱全的南方第一完好古城墙，城内外更坐落着元明皇家级道观“荆州三观”——尤以明太祖十二子湘王朱柏耗王宫规制营建的太晖观祖师殿（铜顶与十二根镂雕盘龙石柱）最为惊艳！",
    "mustSeeDetails": [
      "太晖观高台之上明代祖师殿罕见的鎏金铜瓦屋脊与前廊整石镂雕蟠龙柱",
      "荆州玄妙观元明重檐玉皇阁与紫皇殿皇家道教遗构",
      "东门宾阳楼瓮城与糯米石灰浆砌筑的明清完整城防体系"
    ],
    "tips": "逛完荆州古城墙与荆州博物馆（战国楚漆器丝绸神品），骑车十分钟即可探访太晖观与玄妙观。",
    "wikiQueries": [
      "荆州城墙",
      "太晖观",
      "荆州玄妙观"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "qingliansi",
    "rank": 58,
    "eraYear": 867,
    "name": "晋城青莲寺",
    "shortName": "晋城青莲寺",
    "province": "山西",
    "city": "晋城市",
    "county": "泽州县",
    "shanxiRegion": "晋东南",
    "coords": [
      112.995729,
      35.458191
    ],
    "eraCategory": "唐五代",
    "dynasty": "唐代垂腿坐佛彩塑 · 北宋彩塑双绝古刹",
    "tier": "T1",
    "categories": [
      "彩塑",
      "木构"
    ],
    "highlights": "坐落丹河峡谷绝壁之上，分古青莲寺与新青莲寺：下院藏有极其罕见的唐代彩塑（全国仅存三处寺庙唐塑之一），上院满堂北宋彩塑气度雍容。",
    "mustSeeDetails": [
      "古青莲寺藏经阁内唐咸通年间倚坐弥勒佛与胁侍唐代原塑",
      "上院释迦殿与罗汉堂神韵超逸的北宋彩塑群",
      "千年银杏古树与峡谷丹河山势"
    ],
    "tips": "距府城玉皇庙仅约 25 分钟车程，两者一宋唐佛塑、一元代道塑，绝配同游。",
    "wikiQueries": [
      "青莲寺"
    ],
    "modelSpec": {
      "archetype": "interior-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#48525a",
      "woodColor": "#6a4835",
      "interiorType": "statues-ring",
      "caption3D": "山崖古刹北宋释迦殿 · 揭顶可观殿内唐宋一脉相承的彩塑神坛格局"
    }
  },
  {
    "id": "geyuansi",
    "rank": 59,
    "eraYear": 966,
    "name": "涞源阁院寺文殊殿（辽代木构孤珍）",
    "shortName": "涞源阁院寺",
    "province": "河北",
    "city": "保定市",
    "county": "涞源县",
    "coords": [
      114.688133,
      39.353933
    ],
    "eraCategory": "宋辽金",
    "dynasty": "辽应历十六年（966年）· 现存最精美辽代菱花窗棂",
    "tier": "T0",
    "categories": [
      "木构",
      "壁画"
    ],
    "highlights": "比蓟州独乐寺还早 18 年的辽代早期木构重器！文殊殿保留着全国年代最早、纹样最华丽的辽代原装“毬纹格子门”与直棂窗，仿佛把唐宋古画里的隔扇窗直接搬到了眼前。",
    "mustSeeDetails": [
      "全国最古老且完整无缺的辽代原装隔扇门雕花窗棂",
      "辽应历十六年三开间单檐歇山大木作斗拱与彻上明造梁架",
      "殿内壁画与院前辽代铁钟"
    ],
    "tips": "位于太行山北端涞源县城内，从北京或大同/五台山自驾顺路可达。",
    "wikiQueries": [
      "阁院寺",
      "Geyuan Temple"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "kongmiao",
    "rank": 60,
    "eraYear": 1724,
    "name": "山东曲阜孔庙大成殿",
    "shortName": "曲阜孔庙",
    "province": "山东",
    "city": "济宁市",
    "county": "曲阜市",
    "coords": [
      116.990089,
      35.595712
    ],
    "eraCategory": "明清",
    "dynasty": "清雍正敕建 · 二十八根深浮雕蟠龙石柱皇宫规制",
    "tier": "T1",
    "categories": [
      "木构",
      "古城衙署"
    ],
    "highlights": "与故宫太和殿、泰山天贶殿并称“东方三大殿”。大成殿四周环立 28 根整石高浮雕双龙戏珠巨柱，艺术水准甚至令乾隆祭孔时都要覆红绫以免皇宫相形见绌。",
    "mustSeeDetails": [
      "前檐十根深浮雕双龙戏珠巨型整石檐柱（精绝冠于全国）",
      "九开间重檐歇山黄琉璃瓦皇家顶规制",
      "殿前宋代杏坛十字亭与金代碑亭"
    ],
    "tips": "京沪高铁曲阜东站打车 20 分钟即达，“三孔”联票可逛一整天。",
    "wikiQueries": [
      "曲阜孔庙",
      "Temple of Confucius, Qufu"
    ],
    "modelSpec": {
      "archetype": "double-palace",
      "bays": 9,
      "floors": 2,
      "roofStyle": "xieshan",
      "tileColor": "#d89b27",
      "woodColor": "#8f2c22",
      "hasDragonPillars": true,
      "caption3D": "九开间重檐歇山金琉璃顶巨殿 · 前廊高浮雕蟠龙巨石檐柱列阵"
    }
  },
  {
    "id": "daimiao",
    "rank": 61,
    "eraYear": 1009,
    "name": "泰安岱庙天贶殿",
    "shortName": "泰安岱庙",
    "province": "山东",
    "city": "泰安市",
    "county": "泰山区",
    "coords": [
      117.131155,
      36.194943
    ],
    "eraCategory": "宋辽金",
    "dynasty": "北宋大中祥符二年创建 · 东方三大宫殿之一与宋代巨幅壁画",
    "tier": "T0",
    "categories": [
      "木构",
      "壁画",
      "古城衙署"
    ],
    "highlights": "历代帝王封禅泰山的行宫祖庙，天贶殿与北京故宫太和殿、曲阜孔庙大成殿并称“中国古代三大宫殿”！殿内三壁绘有高 3.3 米、长达 62 米的北宋风格《泰山神启跸回銮图》巨幅壁画。",
    "mustSeeDetails": [
      "九开间重檐庑殿黄琉璃瓦天贶殿雄伟皇家气派",
      "殿内长达 62 米描绘东岳大帝出巡与归返的 600 余人巨幅壁画",
      "两千一百年树龄的汉武帝手植汉柏与秦李斯泰山刻石残碑"
    ],
    "tips": "位于泰山登山中轴线起点，登泰山前必先拜岱庙。",
    "wikiQueries": [
      "岱庙",
      "Dai Temple"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "guandimiao",
    "rank": 62,
    "eraYear": 1702,
    "name": "解州关帝庙",
    "shortName": "解州关帝庙",
    "province": "山西",
    "city": "运城市",
    "county": "盐湖区",
    "shanxiRegion": "晋南",
    "coords": [
      110.84852,
      34.91082
    ],
    "eraCategory": "明清",
    "dynasty": "明清皇家规制 · 武庙之祖",
    "tier": "T1",
    "categories": [
      "木构",
      "古城衙署"
    ],
    "highlights": "中国现存规模最大的宫殿式关帝庙宇。后院压轴建筑“春秋楼”以二层悬梁吊柱绝技与繁复木雕闻名天下。",
    "mustSeeDetails": [
      "春秋楼二层外廊悬空不落地的“悬梁吊柱”奇构",
      "崇宁殿前 26 根巨型蟠龙石雕柱",
      "御书楼与主殿顶绚丽的孔雀蓝琉璃脊兽"
    ],
    "tips": "距运城市区仅半小时车程，冬季 16:30 停止入园。",
    "wikiQueries": [
      "解州关帝庙",
      "Guandi Temple (Xiezhou)"
    ],
    "modelSpec": {
      "archetype": "double-palace",
      "bays": 7,
      "floors": 2,
      "roofStyle": "xieshan",
      "tileColor": "#2e7758",
      "woodColor": "#882e23",
      "hasDragonPillars": true,
      "caption3D": "重檐歇山皇家武庙高阁（春秋楼形制）· 二层回廊悬柱与盘龙檐柱"
    }
  },
  {
    "id": "zhuozhengyuan",
    "rank": 63,
    "eraYear": 1509,
    "name": "苏州拙政园 & 留园",
    "shortName": "苏州拙政园",
    "province": "江苏",
    "city": "苏州市",
    "county": "姑苏区",
    "coords": [
      120.628072,
      31.323948
    ],
    "eraCategory": "明清",
    "dynasty": "明正德四年始筑 · 中国江南文人古典园林之首",
    "tier": "T0",
    "categories": [
      "古城衙署",
      "木构"
    ],
    "highlights": "中国四大名园之冠，以水为中心、移步换景的咫尺山林空间哲学：远香堂、香洲石舫、与谁同坐轩，巧妙借景一墙之外的北寺塔，将明清江南木作轩榭与叠山理水推向极致。",
    "mustSeeDetails": [
      "西望借景报恩寺北寺塔入园的经典中国造园借景手法",
      "三十六鸳鸯馆蓝白西洋玻璃花窗与波形长廊",
      "紧邻贝聿铭设计封山之作苏州博物馆，传统与现代江南同游"
    ],
    "tips": "早 7:30 第一批入园才能体验没有旅行团喧嚣的真江南晨雾园林。",
    "wikiQueries": [
      "拙政园",
      "Humble Administrator's Garden"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "mingxianling",
    "rank": 64,
    "eraYear": 1519,
    "name": "荆门钟祥明显陵",
    "shortName": "钟祥明显陵",
    "province": "湖北",
    "city": "荆门市",
    "county": "钟祥市",
    "coords": [
      112.635358,
      31.203348
    ],
    "eraCategory": "明清",
    "dynasty": "明嘉靖敕建 · 世界遗产明代最大单体帝陵（一陵双冢）",
    "tier": "T0",
    "categories": [
      "古城衙署"
    ],
    "highlights": "嘉靖皇帝通过“大礼议”为生父兴献王朱祐杬升级扩建的旷世皇陵，占地 183 公顷为明代所有单体帝陵之冠！独创前后两个地下玄宫由瑶台相连的“一陵双冢”哑铃形孤例与蜿蜒如龙的九曲御河龙鳞神道。",
    "mustSeeDetails": [
      "海内帝陵唯一的“一陵双冢”前后双宝城与琉璃琼花双龙影壁",
      "蜿蜒 1300 余米的龙鳞砾石神道、内明塘与五座汉白玉御桥",
      "神道石像生与红门棱恩殿皇家红墙黄瓦规制"
    ],
    "tips": "距钟祥市区仅 15 分钟车程，钟祥城内还可顺访元代兴王府与明代元佑宫木构。",
    "wikiQueries": [
      "明显陵",
      "Ming Xianling"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "pingyao",
    "rank": 65,
    "eraYear": 1163,
    "name": "平遥古城 & 文庙金代大成殿",
    "shortName": "平遥古城",
    "province": "山西",
    "city": "晋中市",
    "county": "平遥县",
    "shanxiRegion": "晋中",
    "coords": [
      112.185476,
      37.204398
    ],
    "eraCategory": "明清",
    "dynasty": "完整明清龟城格局 · 全国最古老金代文庙大殿",
    "tier": "T1",
    "categories": [
      "古城衙署",
      "木构"
    ],
    "highlights": "中国保存最完好的四大古城之一，不仅有周长 6 公里的明代城墙、市楼、日升昌票号，城内平遥文庙大成殿更是全国现存最早的文庙金代木构（1163 年）。",
    "mustSeeDetails": [
      "平遥文庙金大定三年大成殿硕大斜梁与斗拱",
      "明代古城墙 72 敌楼 3000 垛口与城中心金井市楼",
      "城隍庙琉璃与清虚观道教木构"
    ],
    "tips": "进城免费，买通票可看城墙、文庙、县衙、日升昌等 22 处景点。",
    "wikiQueries": [
      "平遥古城",
      "Ancient City of Pingyao"
    ],
    "modelSpec": {
      "archetype": "ancient-town",
      "bays": 5,
      "floors": 3,
      "roofStyle": "xieshan",
      "tileColor": "#3d5e53",
      "woodColor": "#75382a",
      "caption3D": "明清古城街市中心三层市楼与文庙院落天际线"
    }
  },
  {
    "id": "xuanmiaoguan",
    "rank": 66,
    "eraYear": 1179,
    "name": "苏州玄妙观三清殿（江南第一南宋巨构）",
    "shortName": "苏州玄妙观",
    "province": "江苏",
    "city": "苏州市",
    "county": "姑苏区",
    "coords": [
      120.626124,
      31.312275
    ],
    "eraCategory": "宋辽金",
    "dynasty": "南宋淳熙六年（1179年）· 江南现存体量最大宋代木构",
    "tier": "T0",
    "categories": [
      "木构"
    ],
    "highlights": "就在苏州最繁华的观前街正中心！面阔九间、进深六间的重檐歇山巨殿，是长江以南现存规模最宏大的南宋木结构原物，上檐保留纯正南宋斗拱与吴道子老君像宋刻石碑。",
    "mustSeeDetails": [
      "面阔九间、翼角高高飞翘如凤凰展翅的南宋重檐歇山巨顶",
      "殿内四根南宋抹角石柱、上层南宋斗拱与下昂",
      "吴道子画、唐玄宗赞、颜真卿书的镇殿宋碑"
    ],
    "tips": "逛苏州平江路与观前街时抬脚即入，千万别把这座南宋真巨构当成仿古街景擦肩而过！",
    "wikiQueries": [
      "玄妙观 (苏州)",
      "玄妙观",
      "Xuanmiao Temple"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "fushengsi",
    "rank": 67,
    "eraYear": 1322,
    "name": "新绛福胜寺",
    "shortName": "福胜寺",
    "province": "山西",
    "city": "运城市",
    "county": "新绛县",
    "shanxiRegion": "晋南",
    "coords": [
      111.174134,
      35.752616
    ],
    "eraCategory": "元代",
    "dynasty": "元明重修 · 渡海观音悬塑秘境",
    "tier": "T1",
    "categories": [
      "彩塑",
      "木构"
    ],
    "highlights": "藏在乡间村落的彩塑艺术宝库，弥陀殿背面的明代“渡海观音”与凌空飞天柔美灵动，被誉为晋南最美菩萨像之一。",
    "mustSeeDetails": [
      "弥陀殿主佛背后的明代南海渡海观音与善财龙女悬塑",
      "元代罗汉彩塑与四大天王威严造像",
      "《黑神话：悟空》实景扫描取景遗珍"
    ],
    "tips": "距新绛县城约 25 分钟车程，村路安静好停车，可近距离静心细看彩塑。",
    "wikiQueries": [
      "福胜寺 (新绛)"
    ],
    "modelSpec": {
      "archetype": "interior-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#495057",
      "woodColor": "#694533",
      "interiorType": "xuansu-gold",
      "caption3D": "五开间元代弥陀殿 · 揭顶可见殿内主佛坛与背面渡海观音悬塑背屏"
    }
  },
  {
    "id": "hongcun-xidi",
    "rank": 68,
    "eraYear": 1403,
    "name": "黄山宏村 & 西递徽派古村落",
    "shortName": "宏村·西递",
    "province": "安徽",
    "city": "黄山市",
    "county": "黟县",
    "coords": [
      117.986863,
      30.001063
    ],
    "eraCategory": "明清",
    "dynasty": "明永乐仿牛形水系古村 · 粉墙黛瓦徽派民居巅峰",
    "tier": "T0",
    "categories": [
      "古城衙署",
      "木构"
    ],
    "highlights": "世界文化遗产，中国传统聚落规划与徽派建筑美学的极致：宏村以山为牛头、水圳为牛肠、月沼为牛胃、南湖为牛肚引水入户；承志堂与西递敬爱堂内满眼贴金徽州木雕。",
    "mustSeeDetails": [
      "月沼半月碧水倒映层叠粉墙黛瓦马头墙的传世中国水墨构图",
      "“民间故宫”承志堂耗白银六十万两精雕的百人宴乐贴金木雕梁枋",
      "西递村口明万历胡文光刺史石牌楼与百座明清古宅"
    ],
    "tips": "强烈建议在村里住一晚，清晨 6:30 晨雾未散、游客未至时的月沼与南湖最接近水墨真境。",
    "wikiQueries": [
      "宏村",
      "西递",
      "Hongcun"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "qinglongsi",
    "rank": 69,
    "eraYear": 1289,
    "name": "稷山青龙寺 & 马村宋金砖雕墓",
    "shortName": "青龙寺·砖雕墓",
    "province": "山西",
    "city": "运城市",
    "county": "稷山县",
    "shanxiRegion": "晋南",
    "coords": [
      110.927357,
      35.588653
    ],
    "eraCategory": "元代",
    "dynasty": "元明水陆壁画 · 宋金地下仿木砖雕",
    "tier": "T1",
    "categories": [
      "壁画",
      "木构"
    ],
    "highlights": "青龙寺藏有近 200 平米元明水陆壁画，与永乐宫一佛一道并称晋南壁画双绝；仅百米外的马村砖雕墓将宋金地上豪宅戏台斗拱全刻于地下墓室。",
    "mustSeeDetails": [
      "青龙寺腰殿与后殿笔法精妙的元代水陆神祇壁画",
      "下到马村地下墓室亲眼仰视宋金仿木斗拱、戏台与“妇人启门”砖雕",
      "可顺路 10 分钟同游县城内木石雕极精的稷山稷王庙"
    ],
    "tips": "青龙寺与马村砖雕墓紧挨着，一次停车两处国保一起刷完。",
    "wikiQueries": [
      "青龙寺 (稷山)",
      "马村砖雕墓"
    ],
    "modelSpec": {
      "archetype": "interior-hall",
      "bays": 3,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#4f555c",
      "woodColor": "#644835",
      "interiorType": "mural-cyan",
      "caption3D": "元代单檐歇山佛殿 · 揭顶可观四壁满绘的元明水陆法会壁画空间"
    }
  },
  {
    "id": "huqiuta",
    "rank": 70,
    "eraYear": 959,
    "name": "江苏苏州虎丘云岩寺塔",
    "shortName": "苏州虎丘塔",
    "province": "江苏",
    "city": "苏州市",
    "county": "姑苏区",
    "coords": [
      120.58058,
      31.335892
    ],
    "eraCategory": "唐五代",
    "dynasty": "五代后周至北宋建隆二年（961年）· 江南第一千年斜塔",
    "tier": "T1",
    "categories": [
      "砖石琉璃塔"
    ],
    "highlights": "江南现存最古老的大型砖塔，八角七层仿木结构，塔顶偏离中心达 2.34 米，被称为“东方比萨斜塔”，完美记录了五代至宋初江南木构向砖石转译的细节。",
    "mustSeeDetails": [
      "八角七层双套筒砖砌仿五代木构柱枋斗拱",
      "肉眼清晰可见的向东北方向千年古朴倾斜姿态",
      "剑池摩崖石刻与江南名园山林景观"
    ],
    "tips": "保护性限制仅在塔外与一层周览，可同日串联苏州拙政园、留园与报恩寺北寺塔。",
    "wikiQueries": [
      "虎丘塔",
      "Yunyan Pagoda"
    ],
    "modelSpec": {
      "archetype": "oct-pagoda",
      "bays": 3,
      "floors": 7,
      "roofStyle": "zanjian",
      "tileColor": "#7a6c5d",
      "woodColor": "#695848",
      "caption3D": "江南五代宋初八角七层仿木古砖塔 · 挺拔秀丽的双套筒砖构塔身"
    }
  },
  {
    "id": "guangdesi-duobaota",
    "rank": 71,
    "eraYear": 1494,
    "name": "襄阳广德寺多宝塔（明代五塔奇构）",
    "shortName": "襄阳多宝塔",
    "province": "湖北",
    "city": "襄阳市",
    "county": "襄城区",
    "coords": [
      112.041848,
      32.008249
    ],
    "eraCategory": "明清",
    "dynasty": "明弘治七年（1494年）· 海内孤例喇嘛主塔配四方密檐子塔",
    "tier": "T1",
    "categories": [
      "砖石琉璃塔"
    ],
    "highlights": "中国现存七座金刚宝座塔中造型最奇特的一座：八角形须弥高台宝座上，正中耸立藏式覆钵喇嘛主塔，四角竟环绕四座汉式六角密檐砖塔（而非常见的方形密檐五塔），塔旁与1500年唐代“将军古银杏”相伴千年。",
    "mustSeeDetails": [
      "全国独一份的“一覆钵藏塔 + 四六角汉式密檐塔”汉藏合璧金刚宝座塔",
      "高台基座四面精雕的明代石券门佛龛与莲瓣须弥座",
      "寺内树龄逾 1500 年、康熙赐封“护法尊”的参天古银杏王"
    ],
    "tips": "就在诸葛亮躬耕地古隆中景区旁 2 公里，还可同日游览襄阳古城临汉门与夫人城。",
    "wikiQueries": [
      "广德寺多宝塔",
      "多宝佛塔"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "xiantongsi",
    "rank": 72,
    "eraYear": 1606,
    "name": "五台山显通寺（无梁殿 & 明代铜殿）",
    "shortName": "五台显通寺",
    "province": "山西",
    "city": "忻州市",
    "county": "五台县",
    "shanxiRegion": "晋北",
    "coords": [
      113.596393,
      39.009694
    ],
    "eraCategory": "明清",
    "dynasty": "东汉肇建 · 五台山开山首刹与青铜金殿",
    "tier": "T1",
    "categories": [
      "木构",
      "砖石琉璃塔"
    ],
    "highlights": "与洛阳白马寺同为中国最早佛寺之一，中轴线上奇构云集：既有明代砖砌仿木巨构“无梁殿”，更有耗铜十万斤铸造的明万历鎏金青铜宝殿与五座铜塔。",
    "mustSeeDetails": [
      "明万历年间十万斤青铜浇铸、内壁满铸万佛的显通寺铜殿",
      "通体不用一木、纯青砖仿重檐歇山斗拱的明代无梁殿",
      "大雄宝殿与千钵文殊铜像殿"
    ],
    "tips": "位于五台山台怀镇核心区，步行即可连逛塔院寺与菩萨顶。",
    "wikiQueries": [
      "显通寺",
      "Xiantong Temple"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "shisisi",
    "rank": 73,
    "eraYear": 1356,
    "name": "丽水庆元时思寺 & 浙南木拱廊桥群",
    "shortName": "庆元时思寺",
    "province": "浙江",
    "city": "丽水市",
    "county": "庆元县",
    "coords": [
      119.591812,
      27.806041
    ],
    "eraCategory": "元代",
    "dynasty": "宋元深山秘境古刹 · 《清明上河图》虹桥活化石廊桥",
    "tier": "T0",
    "categories": [
      "木构"
    ],
    "highlights": "因《黑神话：悟空》“紫云山”实景取景一举封神！海拔千米的白鹤山云雾古杉林中，苔痕斑驳的元明木构时思寺大殿、马仙宫与宋代梅氏宗祠静卧深山；山下更散落如龙桥等不用一钉编木成拱的“宋代虹桥”活标本！",
    "mustSeeDetails": [
      "千年柳杉林掩映、青苔满瓦的时思寺大雄宝殿宋元混构梁架",
      "寺旁精巧的双层重檐木构钟楼（《黑神话》名机位）",
      "距离不远的明代“如龙桥”贯木拱廊桥绝技"
    ],
    "tips": "位于浙闽交界深山云海间，雨后起雾时仙气完全不输游戏画面。",
    "wikiQueries": [
      "时思寺",
      "如龙桥",
      "庆元县"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "chongshengsi",
    "rank": 74,
    "eraYear": 836,
    "name": "云南大理崇圣寺三塔（千寻塔）",
    "shortName": "大理崇圣寺三塔",
    "province": "云南",
    "city": "大理州",
    "county": "大理市",
    "coords": [
      100.147188,
      25.705538
    ],
    "eraCategory": "唐五代",
    "dynasty": "唐南诏国（9世纪）· 苍山洱海间十六层唐风密檐巨塔",
    "tier": "T1",
    "categories": [
      "砖石琉璃塔"
    ],
    "highlights": "南诏国时期由长安工匠协助建造的皇家佛塔：主塔千寻塔高 69.13 米，方形十六层密檐与西安小雁塔一脉相承；南北两座宋代大理国八角十层小塔呈鼎足之势背靠苍山雪峰。",
    "mustSeeDetails": [
      "近 70 米高的唐南诏方形十六层密檐主塔千寻塔",
      "南北两座向内微倾的宋代八角砖塔三星拱月构图",
      "聚影池中苍山十九峰与三塔倒影同框"
    ],
    "tips": "清晨太阳从洱海方向升起照亮三塔与苍山雪顶时拍倒影最绝。",
    "wikiQueries": [
      "崇圣寺三塔",
      "Three Pagodas"
    ],
    "modelSpec": {
      "archetype": "square-pagoda",
      "bays": 3,
      "floors": 11,
      "roofStyle": "zanjian",
      "tileColor": "#cbbba4",
      "woodColor": "#b5a288",
      "caption3D": "唐南诏方形高耸密檐白塔（千寻塔形制）· 修长纺锤曲线与鎏金宝顶"
    }
  },
  {
    "id": "chengkan",
    "rank": 75,
    "eraYear": 1542,
    "name": "徽州呈坎罗东舒祠（宝纶阁）",
    "shortName": "呈坎宝纶阁",
    "province": "安徽",
    "city": "黄山市",
    "county": "徽州区",
    "coords": [
      118.286524,
      29.918916
    ],
    "eraCategory": "明清",
    "dynasty": "明嘉靖至万历 · “江南第一祠”十一开间彩绘巨制",
    "tier": "T0",
    "categories": [
      "木构",
      "古城衙署"
    ],
    "highlights": "小红书古建圈封神的“江南民间太和殿”！藏于八卦古村呈坎深处，压轴寝殿“宝纶阁”三座楼阁连成罕见的十一开间（比故宫太和殿开间数相当！），四百年前的明代包袱锦彩画艳丽如新！",
    "mustSeeDetails": [
      "横向展开十一开间的明万历重楼“宝纶阁”震撼尺度与石雕须弥座栏杆",
      "梁枋上历经四百年色彩依然斑斓夺目的明代江南包袱锦花鸟彩绘",
      "享堂四根周长近三米的整棵金丝楠木巨柱"
    ],
    "tips": "距离黄山北高铁站仅 20 分钟车程，古建含金量在皖南古村中断层第一！",
    "wikiQueries": [
      "罗东舒祠",
      "呈坎村",
      "呈坎"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "dashuijing-lichuan",
    "rank": 76,
    "eraYear": 1840,
    "name": "恩施利川大水井古建筑群 & 鄂西土家吊脚楼寨",
    "shortName": "利川大水井",
    "province": "湖北",
    "city": "恩施州",
    "county": "利川市",
    "coords": [
      109.03889,
      30.575887
    ],
    "eraCategory": "明清",
    "dynasty": "明末至清道光 · 鄂西土家族穿斗木构与吊脚楼庄园巅峰",
    "tier": "T1",
    "categories": [
      "木构",
      "古城衙署"
    ],
    "highlights": "藏在武陵山深处的土家民间木构豪宅博物馆！由李氏宗祠、李氏庄园与高仰城墙组成，24 个天井、174 间全木穿斗厅堂与三层悬挑吊脚楼连成迷宫，将巴蜀吊脚楼、徽派朝天封火墙与彩色瓷片镶嵌装饰融为一体。",
    "mustSeeDetails": [
      "李氏庄园 24 天井百余柱连绵穿斗大木构与层叠木雕吊脚花楼",
      "李氏宗祠高耸气派的曲面封火墙与嵌瓷“大水井”门额",
      "恩施周边亦可串联咸丰彭家寨悬崖吊脚楼群与世界遗产唐崖土司城石牌坊"
    ],
    "tips": "沪渝蓉高铁利川站下车自驾约 1 小时可达，鄂西山地民间木构最高代表。",
    "wikiQueries": [
      "大水井古建筑群"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "yueyanglou",
    "rank": 77,
    "eraYear": 1880,
    "name": "湖南岳阳楼",
    "shortName": "岳阳楼",
    "province": "湖南",
    "city": "岳阳市",
    "county": "岳阳楼区",
    "coords": [
      113.094315,
      29.382208
    ],
    "eraCategory": "明清",
    "dynasty": "清光绪六年原构 · 江南四大名楼唯一纯木古构孤本",
    "tier": "T1",
    "categories": [
      "木构"
    ],
    "highlights": "江南三大名楼中唯一保持清代纯木原构（未改钢筋水泥）的真古建！四柱通天、三层四柱飞檐，顶覆全国极罕见的将军头盔状“如意盔顶”黄琉璃瓦。",
    "mustSeeDetails": [
      "中国古建筑中独树一帜的曲线优美“盔顶”琉璃屋盖",
      "楼内四根楠木通天金柱纯榫卯结构",
      "雕屏《岳阳楼记》与凭栏远眺八百里洞庭烟波"
    ],
    "tips": "高铁岳阳东站打车 25 分钟可达，傍晚看洞庭湖落日与古楼飞檐同框极美。",
    "wikiQueries": [
      "岳阳楼",
      "Yueyang Tower"
    ],
    "modelSpec": {
      "archetype": "cross-pavilion",
      "bays": 3,
      "floors": 3,
      "roofStyle": "helmet",
      "tileColor": "#d99b26",
      "woodColor": "#862e23",
      "caption3D": "洞庭城台三层纯木名楼 · 江南孤例曲线柔和的黄琉璃将军盔顶"
    }
  },
  {
    "id": "chongmingsi",
    "rank": 78,
    "eraYear": 991,
    "name": "高平崇明寺（北宋断梁殿）",
    "shortName": "高平崇明寺",
    "province": "山西",
    "city": "晋城市",
    "county": "高平市",
    "shanxiRegion": "晋东南",
    "coords": [
      113.015,
      35.714324
    ],
    "eraCategory": "宋辽金",
    "dynasty": "北宋淳化二年（991年）· 罕见“断梁造”早期宋构",
    "tier": "T1",
    "categories": [
      "木构"
    ],
    "highlights": "北宋初年遗构中佛殿以奇特的“断梁结构”闻名古建圈——殿内正面平梁由两段短材在斗拱上拼接承重却稳立千年，斗拱体量硕大犹存五代豪风。",
    "mustSeeDetails": [
      "中佛殿七铺作双抄双下昂巨型宋初斗拱",
      "两段短木拼接承托屋顶的北宋“断梁”力学奇观",
      "乡野山岗之上静谧质朴的千年小院"
    ],
    "tips": "位于高平东南圣佛山麓，距铁佛寺仅约 15 分钟车程。",
    "wikiQueries": [
      "崇明寺",
      "高平崇明寺",
      "泽州县"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "shuilu-an",
    "rank": 79,
    "eraYear": 1563,
    "name": "西安蓝田水陆庵",
    "shortName": "蓝田水陆庵",
    "province": "陕西",
    "city": "西安市",
    "county": "蓝田县",
    "coords": [
      109.416824,
      34.13201
    ],
    "eraCategory": "明清",
    "dynasty": "明嘉靖年间 · 3700尊满堂壁塑“关中第二敦煌”",
    "tier": "T1",
    "categories": [
      "彩塑",
      "木构"
    ],
    "highlights": "与山西隰县小西天遥相呼应的关中悬塑/壁塑神话！诸圣水陆殿内 13 面墙壁密密麻麻塑出 3700 多尊彩塑佛神、山水楼台与连环故事，密度震撼惊人。",
    "mustSeeDetails": [
      "殿内中隔墙正反两面排山倒海的明代彩色壁塑群",
      "罕见的蓄须释迦佛与儒释道三教圣像同壁",
      "秦岭终南山麓清幽古刹环境"
    ],
    "tips": "距西安市区约 1 小时车程，免费领票入内，与小西天对比观赏妙趣无穷。",
    "wikiQueries": [
      "水陆庵"
    ],
    "modelSpec": {
      "archetype": "interior-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6b4836",
      "interiorType": "xuansu-gold",
      "caption3D": "终南山麓诸圣水陆殿 · 揭顶可见殿内隔墙满布三千七百尊彩色壁塑结构"
    }
  },
  {
    "id": "xiaoyanta",
    "rank": 80,
    "eraYear": 707,
    "name": "西安荐福寺小雁塔",
    "shortName": "西安小雁塔",
    "province": "陕西",
    "city": "西安市",
    "county": "碑林区",
    "coords": [
      108.941999,
      34.2392
    ],
    "eraCategory": "唐五代",
    "dynasty": "唐景龙元年（707年）· 义净译经处盛唐密檐秀塔",
    "tier": "T1",
    "categories": [
      "砖石琉璃塔"
    ],
    "highlights": "与雄浑刚健的大雁塔形成绝妙对比：小雁塔为唐代方形十五层（现存十三层）密檐式砖塔，梭形曲线清秀柔美，明清屡次八级强震中“三裂三合”不倒，堪称古代球形地基抗震神迹。",
    "mustSeeDetails": [
      "唐代密檐式砖塔流畅优雅的收分外轮廓与唐代门楣蔓草石刻",
      "历经明成化大地震震裂尺余又在后续地震中自行弥合的古塔抗震构造",
      "同院西安博物院馆藏长安唐代文物"
    ],
    "tips": "免费预约（含西安博物院），周二闭馆，院内古槐掩映比大雁塔清静许多。",
    "wikiQueries": [
      "小雁塔",
      "Small Wild Goose Pagoda"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "fencheng",
    "rank": 81,
    "eraYear": 1184,
    "name": "襄汾汾城古建筑群",
    "shortName": "汾城古建群",
    "province": "山西",
    "city": "临汾市",
    "county": "襄汾县",
    "shanxiRegion": "晋南",
    "coords": [
      111.278342,
      35.819314
    ],
    "eraCategory": "明清",
    "dynasty": "金元明清 · 零商业化古县城活标本",
    "tier": "T1",
    "categories": [
      "古城衙署",
      "木构"
    ],
    "highlights": "一条几百米长的传统县城老街，原汁原味串联起金代鼓楼、明代城隍庙、文庙、社稷庙等十几座国保建筑，毫无商业化喧嚣。",
    "mustSeeDetails": [
      "城隍庙献殿十字歇山顶与极致华丽的明清琉璃脊兽",
      "金大定年间始建的城中心十字券洞鼓楼",
      "文庙棂星门木雕与古朴街巷烟火气"
    ],
    "tips": "位于临汾与运城新绛交界处，两城自驾串游顺路必停。",
    "wikiQueries": [
      "汾城古建筑群"
    ],
    "modelSpec": {
      "archetype": "ancient-town",
      "bays": 5,
      "floors": 2,
      "roofStyle": "cross-xieshan",
      "tileColor": "#2c7258",
      "woodColor": "#6b4733",
      "caption3D": "古县城中轴鼓楼与城隍庙院落群 · 十字券洞高台鼓楼配连片殿宇"
    }
  },
  {
    "id": "puxian-dongyuemiao",
    "rank": 82,
    "eraYear": 1318,
    "name": "蒲县东岳庙",
    "shortName": "蒲县东岳庙",
    "province": "山西",
    "city": "临汾市",
    "county": "蒲县",
    "shanxiRegion": "晋南",
    "coords": [
      111.113034,
      36.391869
    ],
    "eraCategory": "元代",
    "dynasty": "元代木构大殿 · 明代地宫冥府彩塑",
    "tier": "T1",
    "categories": [
      "彩塑",
      "木构"
    ],
    "highlights": "位于柏山东麓古柏林中，行宫大殿为纯正元代木构，后院地下地宫保存一整套罕见的明代十八层地狱写实彩塑群。",
    "mustSeeDetails": [
      "元代东岳行宫大殿与精美琉璃脊饰",
      "地宫“地狱昌平”140 余尊明代判官与冥府彩塑",
      "临汾前往隰县小西天必经顺路宝藏"
    ],
    "tips": "就在临汾去小西天的半路上，游客稀少、古柏参天，预留 1 小时顺路探访体验极好。",
    "wikiQueries": [
      "蒲县东岳庙"
    ],
    "modelSpec": {
      "archetype": "interior-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#2f6e53",
      "woodColor": "#6d3e2d",
      "interiorType": "statues-ring",
      "caption3D": "五开间元代单檐歇山正殿 · 揭顶可见殿内神龛与冥府彩塑群落结构"
    }
  },
  {
    "id": "huanghelou-shengxiangta",
    "rank": 83,
    "eraYear": 1343,
    "name": "武汉黄鹤楼 & 元代胜像宝塔（附洪山宝塔）",
    "shortName": "黄鹤楼·胜像塔",
    "province": "湖北",
    "city": "武汉市",
    "county": "武昌区",
    "coords": [
      114.302374,
      30.544504
    ],
    "eraCategory": "元代",
    "dynasty": "元至正三年原物胜像白塔 · 江南三大名楼之首",
    "tier": "T1",
    "categories": [
      "砖石琉璃塔",
      "古城衙署"
    ],
    "highlights": "蛇山之巅不仅有五层七十二柱飞檐攒尖的荆楚文化图腾黄鹤楼（1985年仿清同治造型重建），就在黄鹤楼正前方广场，伫立着武汉现存最珍贵的元代至正三年（1343年）石雕覆钵真古塔“胜像宝塔”；武昌宝通寺内更有元代七层石塔洪山宝塔！",
    "mustSeeDetails": [
      "黄鹤楼西侧台阶下历经近七百年的元至正三年砂石雕凿藏式覆钵白塔“胜像宝塔”",
      "登黄鹤楼顶层俯瞰万里长江第一桥与三镇江天浩荡",
      "地铁两站外的宝通禅寺后山存元至元十七年八角七层仿木石塔“洪山宝塔”"
    ],
    "tips": "去黄鹤楼千万别只拍主楼，入口处的元代胜像宝塔与晴川阁旁的清代禹稷行宫才是真国保文物！",
    "wikiQueries": [
      "黄鹤楼",
      "胜像宝塔",
      "Yellow Crane Tower"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "jiexiu-houtumiao",
    "rank": 84,
    "eraYear": 1522,
    "name": "介休后土庙（中国琉璃艺术博物馆）",
    "shortName": "介休后土庙",
    "province": "山西",
    "city": "晋中市",
    "county": "介休市",
    "shanxiRegion": "晋中",
    "coords": [
      111.917316,
      37.02995
    ],
    "eraCategory": "明清",
    "dynasty": "明清顶级琉璃屋顶群 · 影壁戏台连片流光",
    "tier": "T1",
    "categories": [
      "砖石琉璃塔",
      "木构",
      "彩塑"
    ],
    "highlights": "介休被誉为“中国琉璃之乡”，后土庙则是琉璃艺术皇冠上的明珠——三清楼、后土殿、并列双戏台屋顶全部覆满黄、绿、孔雀蓝、紫琉璃瓦与凌空琉璃楼阁脊兽，阳光下辉煌夺目。",
    "mustSeeDetails": [
      "三清观与后土殿连片起伏的孔雀蓝与金黄琉璃重檐屋顶群",
      "罕见的双联并列琉璃乐楼（戏台）",
      "三清楼内明代道教悬塑与彩塑"
    ],
    "tips": "与介休祆神楼同在介休城内（车程 5 分钟），两处加起来半天即可刷完山西最炫琉璃！",
    "wikiQueries": [
      "介休后土庙",
      "介休市"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "pusading-tayuansi",
    "rank": 85,
    "eraYear": 1301,
    "name": "五台山塔院寺大白塔 & 菩萨顶",
    "shortName": "塔院寺·菩萨顶",
    "province": "山西",
    "city": "忻州市",
    "county": "五台县",
    "shanxiRegion": "晋北",
    "coords": [
      113.59597,
      39.008315
    ],
    "eraCategory": "元代",
    "dynasty": "元大德五年阿尼哥设计大白塔 · 皇家黄琉璃顶藏传首寺",
    "tier": "T1",
    "categories": [
      "砖石琉璃塔",
      "木构"
    ],
    "highlights": "五台山标志性天际线：元代尼泊尔巨匠阿尼哥设计的 75.3 米巨型覆钵式大白塔耸入云霄；北侧山巅菩萨顶铺满皇家金黄与孔雀蓝琉璃瓦，康熙乾隆屡次驻跸。",
    "mustSeeDetails": [
      "高 75.3 米的元代塔院寺大白塔与转经长廊",
      "登 108 级石阶仰望菩萨顶皇家黄琉璃牌坊与金瓦殿群",
      "塔院寺明代藏经阁木制转轮藏"
    ],
    "tips": "清晨红墙晨雾与大白塔风铃声是五台山最具代表性的画面。",
    "wikiQueries": [
      "塔院寺",
      "菩萨顶",
      "Tayuan Temple"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "xianshenlou",
    "rank": 86,
    "eraYear": 1685,
    "name": "介休祆神楼",
    "shortName": "介休祆神楼",
    "province": "山西",
    "city": "晋中市",
    "county": "介休市",
    "shanxiRegion": "晋中",
    "coords": [
      111.93066,
      37.034407
    ],
    "eraCategory": "明清",
    "dynasty": "清康熙重修 · 中国唯一拜火教遗存奇楼",
    "tier": "T1",
    "categories": [
      "木构",
      "砖石琉璃塔"
    ],
    "highlights": "世界罕见的波斯琐罗亚斯德教（祆教/拜火教）背景木构楼阁，将山门、乐楼、过街楼合三为一，屋顶满覆介休独步天下的孔雀蓝与黄绿琉璃。",
    "mustSeeDetails": [
      "集山门、戏台、过街重楼于一体的“凸”字平面十字歇山奇构",
      "柱头神兽（胡人驯狮、神牛）木雕异域奇趣",
      "可顺路同看介休后土庙震撼连片的明清琉璃殿顶群"
    ],
    "tips": "就在介休顺城关大街路边，距平遥约 40 分钟车程。",
    "wikiQueries": [
      "介休祆神楼",
      "祆神楼"
    ],
    "modelSpec": {
      "archetype": "cross-pavilion",
      "bays": 3,
      "floors": 3,
      "roofStyle": "cross-xieshan",
      "tileColor": "#1f746a",
      "woodColor": "#714331",
      "caption3D": "三重檐十字歇山琉璃奇楼 · 介休孔雀蓝绿琉璃瓦顶与多重抱厦飞檐"
    }
  },
  {
    "id": "kaifeng-tieta",
    "rank": 87,
    "eraYear": 1049,
    "name": "开封佑国寺铁塔（北宋第一琉璃砖塔）",
    "shortName": "开封铁塔",
    "province": "河南",
    "city": "开封市",
    "county": "顺河区",
    "coords": [
      114.370825,
      34.815896
    ],
    "eraCategory": "宋辽金",
    "dynasty": "北宋皇祐元年（1049年）· 汴京东京梦华唯一地上见证",
    "tier": "T0",
    "categories": [
      "砖石琉璃塔"
    ],
    "highlights": "因通体镶嵌褐色琉璃砖远望似铁铸而得名“铁塔”！八角十三层高 55.88 米，以 28 种北宋榫卯形状琉璃构件严丝合缝咬合砌成，历经 38 次地震与 9 次黄河灭顶水患屹立近千年。",
    "mustSeeDetails": [
      "满塔褐色琉璃砖上精模压印的飞天、麒麟、菩萨、伎乐等五十余种北宋纹饰",
      "八角十三层仿北宋木构斗拱柱枋的挺拔俊秀比例",
      "塔前明代接引铜佛"
    ],
    "tips": "北宋汴梁城如今多叠压于地下数米，唯有此塔仍站在《清明上河图》同一片天空下。",
    "wikiQueries": [
      "开封铁塔",
      "佑国寺塔",
      "Iron Pagoda"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "huozhoushu",
    "rank": 88,
    "eraYear": 1304,
    "name": "霍州州署大堂",
    "shortName": "霍州署",
    "province": "山西",
    "city": "临汾市",
    "county": "霍州市",
    "shanxiRegion": "晋南",
    "coords": [
      111.728912,
      36.571479
    ],
    "eraCategory": "元代",
    "dynasty": "元代 · 唯一完整古代州级衙署",
    "tier": "T1",
    "categories": [
      "古城衙署",
      "木构"
    ],
    "highlights": "中国现存唯一较完整的古代州级官署衙门，元代大堂采用豪迈的“减柱造”与粗壮天然弯梁，被梁思成盛赞为滑稽而极合理的奇构。",
    "mustSeeDetails": [
      "元代大堂内部大胆省去内柱的减柱造大跨梁架",
      "宋代始建的仪门与戒石亭",
      "完整重现古代知州升堂断案的衙署中轴格局"
    ],
    "tips": "位于临汾最北端，适合从太原/平遥南下临汾时顺路游览。",
    "wikiQueries": [
      "霍州州署"
    ],
    "modelSpec": {
      "archetype": "ancient-town",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#4c535b",
      "woodColor": "#5c4130",
      "caption3D": "元代州级官署中轴院落 · 仪门、戒石亭与五开间悬山/歇山元代大堂"
    }
  },
  {
    "id": "wangjiadayuan",
    "rank": 89,
    "eraYear": 1762,
    "name": "灵石王家大院",
    "shortName": "王家大院",
    "province": "山西",
    "city": "晋中市",
    "county": "灵石县",
    "shanxiRegion": "晋中",
    "coords": [
      111.874,
      36.896265
    ],
    "eraCategory": "明清",
    "dynasty": "清代晋商城堡民居 · 民间故宫",
    "tier": "T1",
    "categories": [
      "古城衙署"
    ],
    "highlights": "总面积达 25 万平方米（比北京故宫建筑面积还大），依山势层层叠建出巨大的“王”字形红门堡，砖雕、木雕、石雕“三雕”无处不在。",
    "mustSeeDetails": [
      "依山势排布成“王”字街巷的红门堡与登城墙俯瞰全景",
      "高家崖凝瑞居与视履堡精巧绝伦的清代砖石木三雕",
      "融北方院落威严与南方园林灵秀于一体的山庄式古堡"
    ],
    "tips": "位于晋中南端紧邻临汾霍州，平遥自驾南下临汾/小西天高速口旁极顺路。",
    "wikiQueries": [
      "王家大院",
      "Wang Family Compound"
    ],
    "modelSpec": {
      "archetype": "ancient-town",
      "bays": 7,
      "floors": 2,
      "roofStyle": "xieshan",
      "tileColor": "#4c5259",
      "woodColor": "#56453b",
      "caption3D": "依山叠建堡垒式晋商大院群 · 城垣高墙与层层递进的四合院落"
    }
  },
  {
    "id": "zhangye-dafosi",
    "rank": 90,
    "eraYear": 1098,
    "name": "张掖大佛寺（西夏皇家木构卧佛殿）",
    "shortName": "张掖大佛寺",
    "province": "甘肃",
    "city": "张掖市",
    "county": "甘州区",
    "coords": [
      100.456412,
      38.93063
    ],
    "eraCategory": "宋辽金",
    "dynasty": "西夏永安元年（1098年）· 现存唯一西夏皇家巨型木构佛殿",
    "tier": "T0",
    "categories": [
      "木构",
      "彩塑"
    ],
    "highlights": "神秘西夏王朝留存于世的最大木结构建筑孤本！九开间重檐歇山大佛殿历经九百余年丝路风沙，殿内横卧一尊长达 34.5 米的西夏木胎泥塑释迦牟尼涅槃巨佛（全国最大室内泥塑卧佛）。",
    "mustSeeDetails": [
      "海内罕见的西夏永安元年九开间重檐歇山木构巨殿",
      "长 34.5 米、肩宽 7.5 米的西夏室内金装泥塑大卧佛与十大弟子群塑",
      "殿后明代藏经阁珍藏金银书《大般若经》与土塔"
    ],
    "tips": "就在张掖老城区中心步行街旁，河西走廊古建第一必看站。",
    "wikiQueries": [
      "张掖大佛寺",
      "Dafo Temple (Zhangye)"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "xinjiang-yuan",
    "rank": 91,
    "eraYear": 596,
    "name": "新绛绛守居园池 & 绛州署三楼",
    "shortName": "绛守居园池·州署",
    "province": "山西",
    "city": "运城市",
    "county": "新绛县",
    "shanxiRegion": "晋南",
    "coords": [
      111.22079,
      35.614237
    ],
    "eraCategory": "元代",
    "dynasty": "全国唯一隋代官署园林 · 元代七开间州堂",
    "tier": "T1",
    "categories": [
      "古城衙署",
      "木构"
    ],
    "highlights": "千年老绛州城核心区：既有全国现存最早的隋代古典官署园林绛守居园池，紧邻元代七开间绛州大堂，高处还能拍到古塔与哥特教堂同框。",
    "mustSeeDetails": [
      "隋开皇十六年始建的北方古典园林绛守居园池",
      "绛州署宏阔的元代七开间大堂木构",
      "钟楼、鼓楼、乐楼（绛州三楼）与龙兴寺古塔老城天际线"
    ],
    "tips": "几处古迹都在新绛老城步行圈内，半天可轻松漫步串联。",
    "wikiQueries": [
      "绛守居园池",
      "绛州大堂"
    ],
    "modelSpec": {
      "archetype": "ancient-town",
      "bays": 7,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#4e555d",
      "woodColor": "#664835",
      "caption3D": "隋园元堂老城格局 · 七开间元代绛州大堂配古典园林亭榭"
    }
  },
  {
    "id": "zhihuasi",
    "rank": 92,
    "eraYear": 1444,
    "name": "北京智化寺（黑琉璃楠木古刹 & 京音乐）",
    "shortName": "北京智化寺",
    "province": "北京",
    "city": "北京市",
    "county": "东城区",
    "coords": [
      116.432112,
      39.917548
    ],
    "eraCategory": "明清",
    "dynasty": "明正统九年（1444年）· 二环内最完整的明代木构群",
    "tier": "T1",
    "categories": [
      "木构",
      "彩塑"
    ],
    "highlights": "藏在北京东二环胡同深处的明代遗珍，覆罕见黑色琉璃瓦顶，藏殿保有精美明代八角转轮藏，上下午还能现场聆听传承近六百年的“中国古代音乐活化石”智化寺京音乐。",
    "mustSeeDetails": [
      "如来殿万佛阁与藏殿精巧的明代楠木八角转轮藏（藻井原物现藏美国费城与纳尔逊博物馆）",
      "每天上午10点与下午3点在明代大殿前现场演奏的明代宫廷“京音乐”",
      "明初旋子彩画真迹与黑琉璃歇山顶院落"
    ],
    "tips": "门票仅 20 元（周三免费预约），建议卡准 10:00 或 15:00 听一场明代古乐演出。",
    "wikiQueries": [
      "智化寺",
      "Zhihua Temple"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "houtuci",
    "rank": 93,
    "eraYear": 1870,
    "name": "万荣后土祠（秋风楼）",
    "shortName": "后土祠·秋风楼",
    "province": "山西",
    "city": "运城市",
    "county": "万荣县",
    "shanxiRegion": "晋南",
    "coords": [
      110.484356,
      35.343233
    ],
    "eraCategory": "明清",
    "dynasty": "黄河岸边皇天后土祖庙 · 奇巧秋风楼",
    "tier": "T1",
    "categories": [
      "木构"
    ],
    "highlights": "历代帝王祭祀大地之母后土的源头（北京地坛之祖），汉武帝在此赋《秋风辞》。秋风楼高耸黄河东岸，下跨官道，斗拱密致挺拔。",
    "mustSeeDetails": [
      "三层十字歇山顶秋风楼及楼内元刻汉武帝《秋风辞》碑",
      "正殿与献殿精雕细琢的清代木雕雀替",
      "站在庙外凭栏远眺黄河与汾河交汇处滩涂"
    ],
    "tips": "距万荣飞云楼约 35 分钟车程，适合安排在同一半天。",
    "wikiQueries": [
      "万荣后土祠",
      "秋风楼"
    ],
    "modelSpec": {
      "archetype": "cross-pavilion",
      "bays": 3,
      "floors": 3,
      "roofStyle": "cross-xieshan",
      "tileColor": "#46515a",
      "woodColor": "#6e4933",
      "caption3D": "高台跨道三层十字歇山木楼（秋风楼）· 临河耸立、飞檐凌空"
    }
  },
  {
    "id": "chenjiaci",
    "rank": 94,
    "eraYear": 1894,
    "name": "广州陈家祠（岭南建筑装饰七绝巅峰）",
    "shortName": "广州陈家祠",
    "province": "广东",
    "city": "广州市",
    "county": "荔湾区",
    "coords": [
      113.245825,
      23.12708
    ],
    "eraCategory": "明清",
    "dynasty": "清光绪二十年（1894年）· 屋脊上的百米戏剧灰塑神话",
    "tier": "T0",
    "categories": [
      "木构",
      "彩塑",
      "古城衙署"
    ],
    "highlights": "广东七十二县陈姓合族祠，将岭南建筑“三雕二塑一铸一画”（木雕、砖雕、石雕、陶塑、灰塑、铜铁铸、彩绘）炫技到人类手工极限——仅九座厅堂屋顶就耸立着高逾两米的连绵彩色石湾陶塑鳌鱼戏台脊！",
    "mustSeeDetails": [
      "九条总长逾百米的石湾琉璃瓦脊与灰塑（数百个人物亭台神兽在屋顶演大戏！）",
      "广东现存最巨幅精细的双面镂空木雕屏门与梁架驼峰木雕",
      "东西厢房砖雕《梁山聚义》《刘庆伏狼驹》发丝级刀工"
    ],
    "tips": "广州地铁 1/8 号线陈家祠站出站即达，务必带长焦镜头或望远镜拍屋脊陶塑小人！",
    "wikiQueries": [
      "陈家祠",
      "Chen Clan Ancestral Hall"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "guanquelou-tieniu",
    "rank": 95,
    "eraYear": 724,
    "name": "永济鹳雀楼 & 蒲津渡唐代黄河大铁牛",
    "shortName": "鹳雀楼·大铁牛",
    "province": "山西",
    "city": "运城市",
    "county": "永济市",
    "shanxiRegion": "晋南",
    "coords": [
      110.27045,
      34.837379
    ],
    "eraCategory": "唐五代",
    "dynasty": "盛唐开元万斤铁牛奇观 · 黄河四大名楼",
    "tier": "T1",
    "categories": [
      "古城衙署",
      "木构"
    ],
    "highlights": "鹳雀楼为唐风复建名楼（登高望黄河落日极壮阔）；几步之遥的蒲津渡遗址出土四尊唐开元十二年铸造、各重逾五万斤的黄河大铁牛，尽显盛唐国力。",
    "mustSeeDetails": [
      "蒲津渡遗址露天陈列的四尊盛唐开元巨型铁牛与胡汉牵牛铁人",
      "登鹳雀楼顶层俯瞰黄河大拐弯苍茫气象",
      "顺路 15 分钟可同游《西厢记》发生地普救寺莺莺塔"
    ],
    "tips": "黄河岸边冬季西北风强劲，务必戴好帽子围巾防风。",
    "wikiQueries": [
      "鹳雀楼",
      "蒲津渡遗址",
      "Stork Tower"
    ],
    "modelSpec": {
      "archetype": "double-palace",
      "bays": 5,
      "floors": 3,
      "roofStyle": "xieshan",
      "tileColor": "#445058",
      "woodColor": "#813125",
      "caption3D": "高台三层四檐唐风重楼（鹳雀楼）· 巍然屹立黄河东岸"
    }
  },
  {
    "id": "xuanzhongsi",
    "rank": 96,
    "eraYear": 472,
    "name": "交城玄中寺",
    "shortName": "交城玄中寺",
    "province": "山西",
    "city": "吕梁市",
    "county": "交城县",
    "shanxiRegion": "晋中",
    "coords": [
      112.085196,
      37.56501
    ],
    "eraCategory": "明清",
    "dynasty": "北魏始建 · 中日净土宗祖庭山寺",
    "tier": "T1",
    "categories": [
      "木构",
      "彩塑"
    ],
    "highlights": "石壁山环抱如屏，佛教净土宗发源祖庭，自山脚天王殿至山腰七佛殿依山层叠，藏有大量北魏至隋唐珍贵造像碑与明代千佛阁。",
    "mustSeeDetails": [
      "明代天王殿与山腰重楼千佛阁",
      "历代北魏至唐代石刻造像碑廊",
      "石壁山层峦叠翠抱寺格局"
    ],
    "tips": "距太原晋祠约 50 分钟车程。",
    "wikiQueries": [
      "玄中寺",
      "Xuanzhong Temple"
    ],
    "modelSpec": {
      "archetype": "cliff-pavilion",
      "bays": 5,
      "floors": 2,
      "roofStyle": "xieshan",
      "tileColor": "#455159",
      "woodColor": "#7b3428",
      "caption3D": "石壁山屏依山叠阁古刹 · 顺应山岩台地层层抬升的殿阁院落"
    }
  },
  {
    "id": "xian-chengqiang",
    "rank": 97,
    "eraYear": 1370,
    "name": "西安明城墙 & 钟鼓楼",
    "shortName": "西安城墙·钟鼓楼",
    "province": "陕西",
    "city": "西安市",
    "county": "莲湖区",
    "coords": [
      108.946955,
      34.25181
    ],
    "eraCategory": "明清",
    "dynasty": "明洪武始筑 · 世界保存最完整古代都城防御体系与重檐钟楼",
    "tier": "T1",
    "categories": [
      "古城衙署",
      "木构"
    ],
    "highlights": "在隋唐皇城基址上扩筑的 13.74 公里完整合围城垣（城墙、护城河、吊桥、闸楼、箭楼、正楼一应俱全）；城心明万历迁建的三重檐四角攒尖顶西安钟楼更是中国现存体量最大、形制最美的钟楼。",
    "mustSeeDetails": [
      "明洪武十七年西安钟楼三重檐绿琉璃剪边攒尖顶与鎏金宝顶",
      "永宁门（南门）三重城垣瓮城防御体系与骑行城墙一周",
      "西安鼓楼重檐歇山顶与巨匾“文武盛地”"
    ],
    "tips": "傍晚日落前登南门或中山门骑行城墙，可看夕阳与钟楼华灯同亮。",
    "wikiQueries": [
      "西安钟楼",
      "西安城墙",
      "Bell Tower of Xi'an"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "wuzusi-huangmei",
    "rank": 98,
    "eraYear": 1313,
    "name": "黄冈黄梅五祖寺 & 四祖寺唐塔",
    "shortName": "黄梅五祖寺",
    "province": "湖北",
    "city": "黄冈市",
    "county": "黄梅县",
    "coords": [
      115.941567,
      30.184838
    ],
    "eraCategory": "元代",
    "dynasty": "唐宋禅宗天下祖庭 · 元泰定青石飞虹桥与唐代毗卢塔",
    "tier": "T1",
    "categories": [
      "木构",
      "砖石琉璃塔"
    ],
    "highlights": "中国禅宗发源核心圣地（五祖弘忍传衣钵予六祖慧能、诞生“菩提本无树”偈语处）！东山五祖寺保存元代青石拱桥“飞虹桥”与清代重檐真身殿山地建筑群；西山四祖寺更留存着湖北极罕见的唐代方形单层仿木砖塔“毗卢塔”！",
    "mustSeeDetails": [
      "五祖寺山谷间跨涧而建的元代单孔青石拱桥飞虹桥与六祖慧能当年舂米房遗址",
      "依东山陡坡层叠抬升的真身殿、麻城殿南方山地禅林格局",
      "距此半小时车程的四祖寺内唐代仿木斗拱方形砖塔毗卢塔"
    ],
    "tips": "位于鄂皖赣三省交界黄梅东山，古松云雾缭绕，禅宗文化朝圣必到。",
    "wikiQueries": [
      "五祖寺",
      "四祖寺"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "yanfusi",
    "rank": 99,
    "eraYear": 1317,
    "name": "金华武义延福寺（江南最早元构）",
    "shortName": "武义延福寺",
    "province": "浙江",
    "city": "金华市",
    "county": "武义县",
    "coords": [
      119.606595,
      28.70892
    ],
    "eraCategory": "元代",
    "dynasty": "元延祐四年（1317年）· 梁思成林徽因深入浙中亲测元构",
    "tier": "T1",
    "categories": [
      "木构"
    ],
    "highlights": "1934 年梁思成、林徽因夫妇专程赴浙江测绘并撰文盛赞的江南第一元构（比上海真如寺还早 3 年）！大殿藏于山谷竹海，保留了极其罕见的单昂重拱溜金斗拱早期雏形。",
    "mustSeeDetails": [
      "元延祐四年重修单檐歇山大殿轻盈柔美的江南屋面举折",
      "柱头铺作至殿内草栿清晰的元代大木作榫卯标本",
      "山谷茶园环绕的极简宋元禅意庭院"
    ],
    "tips": "距金华/武义高铁站约 45 分钟车程，清净绝美的江南古建秘境。",
    "wikiQueries": [
      "延福寺 (武义)",
      "延福寺",
      "武义县"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "anpingqiao-luoyangqiao",
    "rank": 100,
    "eraYear": 1053,
    "name": "泉州洛阳桥 & 晋江安平桥",
    "shortName": "洛阳桥·安平桥",
    "province": "福建",
    "city": "泉州市",
    "county": "洛江区",
    "coords": [
      118.681499,
      24.952661
    ],
    "eraCategory": "宋辽金",
    "dynasty": "北宋蔡襄主持首座跨海石桥 · 五里南宋天下第一长桥",
    "tier": "T1",
    "categories": [
      "砖石琉璃塔"
    ],
    "highlights": "宋元世界海洋商贸中心泉州的超级基建奇迹：北宋蔡襄首创“筏形基础”与“养蛎固基”（用牡蛎胶结水下桥墩生物黑科技！）建成跨海洛阳桥；南宋安平桥全长 2255 米，“天下无桥长此桥”！",
    "mustSeeDetails": [
      "洛阳桥船形分水尖石墩与桥面数吨重的北宋花岗岩巨型条石、月光菩萨塔",
      "退潮时清晰可见桥墩上千年牡蛎壳胶结固基的古代生物工程智慧",
      "晋江安平桥绵延五里的 361 座石墩与水心亭"
    ],
    "tips": "与泉州开元寺双塔、清净寺、天后宫同列世界文化遗产，退潮或日落时漫步古石桥极美。",
    "wikiQueries": [
      "洛阳桥",
      "安平桥",
      "Luoyang Bridge"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "jueshansi",
    "rank": 101,
    "eraYear": 1089,
    "name": "灵丘觉山寺辽代白塔",
    "shortName": "觉山寺塔",
    "province": "山西",
    "city": "大同市",
    "county": "灵丘县",
    "shanxiRegion": "晋北",
    "coords": [
      114.31168,
      39.370708
    ],
    "eraCategory": "宋辽金",
    "dynasty": "辽大安五年（1089年）· 深谷十三层密檐白塔",
    "tier": "T1",
    "categories": [
      "砖石琉璃塔",
      "壁画"
    ],
    "highlights": "《黑神话：悟空》实景取景地之一。群山环抱如莲花心，辽代八角十三层密檐白塔与山巅小塔、崖口古井构成“塔井寺三奇”秘境。",
    "mustSeeDetails": [
      "八角十三层辽代密檐砖塔基座精美的伎乐砖雕与一层辽代壁画",
      "群山绝壁环抱中白塔孤耸入云的极佳摄影机位",
      "大雄宝殿清代壁画与悬钟山古松"
    ],
    "tips": "位于大同灵丘东南深山峡谷，自驾盘山风景极美且清幽少人。",
    "wikiQueries": [
      "觉山寺塔",
      "觉山寺",
      "灵丘县"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "chengde",
    "rank": 102,
    "eraYear": 1755,
    "name": "承德避暑山庄 & 外八庙（普宁寺 / 普陀宗乘之庙）",
    "shortName": "承德外八庙",
    "province": "河北",
    "city": "承德市",
    "county": "双桥区",
    "coords": [
      117.952269,
      41.016364
    ],
    "eraCategory": "明清",
    "dynasty": "清康熙乾隆敕建 · 塞外汉藏融合皇家寺庙群",
    "tier": "T1",
    "categories": [
      "石窟崖阁",
      "木构"
    ],
    "highlights": "清代帝王在塞外营建的宏伟汉藏建筑交响：普陀宗乘之庙仿布达拉宫依山筑起“小布达拉宫”鎏金铜顶，普宁寺大乘之阁内供奉世界最高（27.21 米）的金漆木雕千手千眼观音巨像。",
    "mustSeeDetails": [
      "普陀宗乘之庙依山耸立的大红台与万法归一殿鎏金鱼鳞铜瓦顶",
      "普宁寺重檐高阁与 27.21 米清代木雕千手观音",
      "须弥福寿之庙鎏金八条金龙屋脊"
    ],
    "tips": "北京朝阳站坐京哈高铁 1 小时直达承德南站。",
    "wikiQueries": [
      "承德避暑山庄",
      "普陀宗乘之庙",
      "普宁寺 (承德)"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "xixi-erxianmiao",
    "rank": 103,
    "eraYear": 1142,
    "name": "陵川西溪二仙庙",
    "shortName": "西溪二仙庙",
    "province": "山西",
    "city": "晋城市",
    "county": "陵川县",
    "shanxiRegion": "晋东南",
    "coords": [
      113.402476,
      35.869981
    ],
    "eraCategory": "宋辽金",
    "dynasty": "金皇统二年（1142年）· 双重飞阁梳妆楼",
    "tier": "T1",
    "categories": [
      "木构"
    ],
    "highlights": "晋东南二仙信仰祖庭之一，《黑神话：悟空》取景地。后院金代正殿两侧对称耸立两座罕见的金代重檐二层“梳妆楼”木阁，古桧参天、仙气缥缈。",
    "mustSeeDetails": [
      "东西对称的两座金代二层木构梳妆楼飞檐斗拱",
      "金皇统二年正殿与殿前千年连理古柏",
      "院内宋金元历代石碑题刻"
    ],
    "tips": "位于陵川县城东北约 3 公里，避暑清幽胜地。",
    "wikiQueries": [
      "西溪二仙庙",
      "真泽二仙宫",
      "陵川县"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "hancheng-simaci",
    "rank": 104,
    "eraYear": 1125,
    "name": "韩城司马迁祠 & 韩城元代古建群",
    "shortName": "韩城司马迁祠",
    "province": "陕西",
    "city": "渭南市",
    "county": "韩城市",
    "coords": [
      110.414149,
      35.370821
    ],
    "eraCategory": "宋辽金",
    "dynasty": "北宋靖康至元代 · 陕西早期木构第一重镇（隔黄河望万荣）",
    "tier": "T1",
    "categories": [
      "木构",
      "古城衙署"
    ],
    "highlights": "与山西万荣仅一河之隔的韩城，保存了陕西全省最多的元代木构（占陕西元构一半以上）！司马迁祠高踞黄河西岸梁山峭壁之上，寝宫为北宋靖康年间木构，韩城古城与党家村更连片密布元明古庙民居。",
    "mustSeeDetails": [
      "高耸黄河峭壁的北宋靖康元年司马迁祠寝宫木构与千年汉代古柏道",
      "韩城古城内元代大禹庙、文庙、城隍庙连片元明建筑群",
      "顺路可访保留完整明清四合院防御寨堡的党家村"
    ],
    "tips": "从山西运城万荣过黄河大桥半小时即达韩城，晋陕黄河两岸古建一脉相承！",
    "wikiQueries": [
      "司马迁祠",
      "党家村",
      "韩城市"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "zhenru-si",
    "rank": 105,
    "eraYear": 1320,
    "name": "上海真如寺元代大殿",
    "shortName": "上海真如寺",
    "province": "上海",
    "city": "上海市",
    "county": "普陀区",
    "coords": [
      121.401319,
      31.249563
    ],
    "eraCategory": "元代",
    "dynasty": "元延祐七年（1320年）· 魔都上海唯一现存元代木构真迹",
    "tier": "T1",
    "categories": [
      "木构"
    ],
    "highlights": "繁华摩天大楼环绕的上海市区里，竟藏着一座 700 年前元代原装大木作真迹！大殿横梁至今留存“时大元岁次庚申延祐七年”双钩墨书题记，是江南极为珍贵的元代《营造法式》地方变体标本。",
    "mustSeeDetails": [
      "元延祐七年单檐歇山顶与大殿额底部元代双钩墨书纪年真迹",
      "江南元构特有的梭形柏木柱、巨型月梁与插昂斗拱",
      "白墙灰瓦银杏古院与上海城市天际线的时空交错"
    ],
    "tips": "上海地铁 11/14 号线真如站步行几分钟即达，门票仅 10 元。",
    "wikiQueries": [
      "真如寺大殿",
      "真如寺 (上海)",
      "Zhenru Temple"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "kaiping-diaolou",
    "rank": 106,
    "eraYear": 1920,
    "name": "江门开平碉楼与村落（自力村 / 瑞石楼）",
    "shortName": "开平碉楼",
    "province": "广东",
    "city": "江门市",
    "county": "开平市",
    "coords": [
      112.579468,
      22.373453
    ],
    "eraCategory": "明清",
    "dynasty": "清末民初侨乡奇观 · 稻田里的古希腊拜占庭中西合璧防御塔堡",
    "tier": "T1",
    "categories": [
      "古城衙署"
    ],
    "highlights": "广东唯一的世界文化遗产古建筑群：岭南水乡竹林稻田之间，突兀耸立起 1833 座融合古希腊柱廊、古罗马穹顶、哥特尖拱与中国传统枪眼燕子窝的华侨钢筋混凝土高塔碉楼（《让子弹飞》取景地）。",
    "mustSeeDetails": [
      "“开平第一楼”锦江里瑞石楼九层巴洛克与拜占庭穹顶雕花巅峰",
      "自力村荷塘稻田环绕的铭石楼等十五座高低错落碉楼群",
      "马降龙竹海掩映的骏庐与天禄楼"
    ],
    "tips": "春季油菜花或秋季金黄晚稻成熟时，自力村顶层俯拍群楼绝美。",
    "wikiQueries": [
      "开平碉楼与村落",
      "开平碉楼",
      "Kaiping Diaolou"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "nanshansi-wutai",
    "rank": 107,
    "eraYear": 1302,
    "name": "五台山南山寺 & 金阁寺",
    "shortName": "南山寺·金阁寺",
    "province": "山西",
    "city": "忻州市",
    "county": "五台县",
    "shanxiRegion": "晋北",
    "coords": [
      113.58027,
      38.98333
    ],
    "eraCategory": "明清",
    "dynasty": "千幅汉白玉石雕神品 · 17.7米千手观音巨阁",
    "tier": "T1",
    "categories": [
      "木构",
      "彩塑"
    ],
    "highlights": "《黑神话：悟空》重磅实景扫描地：南山寺佑国寺满院近 1500 幅汉白玉石雕栏板鬼斧神工；金阁寺则承袭唐代不空三藏规制，供奉山西最高的 17.7 米贴金千手观音巨像。",
    "mustSeeDetails": [
      "南山寺极乐世界至佑国寺三层院落连绵不绝的石雕护栏与牌坊",
      "金阁寺穿破两层楼阁的 17.7 米千手观音贴金巨塑",
      "远眺台怀镇群寺全景"
    ],
    "tips": "位于台怀镇南侧山腰，游客比核心区少很多，古建细节极丰富。",
    "wikiQueries": [
      "五台山南山寺",
      "金阁寺",
      "五台山"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "mingxiaoling",
    "rank": 108,
    "eraYear": 1381,
    "name": "南京明城墙中华门瓮城 & 明孝陵",
    "shortName": "南京中华门·孝陵",
    "province": "江苏",
    "city": "南京市",
    "county": "秦淮区",
    "coords": [
      118.78165,
      32.012124
    ],
    "eraCategory": "明清",
    "dynasty": "明洪武敕建 · 世界最大瓮城堡垒与明清帝陵规制之源",
    "tier": "T1",
    "categories": [
      "古城衙署"
    ],
    "highlights": "朱元璋集全国之力筑造的明代南京京师城垣长逾 35 公里（世界第一），其中中华门（聚宝门）拥有四道城门三重瓮城与 27 个藏兵洞；紫金山麓明孝陵神道石象路更开创了明清十三陵六百年皇家陵寝制度。",
    "mustSeeDetails": [
      "中华门四重券门贯通的三重瓮城与可藏兵三千的立体藏兵洞",
      "明孝陵曲折幽美的 600 米神道石兽群与明楼方城大金门",
      "顺路可看灵谷寺明初全砖无梁殿孤品"
    ],
    "tips": "深秋 11 月明孝陵石象路红黄银杏乌桕夹道是南京最美古迹画卷。",
    "wikiQueries": [
      "中华门 (南京)",
      "明孝陵",
      "Ming Xiaoling"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "jishan-jiwangmiao",
    "rank": 109,
    "eraYear": 1330,
    "name": "稷山稷王庙",
    "shortName": "稷山稷王庙",
    "province": "山西",
    "city": "运城市",
    "county": "稷山县",
    "shanxiRegion": "晋南",
    "coords": [
      110.978326,
      35.601023
    ],
    "eraCategory": "元代",
    "dynasty": "元代正殿重檐 · 登峰造极的清代农耕木石雕",
    "tier": "T1",
    "categories": [
      "木构"
    ],
    "highlights": "小红书上晋南出片率极高的雕工神庙！元代重檐庑殿正殿气宇轩昂，献殿与八卦藻井戏台的清代镂空高浮雕木刻（百鸟朝凤、农耕稼穑图）和蟠龙石柱精细到令人屏息。",
    "mustSeeDetails": [
      "献殿檐下多层镂空透雕的清代农耕百景木雕雀替与额枋",
      "重檐庑殿正殿与盘龙高浮雕石柱",
      "戏台精巧繁复的螺旋八卦木藻井"
    ],
    "tips": "就在稷山县城中心，距青龙寺与马村砖雕墓仅 10 分钟车程。",
    "wikiQueries": [
      "稷山稷王庙",
      "稷山县"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "langzhong-dujiangyan",
    "rank": 110,
    "eraYear": 1443,
    "name": "成都都江堰二王庙 & 新津观音寺（明代壁画彩塑）",
    "shortName": "新津观音寺·二王庙",
    "province": "四川",
    "city": "成都市",
    "county": "新津区",
    "coords": [
      103.610295,
      31.006443
    ],
    "eraCategory": "明清",
    "dynasty": "明成化四年宫廷水准壁画 · 飘海观音悬塑孤珍",
    "tier": "T1",
    "categories": [
      "壁画",
      "彩塑",
      "木构"
    ],
    "highlights": "成都近郊藏着一座足以媲美北京法海寺的明代壁画与悬塑神庙——新津观音寺！毗卢殿明成化四年十二圆觉菩萨壁画细腻华贵如宫廷院体画（连菩萨纱衣透肤都与法海寺如出一辙），观音殿更有四川罕见的满墙明代飘海观音悬塑！",
    "mustSeeDetails": [
      "毗卢殿东西两壁色彩瑰丽、沥粉贴金的明成化十二圆觉与二十四诸天壁画",
      "观音殿主尊背后整墙明代“飘海观音”与五十三参立体悬塑山海奇观",
      "距成都市区仅 45 分钟车程的冷门国保王者"
    ],
    "tips": "成都地铁 10 号线转打车 15 分钟即达，川内壁画彩塑第一宝藏！",
    "wikiQueries": [
      "新津观音寺",
      "二王庙",
      "都江堰"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "baimasi",
    "rank": 111,
    "eraYear": 1175,
    "name": "洛阳白马寺 & 金代齐云塔",
    "shortName": "洛阳白马寺",
    "province": "河南",
    "city": "洛阳市",
    "county": "瀍河区",
    "coords": [
      112.605623,
      34.72265
    ],
    "eraCategory": "宋辽金",
    "dynasty": "东汉永平十一年肇建 · 中国佛教释源祖庭",
    "tier": "T1",
    "categories": [
      "木构",
      "砖石琉璃塔",
      "彩塑"
    ],
    "highlights": "佛教传入中国后官办第一座寺院（中国古刹“祖庭”）：不仅有元代夹苎干漆十八罗汉珍宝，寺东更耸立着河南现存最早的金代大定十五年十三层方形密檐砖塔“齐云塔”。",
    "mustSeeDetails": [
      "大雄殿内全国仅存的一套元代“夹苎干漆”（麻布大漆脱胎轻如木）十八罗汉造像",
      "寺东清幽院落里的金代十三层抛物线密檐古塔齐云塔",
      "清凉台与元明清中轴五重大殿"
    ],
    "tips": "齐云塔在白马寺东侧树林深处，许多游客只逛主院错过了这座真金代古塔。",
    "wikiQueries": [
      "白马寺",
      "White Horse Temple"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "zhongyuemiao",
    "rank": 112,
    "eraYear": 118,
    "name": "登封中岳庙 & 东汉太室阙",
    "shortName": "中岳庙·汉三阙",
    "province": "河南",
    "city": "郑州市",
    "county": "登封市",
    "coords": [
      113.074135,
      34.459376
    ],
    "eraCategory": "明清",
    "dynasty": "东汉元初五年（118年）最古石阙 · 中原最大道教宫殿群",
    "tier": "T1",
    "categories": [
      "古城衙署",
      "木构"
    ],
    "highlights": "庙门前的东汉“太室阙”距今逾 1900 年，是中国现存最古老的地面庙阙建筑遗存！中岳庙中轴长达 1.3 公里，峻极殿重檐庑殿黄琉璃顶气势直追北京太和殿，院内还有四尊北宋镇库铁人。",
    "mustSeeDetails": [
      "东汉元初五年太室阙（仿汉代四阿顶木构屋檐与车马画像石刻）",
      "北宋英宗治平元年铸造、高达三米的四尊威猛宋代大铁人",
      "九开间重檐庑殿黄琉璃顶峻极殿与三百余株汉柏古林"
    ],
    "tips": "与嵩岳寺塔、少林寺初祖庵同在登封，一日即可纵览汉魏唐宋元明清两千年营造。",
    "wikiQueries": [
      "中岳庙",
      "太室阙",
      "Zhongyue Temple"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "wutasi-hohhot",
    "rank": 113,
    "eraYear": 1727,
    "name": "呼和浩特金刚座舍利宝塔（五塔寺） & 大召寺",
    "shortName": "呼和浩特五塔寺",
    "province": "内蒙古",
    "city": "呼和浩特市",
    "county": "玉泉区",
    "coords": [
      111.664226,
      40.799848
    ],
    "eraCategory": "明清",
    "dynasty": "清雍正五年（1727年）· 塞外汉蒙藏梵天文石刻金刚宝座塔",
    "tier": "T1",
    "categories": [
      "砖石琉璃塔",
      "木构"
    ],
    "highlights": "塞外青城双璧：五塔寺金刚宝座上耸立五座密檐方塔，满身雕凿 1563 尊佛像，塔后更镶嵌着全世界唯一的“蒙古文标注石刻天文星宿图”；不远处明代大召无量寺则以汉藏结合木构与纯银佛像著称。",
    "mustSeeDetails": [
      "满刻梵、藏、蒙三种文字与千五百尊佛像狮象菩提树的金刚宝座五塔",
      "塔北照壁上极其珍贵的清代蒙古文石刻天文星象图碑",
      "大召无量寺明万历纯银释迦佛与汉藏结合重檐经堂"
    ],
    "tips": "从北京清河站坐京包高铁 2 小时直达呼和浩特，可与大同晋北线轻松连游。",
    "wikiQueries": [
      "金刚座舍利宝塔",
      "大召",
      "Five Pagoda Temple (Hohhot)"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "wuyuan-tengwangge",
    "rank": 114,
    "eraYear": 1137,
    "name": "婺源清华彩虹宋桥 & 徽饶宗祠群",
    "shortName": "婺源彩虹桥",
    "province": "江西",
    "city": "上饶市",
    "county": "婺源县",
    "coords": [
      117.775008,
      29.41459
    ],
    "eraCategory": "宋辽金",
    "dynasty": "南宋绍兴七年始建 · 中国最美古廊桥与赣北徽派古村",
    "tier": "T1",
    "categories": [
      "木构",
      "古城衙署"
    ],
    "highlights": "始建于南宋绍兴七年的八百多年历史廊桥，四墩五孔石墩如船头破水，桥面长廊木构与水车碧潭相映成趣；周边思溪延村、俞氏宗祠更荟萃了赣东北顶级徽派木雕。",
    "mustSeeDetails": [
      "四座燕嘴分水石桥墩与桥上穿斗式木构长廊茶亭",
      "汪口俞氏宗祠被誉为“木雕艺术宝库”的清代百鸟朝凤透雕",
      "油菜花季或秋晒季节的古桥山水画卷"
    ],
    "tips": "合福高铁婺源站直达，距安徽黄山亦仅半小时高铁。",
    "wikiQueries": [
      "清华彩虹桥",
      "婺源县",
      "Wuyuan"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "qingtongxia-108ta",
    "rank": 115,
    "eraYear": 1200,
    "name": "宁夏青铜峡一百零八塔",
    "shortName": "青铜峡108塔",
    "province": "宁夏",
    "city": "吴忠市",
    "county": "青铜峡市",
    "coords": [
      105.982711,
      37.874606
    ],
    "eraCategory": "宋辽金",
    "dynasty": "西夏至元代 · 黄河峡谷山崖上的金刚界曼荼罗塔阵",
    "tier": "T1",
    "categories": [
      "砖石琉璃塔"
    ],
    "highlights": "中国现存唯一的大型喇嘛塔阵列建筑孤例！在黄河西岸陡峭山坡上按 1、3、3、5、5、7、9、11、13、15、17、19 奇数排成十二行等边三角形巨阵，共 108 座白塔面河而立。",
    "mustSeeDetails": [
      "依山势排成巨大等边三角形的 12 层 108 座西夏覆钵塔阵",
      "俯瞰黄河出青铜峡峡口奔流北上的苍茫山河",
      "出土西夏文帛画与彩绘泥塑佛塔文物"
    ],
    "tips": "距银川市区约 1 小时车程，上午顺光拍摄黄河与白色塔阵对比最强烈。",
    "wikiQueries": [
      "一百零八塔",
      "One Hundred and Eight Stupas"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "yuxian-yuhuangge",
    "rank": 116,
    "eraYear": 1377,
    "name": "蔚县玉皇阁 & 暖泉古镇古堡群",
    "shortName": "蔚县玉皇阁",
    "province": "河北",
    "city": "张家口市",
    "county": "蔚县",
    "coords": [
      114.569799,
      39.850006
    ],
    "eraCategory": "明清",
    "dynasty": "明洪武十年（1377年）· 燕云十六州城垣重檐高阁",
    "tier": "T1",
    "categories": [
      "古城衙署",
      "木构"
    ],
    "highlights": "古称“蔚州”，全县散落八百庄堡与上百座古戏楼。北城垣之上的明初玉皇阁三重檐歇山琉璃顶凌空俯瞰古城，与释迦寺元代木构、南安寺辽塔交相辉映。",
    "mustSeeDetails": [
      "高踞古城北垣之上的明洪武三重檐歇山顶玉皇阁与明代封神壁画",
      "城内辽代八角十三层南安寺塔与元代释迦寺大殿",
      "暖泉西古堡瓮城与冬季国家级非遗“打树花”"
    ],
    "tips": "位于山西大同与北京之间，自驾京西晋北环线绝佳中转古州。",
    "wikiQueries": [
      "蔚州玉皇阁",
      "南安寺塔",
      "蔚县"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "qiaojiadayuan",
    "rank": 117,
    "eraYear": 1756,
    "name": "祁县乔家大院",
    "shortName": "乔家大院",
    "province": "山西",
    "city": "晋中市",
    "county": "祁县",
    "shanxiRegion": "晋中",
    "coords": [
      112.436593,
      37.406869
    ],
    "eraCategory": "明清",
    "dynasty": "清乾隆始建 · 双“喜”字北方晋商深宅标本",
    "tier": "T1",
    "categories": [
      "古城衙署"
    ],
    "highlights": "“皇家有故宫，民宅看乔家”——六座大院俯瞰呈双“喜”字布局，高耸封闭的青砖堡墙内藏着极精巧的清代砖雕百寿影壁、木雕斗拱门楼与《大红灯笼高高挂》经典屋顶院落。",
    "mustSeeDetails": [
      "俯瞰双喜字格局的六大院与屋顶巡更通道",
      "百寿图砖雕照壁与犀牛望月镜等清代晋商瑰宝",
      "精湛的清代晋中门楼砖木石三雕"
    ],
    "tips": "位于太原前往平遥古城的必经国道旁，顺路停靠很方便。",
    "wikiQueries": [
      "乔家大院",
      "Qiao Family Compound"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "pujiusi",
    "rank": 118,
    "eraYear": 1564,
    "name": "永济普救寺（莺莺塔）",
    "shortName": "永济普救寺",
    "province": "山西",
    "city": "运城市",
    "county": "永济市",
    "shanxiRegion": "晋南",
    "coords": [
      110.333566,
      34.845226
    ],
    "eraCategory": "明清",
    "dynasty": "明代回音舍利砖塔 · 《西厢记》发生地",
    "tier": "T1",
    "categories": [
      "砖石琉璃塔",
      "木构"
    ],
    "highlights": "王实甫《西厢记》张生与崔莺莺故事发生地，高踞峨嵋塬头俯瞰黄河平原。核心古迹莺莺塔（舍利宝塔）位列中国四大回音建筑，在塔下以石相击可闻清脆蛙鸣声。",
    "mustSeeDetails": [
      "十三层方形密檐砖塔“莺莺塔”奇妙的声学蛙鸣回音效应",
      "依塬势层叠而上的唐宋格局寺院台地",
      "距蒲津渡唐代大铁牛与鹳雀楼仅 15 分钟车程"
    ],
    "tips": "适合与鹳雀楼、蒲津渡唐代黄河大铁牛安排在同一半天。",
    "wikiQueries": [
      "普救寺",
      "莺莺塔",
      "Pujiu Temple"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "xieshan",
      "tileColor": "#485058",
      "woodColor": "#6c4936",
      "caption3D": ""
    }
  },
  {
    "id": "kaishansi",
    "rank": 119,
    "eraYear": 1054,
    "name": "高碑店开善寺大雄宝殿",
    "shortName": "高碑店开善寺",
    "province": "河北",
    "city": "保定市",
    "county": "高碑店市",
    "coords": [
      115.989362,
      39.246847
    ],
    "eraCategory": "宋辽金",
    "dynasty": "辽重熙至清宁年间（约1054年）· 中国八大辽构之一",
    "tier": "T0",
    "categories": [
      "木构"
    ],
    "highlights": "“中国八大辽构”之一，藏于河北高碑店新城镇东北隅。大雄宝殿面阔五间、单檐布瓦庑殿顶，殿内采用极其大胆的减柱造与移柱造，仅存四根金柱撑起宏阔佛殿空间。",
    "mustSeeDetails": [
      "珍贵辽代单檐庑殿顶与粗壮五铺作双杪斗拱，柱础下曾出土北宋“至和元宝”断代",
      "罕见的减柱造与移柱造大木构空间布局，殿内开敞疏朗",
      "距北京仅约一小时车程，可与涞源阁院寺、蓟州独乐寺串联刷齐京津冀辽构"
    ],
    "tips": "原新城县故城东北隅（俗称大佛寺），低调清静、免去人潮，是打卡“八大辽构”不可或缺的关键一站。",
    "wikiQueries": [
      "新城开善寺",
      "开善寺 (高碑店)"
    ],
    "modelSpec": {
      "archetype": "tang-hall",
      "bays": 5,
      "floors": 1,
      "roofStyle": "wudian",
      "tileColor": "#4c5259",
      "woodColor": "#6d4834",
      "caption3D": "辽代单檐庑殿顶减柱造大殿 · 中国八大辽构京畿孤珍"
    }
  }
];

export const SHANXI_REGION_INFO: Record<ShanxiRegion, { title: string; cities: string; feature: string; color: string }> = {
  晋北: {
    title: '晋北片区',
    cities: '大同 · 朔州 · 忻州',
    feature: '唐辽金皇室巨构圣地（佛光寺、南禅寺、应县木塔、云冈、悬空寺、华严寺）',
    color: '#d99b26'
  },
  晋中: {
    title: '晋中片区',
    cities: '太原 · 晋中 · 吕梁',
    feature: '宋代祠堂园林、五代遗珍与晋商古城彩塑（晋祠、镇国寺、双林寺、平遥）',
    color: '#4f9d89'
  },
  晋东南: {
    title: '晋东南片区',
    cities: '晋城 · 长治',
    feature: '太行早期木构活博物馆与神品彩塑（玉皇庙二十八宿、铁佛寺、龙门寺、观音堂）',
    color: '#8f72c9'
  },
  晋南: {
    title: '晋南片区',
    cities: '运城 · 临汾',
    feature: '悬塑绝唱、元代壁画巅峰与奇巧木楼（小西天、永乐宫、广仁王庙、广胜寺、飞云楼）',
    color: '#d85a3f'
  }
};

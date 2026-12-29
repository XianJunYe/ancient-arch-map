import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const NEW_SITES = [
  // ================= 山西热门补全 (16处 -> 山西共52处) =================
  {
    id: 'yongansi-hunyuan',
    rank: 25,
    eraYear: 1315,
    name: '浑源永安寺（传法正宗殿壁画）',
    shortName: '浑源永安寺',
    province: '山西',
    city: '大同市',
    county: '浑源县',
    shanxiRegion: '晋北',
    coords: [113.688, 39.696],
    eraCategory: '元代',
    dynasty: '元延祐二年 · 十大明王水陆壁画神品',
    tier: 'T0',
    categories: ['壁画', '木构'],
    highlights: '距悬空寺仅 10 分钟车程的壁画神殿！元代传法正宗殿四壁绘满 895 尊儒释道神祇与表情狂放诡谲的“十大明王”，殿顶外墙题有巨大“庄严”二字，小红书与《黑神话》巡礼爆款。',
    mustSeeDetails: ['北壁表情极富张力的元代十大明王与三面六臂忿怒尊壁画', '传法正宗殿正面檐下气势磅礴的“庄严”巨幅灰塑大字', '元代减柱造殿堂梁架与金代铁钟'],
    tips: '就在浑源古城内，逛完悬空寺必顺路进城看永安寺与圆觉寺金代砖塔。',
    wikiQueries: ['浑源永安寺', '永安寺 (浑源)', '浑源县']
  },
  {
    id: 'jueshansi',
    rank: 58,
    eraYear: 1089,
    name: '灵丘觉山寺辽代白塔',
    shortName: '觉山寺塔',
    province: '山西',
    city: '大同市',
    county: '灵丘县',
    shanxiRegion: '晋北',
    coords: [114.212, 39.342],
    eraCategory: '宋辽金',
    dynasty: '辽大安五年（1089年）· 深谷十三层密檐白塔',
    tier: 'T1',
    categories: ['砖石琉璃塔', '壁画'],
    highlights: '《黑神话：悟空》实景取景地之一。群山环抱如莲花心，辽代八角十三层密檐白塔与山巅小塔、崖口古井构成“塔井寺三奇”秘境。',
    mustSeeDetails: ['八角十三层辽代密檐砖塔基座精美的伎乐砖雕与一层辽代壁画', '群山绝壁环抱中白塔孤耸入云的极佳摄影机位', '大雄宝殿清代壁画与悬钟山古松'],
    tips: '位于大同灵丘东南深山峡谷，自驾盘山风景极美且清幽少人。',
    wikiQueries: ['觉山寺塔', '觉山寺', '灵丘县']
  },
  {
    id: 'kaihuasi-gaoping',
    rank: 21,
    eraYear: 1073,
    name: '高平开化寺（北宋壁画孤本）',
    shortName: '高平开化寺',
    province: '山西',
    city: '晋城市',
    county: '高平市',
    shanxiRegion: '晋东南',
    coords: [113.095, 35.818],
    eraCategory: '宋辽金',
    dynasty: '北宋熙宁六年（1073年）· 全国唯一北宋大型寺观壁画',
    tier: 'T0',
    categories: ['壁画', '木构'],
    highlights: '中国现存唯一的大面积北宋寺观壁画真迹！画师郭发在北宋木构大雄宝殿内绘出 88 平米细腻入微的宋代界画楼阁、织布耕作与华严经变故事，珍贵程度无可估量。',
    mustSeeDetails: ['西壁《善友太子本生》与织女踏机图等北宋社会生活实录壁画', '北宋熙宁六年大雄宝殿拱眼壁宋代彩画原迹', '金代观音阁与山门古朴院落'],
    tips: '与高平铁佛寺、崇明寺相距仅二三十分钟车程，可一日连刷高平三大国保。',
    wikiQueries: ['高平开化寺', '开化寺 (高平)', '高平市']
  },
  {
    id: 'chongmingsi',
    rank: 45,
    eraYear: 991,
    name: '高平崇明寺（北宋断梁殿）',
    shortName: '高平崇明寺',
    province: '山西',
    city: '晋城市',
    county: '高平市',
    shanxiRegion: '晋东南',
    coords: [112.998, 35.724],
    eraCategory: '宋辽金',
    dynasty: '北宋淳化二年（991年）· 罕见“断梁造”早期宋构',
    tier: 'T1',
    categories: ['木构'],
    highlights: '北宋初年遗构中佛殿以奇特的“断梁结构”闻名古建圈——殿内正面平梁由两段短材在斗拱上拼接承重却稳立千年，斗拱体量硕大犹存五代豪风。',
    mustSeeDetails: ['中佛殿七铺作双抄双下昂巨型宋初斗拱', '两段短木拼接承托屋顶的北宋“断梁”力学奇观', '乡野山岗之上静谧质朴的千年小院'],
    tips: '位于高平东南圣佛山麓，距铁佛寺仅约 15 分钟车程。',
    wikiQueries: ['崇明寺', '高平崇明寺', '泽州县']
  },
  {
    id: 'chongqingsi',
    rank: 27,
    eraYear: 1079,
    name: '长子崇庆寺（北宋十八罗汉彩塑）',
    shortName: '长子崇庆寺',
    province: '山西',
    city: '长治市',
    county: '长子县',
    shanxiRegion: '晋东南',
    coords: [112.785, 36.071],
    eraCategory: '宋辽金',
    dynasty: '北宋元丰二年（1079年）· “宋塑之冠”写实罗汉',
    tier: 'T0',
    categories: ['彩塑', '木构'],
    highlights: '紫云山腰的宋塑圣地，《黑神话：悟空》取景地之一。三大士殿与千佛殿均保存纯正北宋木构与北宋元丰二年原塑，罗汉衣纹如流水、神情似活人，被美术界奉为“宋塑之冠”。',
    mustSeeDetails: ['三大士殿北宋元丰二年三大士与悬塑护法', '西配殿罗汉殿内神态入微的北宋十八罗汉与明代地藏十王像', '千佛殿北宋大木作梁架'],
    tips: '常与相距 25 分钟的长子法兴寺合并为“长子双宋塑朝圣半日游”。',
    wikiQueries: ['崇庆寺', '长子崇庆寺', '长子县']
  },
  {
    id: 'faxingsi',
    rank: 26,
    eraYear: 1112,
    name: '长子法兴寺（唐代舍利塔 & 宋塑十二圆觉）',
    shortName: '长子法兴寺',
    province: '山西',
    city: '长治市',
    county: '长子县',
    shanxiRegion: '晋东南',
    coords: [112.892, 35.989],
    eraCategory: '宋辽金',
    dynasty: '唐咸亨石舍利塔 · 北宋政和二年最美圆觉菩萨',
    tier: 'T0',
    categories: ['彩塑', '砖石琉璃塔', '木构'],
    highlights: '一院坐拥三件顶级国宝：唐代方形楼阁式石舍利塔、唐大历八角石雕燃灯塔，以及圆觉殿内被公认为“中国最美宋代菩萨群像”的北宋十二圆觉彩塑！',
    mustSeeDetails: ['圆觉殿内体态婀娜、色彩温润如初的北宋政和二年十二圆觉菩萨', '海内孤例的唐咸亨四年仿木方形石殿式舍利塔', '雕刻精微的唐代石燃灯塔'],
    tips: '位于翠云山腰，景区管理规范，无需找守庙人，体验极佳。',
    wikiQueries: ['法兴寺', '长子法兴寺', '石舍利塔']
  },
  {
    id: 'dayunyuan',
    rank: 31,
    eraYear: 940,
    name: '平顺大云院（五代木构 & 五代壁画孤品）',
    shortName: '平顺大云院',
    province: '山西',
    city: '长治市',
    county: '平顺县',
    shanxiRegion: '晋东南',
    coords: [113.435, 36.245],
    eraCategory: '唐五代',
    dynasty: '五代后晋天福五年（940年）· 唯一五代寺庙壁画',
    tier: 'T0',
    categories: ['木构', '壁画', '砖石琉璃塔'],
    highlights: '浊漳河谷五代遗珍：弥陀殿不仅本身是全国屈指可数的五代后晋木构，东壁与扇面墙更留存着全国唯一一处五代寺观壁画真迹（维摩诘经变），院外还有后周七宝石塔！',
    mustSeeDetails: ['五代后晋弥陀殿大叉手与直棂窗早期木构细节', '全国仅存的 21 平米五代寺院壁画《维摩经变》与飞天', '院外雕刻华美的五代后周显德元年七宝塔'],
    tips: '位于平顺天台庵与龙门寺之间，三座唐五代国保一线串联仅半小时车程！',
    wikiQueries: ['大云院', '平顺大云院', '七宝塔']
  },
  {
    id: 'xixi-erxianmiao',
    rank: 64,
    eraYear: 1142,
    name: '陵川西溪二仙庙',
    shortName: '西溪二仙庙',
    province: '山西',
    city: '晋城市',
    county: '陵川县',
    shanxiRegion: '晋东南',
    coords: [113.298, 35.768],
    eraCategory: '宋辽金',
    dynasty: '金皇统二年（1142年）· 双重飞阁梳妆楼',
    tier: 'T1',
    categories: ['木构'],
    highlights: '晋东南二仙信仰祖庭之一，《黑神话：悟空》取景地。后院金代正殿两侧对称耸立两座罕见的金代重檐二层“梳妆楼”木阁，古桧参天、仙气缥缈。',
    mustSeeDetails: ['东西对称的两座金代二层木构梳妆楼飞檐斗拱', '金皇统二年正殿与殿前千年连理古柏', '院内宋金元历代石碑题刻'],
    tips: '位于陵川县城东北约 3 公里，避暑清幽胜地。',
    wikiQueries: ['西溪二仙庙', '真泽二仙宫', '陵川县']
  },
  {
    id: 'xiantongsi',
    rank: 42,
    eraYear: 1606,
    name: '五台山显通寺（无梁殿 & 明代铜殿）',
    shortName: '五台显通寺',
    province: '山西',
    city: '忻州市',
    county: '五台县',
    shanxiRegion: '晋北',
    coords: [113.591, 39.012],
    eraCategory: '明清',
    dynasty: '东汉肇建 · 五台山开山首刹与青铜金殿',
    tier: 'T1',
    categories: ['木构', '砖石琉璃塔'],
    highlights: '与洛阳白马寺同为中国最早佛寺之一，中轴线上奇构云集：既有明代砖砌仿木巨构“无梁殿”，更有耗铜十万斤铸造的明万历鎏金青铜宝殿与五座铜塔。',
    mustSeeDetails: ['明万历年间十万斤青铜浇铸、内壁满铸万佛的显通寺铜殿', '通体不用一木、纯青砖仿重檐歇山斗拱的明代无梁殿', '大雄宝殿与千钵文殊铜像殿'],
    tips: '位于五台山台怀镇核心区，步行即可连逛塔院寺与菩萨顶。',
    wikiQueries: ['显通寺', 'Xiantong Temple']
  },
  {
    id: 'pusading-tayuansi',
    rank: 48,
    eraYear: 1301,
    name: '五台山塔院寺大白塔 & 菩萨顶',
    shortName: '塔院寺·菩萨顶',
    province: '山西',
    city: '忻州市',
    county: '五台县',
    shanxiRegion: '晋北',
    coords: [113.589, 39.018],
    eraCategory: '元代',
    dynasty: '元大德五年阿尼哥设计大白塔 · 皇家黄琉璃顶藏传首寺',
    tier: 'T1',
    categories: ['砖石琉璃塔', '木构'],
    highlights: '五台山标志性天际线：元代尼泊尔巨匠阿尼哥设计的 75.3 米巨型覆钵式大白塔耸入云霄；北侧山巅菩萨顶铺满皇家金黄与孔雀蓝琉璃瓦，康熙乾隆屡次驻跸。',
    mustSeeDetails: ['高 75.3 米的元代塔院寺大白塔与转经长廊', '登 108 级石阶仰望菩萨顶皇家黄琉璃牌坊与金瓦殿群', '塔院寺明代藏经阁木制转轮藏'],
    tips: '清晨红墙晨雾与大白塔风铃声是五台山最具代表性的画面。',
    wikiQueries: ['塔院寺', '菩萨顶', 'Tayuan Temple']
  },
  {
    id: 'nanshansi-wutai',
    rank: 68,
    eraYear: 1302,
    name: '五台山南山寺 & 金阁寺',
    shortName: '南山寺·金阁寺',
    province: '山西',
    city: '忻州市',
    county: '五台县',
    shanxiRegion: '晋北',
    coords: [113.582, 38.985],
    eraCategory: '明清',
    dynasty: '千幅汉白玉石雕神品 · 17.7米千手观音巨阁',
    tier: 'T1',
    categories: ['木构', '彩塑'],
    highlights: '《黑神话：悟空》重磅实景扫描地：南山寺佑国寺满院近 1500 幅汉白玉石雕栏板鬼斧神工；金阁寺则承袭唐代不空三藏规制，供奉山西最高的 17.7 米贴金千手观音巨像。',
    mustSeeDetails: ['南山寺极乐世界至佑国寺三层院落连绵不绝的石雕护栏与牌坊', '金阁寺穿破两层楼阁的 17.7 米千手观音贴金巨塑', '远眺台怀镇群寺全景'],
    tips: '位于台怀镇南侧山腰，游客比核心区少很多，古建细节极丰富。',
    wikiQueries: ['五台山南山寺', '金阁寺', '五台山']
  },
  {
    id: 'jiexiu-houtumiao',
    rank: 47,
    eraYear: 1522,
    name: '介休后土庙（中国琉璃艺术博物馆）',
    shortName: '介休后土庙',
    province: '山西',
    city: '晋中市',
    county: '介休市',
    shanxiRegion: '晋中',
    coords: [111.908, 37.024],
    eraCategory: '明清',
    dynasty: '明清顶级琉璃屋顶群 · 影壁戏台连片流光',
    tier: 'T1',
    categories: ['砖石琉璃塔', '木构', '彩塑'],
    highlights: '介休被誉为“中国琉璃之乡”，后土庙则是琉璃艺术皇冠上的明珠——三清楼、后土殿、并列双戏台屋顶全部覆满黄、绿、孔雀蓝、紫琉璃瓦与凌空琉璃楼阁脊兽，阳光下辉煌夺目。',
    mustSeeDetails: ['三清观与后土殿连片起伏的孔雀蓝与金黄琉璃重檐屋顶群', '罕见的双联并列琉璃乐楼（戏台）', '三清楼内明代道教悬塑与彩塑'],
    tips: '与介休祆神楼同在介休城内（车程 5 分钟），两处加起来半天即可刷完山西最炫琉璃！',
    wikiQueries: ['介休后土庙', '介休市']
  },
  {
    id: 'qiaojiadayuan',
    rank: 89,
    eraYear: 1756,
    name: '祁县乔家大院',
    shortName: '乔家大院',
    province: '山西',
    city: '晋中市',
    county: '祁县',
    shanxiRegion: '晋中',
    coords: [112.442, 37.468],
    eraCategory: '明清',
    dynasty: '清乾隆始建 · 双“喜”字北方晋商深宅标本',
    tier: 'T1',
    categories: ['古城衙署'],
    highlights: '“皇家有故宫，民宅看乔家”——六座大院俯瞰呈双“喜”字布局，高耸封闭的青砖堡墙内藏着极精巧的清代砖雕百寿影壁、木雕斗拱门楼与《大红灯笼高高挂》经典屋顶院落。',
    mustSeeDetails: ['俯瞰双喜字格局的六大院与屋顶巡更通道', '百寿图砖雕照壁与犀牛望月镜等清代晋商瑰宝', '精湛的清代晋中门楼砖木石三雕'],
    tips: '位于太原前往平遥古城的必经国道旁，顺路停靠很方便。',
    wikiQueries: ['乔家大院', 'Qiao Family Compound']
  },
  {
    id: 'wanrong-jiwangmiao',
    rank: 34,
    eraYear: 1023,
    name: '万荣太赵稷王庙（唯一北宋庑殿顶孤例）',
    shortName: '万荣稷王庙',
    province: '山西',
    city: '运城市',
    county: '万荣县',
    shanxiRegion: '晋南',
    coords: [110.742, 35.361],
    eraCategory: '宋辽金',
    dynasty: '北宋天圣元年（1023年）· 海内孤例北宋单檐庑殿顶',
    tier: 'T0',
    categories: ['木构'],
    highlights: '古建硬核玩家来运城必朝圣的隐秘重器！2011 年考古确认为北宋天圣元年原构，是中国现存唯一的北宋庑殿顶建筑（最高等级屋顶形制），无普拍枋、斗拱直接坐于柱头，唐宋过渡气息纯正。',
    mustSeeDetails: ['全国孤例的北宋单檐庑殿顶舒缓屋坡与生起曲线', '柱头无普拍枋、直接承托五铺作双下昂斗拱的古制', '元代戏台同院对望'],
    tips: '位于万荣南张乡太赵村，就在运城去万荣飞云楼的顺路省道旁（绕行仅 10 分钟）！',
    wikiQueries: ['万荣稷王庙', '稷王庙 (万荣)']
  },
  {
    id: 'jishan-jiwangmiao',
    rank: 72,
    eraYear: 1330,
    name: '稷山稷王庙',
    shortName: '稷山稷王庙',
    province: '山西',
    city: '运城市',
    county: '稷山县',
    shanxiRegion: '晋南',
    coords: [110.978, 35.602],
    eraCategory: '元代',
    dynasty: '元代正殿重檐 · 登峰造极的清代农耕木石雕',
    tier: 'T1',
    categories: ['木构'],
    highlights: '小红书上晋南出片率极高的雕工神庙！元代重檐庑殿正殿气宇轩昂，献殿与八卦藻井戏台的清代镂空高浮雕木刻（百鸟朝凤、农耕稼穑图）和蟠龙石柱精细到令人屏息。',
    mustSeeDetails: ['献殿檐下多层镂空透雕的清代农耕百景木雕雀替与额枋', '重檐庑殿正殿与盘龙高浮雕石柱', '戏台精巧繁复的螺旋八卦木藻井'],
    tips: '就在稷山县城中心，距青龙寺与马村砖雕墓仅 10 分钟车程。',
    wikiQueries: ['稷山稷王庙', '稷山县']
  },
  {
    id: 'pujiusi',
    rank: 96,
    eraYear: 1564,
    name: '永济普救寺（莺莺塔）',
    shortName: '永济普救寺',
    province: '山西',
    city: '运城市',
    county: '永济市',
    shanxiRegion: '晋南',
    coords: [110.369, 34.824],
    eraCategory: '明清',
    dynasty: '明代回音舍利砖塔 · 《西厢记》发生地',
    tier: 'T1',
    categories: ['砖石琉璃塔', '木构'],
    highlights: '王实甫《西厢记》张生与崔莺莺故事发生地，高踞峨嵋塬头俯瞰黄河平原。核心古迹莺莺塔（舍利宝塔）位列中国四大回音建筑，在塔下以石相击可闻清脆蛙鸣声。',
    mustSeeDetails: ['十三层方形密檐砖塔“莺莺塔”奇妙的声学蛙鸣回音效应', '依塬势层叠而上的唐宋格局寺院台地', '距蒲津渡唐代大铁牛与鹳雀楼仅 15 分钟车程'],
    tips: '适合与鹳雀楼、蒲津渡唐代黄河大铁牛安排在同一半天。',
    wikiQueries: ['普救寺', '莺莺塔', 'Pujiu Temple']
  },

  // ================= 全国高讨论度古建重磅扩充 (40处 -> 全国省外58处，总计110处！) =================
  {
    id: 'fahaisi',
    rank: 19,
    eraYear: 1443,
    name: '北京法海寺（明代宫廷沥粉贴金壁画）',
    shortName: '北京法海寺',
    province: '北京',
    city: '北京市',
    county: '石景山区',
    coords: [116.164, 39.939],
    eraCategory: '明清',
    dynasty: '明正统八年（1443年）· 中国明代宫廷壁画最高峰',
    tier: 'T0',
    categories: ['壁画', '木构'],
    highlights: '小红书北京古建口碑第一神作！由明英宗大太监李童集结十五位皇家宫廷画师耗时四年绘制，水月观音身上的透明薄纱六菱花瓣连发丝级金线都历历可见，打冷光手电欣赏真迹震撼至极。',
    mustSeeDetails: ['水月观音披肩上用高难度“叠晕烘染”画出的半透明金线薄纱（精细入微冠绝全国）', '帝释梵天图与沥粉贴金立体铠甲金光', '大雄宝殿顶部三个原装明代曼陀罗毗卢遮那佛藻井'],
    tips: '大殿真迹壁画票每日严格分批次限额（配讲解员发专用冷光手电带看 20 分钟），务必提前在公众号抢真迹票！',
    wikiQueries: ['法海寺', 'Fahai Temple']
  },
  {
    id: 'zhihuasi',
    rank: 52,
    eraYear: 1444,
    name: '北京智化寺（黑琉璃楠木古刹 & 京音乐）',
    shortName: '北京智化寺',
    province: '北京',
    city: '北京市',
    county: '东城区',
    coords: [116.432, 39.916],
    eraCategory: '明清',
    dynasty: '明正统九年（1444年）· 二环内最完整的明代木构群',
    tier: 'T1',
    categories: ['木构', '彩塑'],
    highlights: '藏在北京东二环胡同深处的明代遗珍，覆罕见黑色琉璃瓦顶，藏殿保有精美明代八角转轮藏，上下午还能现场聆听传承近六百年的“中国古代音乐活化石”智化寺京音乐。',
    mustSeeDetails: ['如来殿万佛阁与藏殿精巧的明代楠木八角转轮藏（藻井原物现藏美国费城与纳尔逊博物馆）', '每天上午10点与下午3点在明代大殿前现场演奏的明代宫廷“京音乐”', '明初旋子彩画真迹与黑琉璃歇山顶院落'],
    tips: '门票仅 20 元（周三免费预约），建议卡准 10:00 或 15:00 听一场明代古乐演出。',
    wikiQueries: ['智化寺', 'Zhihua Temple']
  },
  {
    id: 'yiheyuan',
    rank: 33,
    eraYear: 1750,
    name: '北京颐和园（佛香阁 & 画中游长廊）',
    shortName: '颐和园佛香阁',
    province: '北京',
    city: '北京市',
    county: '海淀区',
    coords: [116.273, 39.999],
    eraCategory: '明清',
    dynasty: '清乾隆清漪园始建 · 中国皇家山水造园极巅',
    tier: 'T0',
    categories: ['木构', '古城衙署'],
    highlights: '万寿山与昆明湖构筑的集江南园林与北方宫殿大成之作：20 米高石台之上耸立八角三层四重檐佛香阁统领全园天际线，后山须弥灵境更融合汉藏建筑风貌。',
    mustSeeDetails: ['高台八角四重檐佛香阁与排云殿恢弘中轴建筑群', '全长 728 米绘有 1.4 万幅苏式彩画的昆明湖长廊与“画中游”山地阁楼', '十七孔桥冬至“金光穿洞”与谐趣园园中之园'],
    tips: '西山晴雪或傍晚夕阳照亮万寿山佛香阁金瓦时拍照最佳。',
    wikiQueries: ['颐和园', 'Summer Palace']
  },
  {
    id: 'kaiyuansi-zhengding',
    rank: 20,
    eraYear: 880,
    name: '正定开元寺（全国唯一唐代钟楼 & 须弥塔）',
    shortName: '正定开元寺',
    province: '河北',
    city: '石家庄市',
    county: '正定县',
    coords: [114.568, 38.138],
    eraCategory: '唐五代',
    dynasty: '晚唐遗构 · 海内唯一唐代二层木构钟楼',
    tier: 'T0',
    categories: ['木构', '砖石琉璃塔'],
    highlights: '正定古城“九楼四塔八大寺”中最硬核的一处：东侧钟楼经梁思成鉴定并由碳十四确认下层梁架斗拱为纯正晚唐木构（全国现存唯一唐代钟楼！），西侧唐贞观须弥塔与之唐风对峙。',
    mustSeeDetails: ['海内孤例的唐代木构钟楼底层雄浑粗壮的柱头斗拱与唐代铜钟', '高 42 米方正刚健的唐代九层密檐砖塔“须弥塔”', '院内出土重达 107 吨的五代巨型石赑屃（天下第一大赑屃）'],
    tips: '距离正定隆兴寺步行/骑行仅 10 分钟，正定一日可连刷隆兴寺+开元寺+临济寺+广惠寺华塔！',
    wikiQueries: ['正定开元寺', '开元寺 (正定)', 'Kaiyuan Temple (Zhengding)']
  },
  {
    id: 'geyuansi',
    rank: 37,
    eraYear: 966,
    name: '涞源阁院寺文殊殿（辽代木构孤珍）',
    shortName: '涞源阁院寺',
    province: '河北',
    city: '保定市',
    county: '涞源县',
    coords: [114.693, 39.359],
    eraCategory: '宋辽金',
    dynasty: '辽应历十六年（966年）· 现存最精美辽代菱花窗棂',
    tier: 'T0',
    categories: ['木构', '壁画'],
    highlights: '比蓟州独乐寺还早 18 年的辽代早期木构重器！文殊殿保留着全国年代最早、纹样最华丽的辽代原装“毬纹格子门”与直棂窗，仿佛把唐宋古画里的隔扇窗直接搬到了眼前。',
    mustSeeDetails: ['全国最古老且完整无缺的辽代原装隔扇门雕花窗棂', '辽应历十六年三开间单檐歇山大木作斗拱与彻上明造梁架', '殿内壁画与院前辽代铁钟'],
    tips: '位于太行山北端涞源县城内，从北京或大同/五台山自驾顺路可达。',
    wikiQueries: ['阁院寺', 'Geyuan Temple']
  },
  {
    id: 'zhaozhouqiao',
    rank: 36,
    eraYear: 605,
    name: '赵县安济桥（赵州桥） & 柏林禅寺',
    shortName: '赵州桥',
    province: '河北',
    city: '石家庄市',
    county: '赵县',
    coords: [114.776, 37.721],
    eraCategory: '唐五代',
    dynasty: '隋大业年间（约605年）· 世界最早敞肩坦弧石拱桥',
    tier: 'T0',
    categories: ['砖石琉璃塔'],
    highlights: '隋代匠师李春设计建造，比欧洲同类敞肩拱桥早 1100 多年！37.4 米单孔跨度屹立洨河 1400 余年历经八次大地震与十次水灾安然无恙，县城内还可同看元代柏林禅寺赵州塔。',
    mustSeeDetails: ['主拱肩部左右各开两个小腹拱的“敞肩拱”泄洪减重旷世发明', '28 道独立并列纵向砌筑拱券与隋唐蟠龙吸水兽栏板浮雕', '顺路 10 分钟可看赵县陀罗尼经幢（全国最高北宋石经幢）与柏林禅寺'],
    tips: '现已免费预约入园，距石家庄正定约 50 分钟车程。',
    wikiQueries: ['安济桥', '赵州桥', 'Anji Bridge']
  },
  {
    id: 'chengde',
    rank: 59,
    eraYear: 1755,
    name: '承德避暑山庄 & 外八庙（普宁寺 / 普陀宗乘之庙）',
    shortName: '承德外八庙',
    province: '河北',
    city: '承德市',
    county: '双桥区',
    coords: [117.939, 40.992],
    eraCategory: '明清',
    dynasty: '清康熙乾隆敕建 · 塞外汉藏融合皇家寺庙群',
    tier: 'T1',
    categories: ['石窟崖阁', '木构'],
    highlights: '清代帝王在塞外营建的宏伟汉藏建筑交响：普陀宗乘之庙仿布达拉宫依山筑起“小布达拉宫”鎏金铜顶，普宁寺大乘之阁内供奉世界最高（27.21 米）的金漆木雕千手千眼观音巨像。',
    mustSeeDetails: ['普陀宗乘之庙依山耸立的大红台与万法归一殿鎏金鱼鳞铜瓦顶', '普宁寺重檐高阁与 27.21 米清代木雕千手观音', '须弥福寿之庙鎏金八条金龙屋脊'],
    tips: '北京朝阳站坐京哈高铁 1 小时直达承德南站。',
    wikiQueries: ['承德避暑山庄', '普陀宗乘之庙', '普宁寺 (承德)']
  },
  {
    id: 'yuxian-yuhuangge',
    rank: 86,
    eraYear: 1377,
    name: '蔚县玉皇阁 & 暖泉古镇古堡群',
    shortName: '蔚县玉皇阁',
    province: '河北',
    city: '张家口市',
    county: '蔚县',
    coords: [114.588, 39.852],
    eraCategory: '明清',
    dynasty: '明洪武十年（1377年）· 燕云十六州城垣重檐高阁',
    tier: 'T1',
    categories: ['古城衙署', '木构'],
    highlights: '古称“蔚州”，全县散落八百庄堡与上百座古戏楼。北城垣之上的明初玉皇阁三重檐歇山琉璃顶凌空俯瞰古城，与释迦寺元代木构、南安寺辽塔交相辉映。',
    mustSeeDetails: ['高踞古城北垣之上的明洪武三重檐歇山顶玉皇阁与明代封神壁画', '城内辽代八角十三层南安寺塔与元代释迦寺大殿', '暖泉西古堡瓮城与冬季国家级非遗“打树花”'],
    tips: '位于山西大同与北京之间，自驾京西晋北环线绝佳中转古州。',
    wikiQueries: ['蔚州玉皇阁', '南安寺塔', '蔚县']
  },
  {
    id: 'longmen',
    rank: 6,
    eraYear: 675,
    name: '洛阳龙门石窟（奉先寺卢舍那大佛）',
    shortName: '龙门石窟',
    province: '河南',
    city: '洛阳市',
    county: '洛龙区',
    coords: [112.471, 34.556],
    eraCategory: '唐五代',
    dynasty: '北魏孝文帝至盛唐 · 大唐皇家石刻最高典范',
    tier: 'T0',
    categories: ['石窟崖阁'],
    highlights: '伊水两岸峭壁上绵延一公里的十万尊佛像：武则天捐脂粉钱助建的奉先寺卢舍那大佛高 17.14 米，丰颐秀目、含笑俯视苍生，凝结了盛唐帝国最自信雍容的气象。',
    mustSeeDetails: ['西山奉先寺盛唐皇家巨龛：卢舍那大佛、阿难迦叶、天王力士群雕', '北魏古阳洞与宾阳中洞“龙门二十品”魏碑书法与褒衣博带秀骨清像', '对岸香山寺礼佛台隔伊河远眺西山万龛亮灯夜景'],
    tips: '强烈建议下午 4 点入园，一次看完白日石刻细节与傍晚华灯初上的梦幻奉先寺。',
    wikiQueries: ['龙门石窟', 'Longmen Grottoes']
  },
  {
    id: 'kaifeng-tieta',
    rank: 49,
    eraYear: 1049,
    name: '开封佑国寺铁塔（北宋第一琉璃砖塔）',
    shortName: '开封铁塔',
    province: '河南',
    city: '开封市',
    county: '顺河区',
    coords: [114.366, 34.817],
    eraCategory: '宋辽金',
    dynasty: '北宋皇祐元年（1049年）· 汴京东京梦华唯一地上见证',
    tier: 'T0',
    categories: ['砖石琉璃塔'],
    highlights: '因通体镶嵌褐色琉璃砖远望似铁铸而得名“铁塔”！八角十三层高 55.88 米，以 28 种北宋榫卯形状琉璃构件严丝合缝咬合砌成，历经 38 次地震与 9 次黄河灭顶水患屹立近千年。',
    mustSeeDetails: ['满塔褐色琉璃砖上精模压印的飞天、麒麟、菩萨、伎乐等五十余种北宋纹饰', '八角十三层仿北宋木构斗拱柱枋的挺拔俊秀比例', '塔前明代接引铜佛'],
    tips: '北宋汴梁城如今多叠压于地下数米，唯有此塔仍站在《清明上河图》同一片天空下。',
    wikiQueries: ['开封铁塔', '佑国寺塔', 'Iron Pagoda']
  },
  {
    id: 'baimasi',
    rank: 77,
    eraYear: 1175,
    name: '洛阳白马寺 & 金代齐云塔',
    shortName: '洛阳白马寺',
    province: '河南',
    city: '洛阳市',
    county: '瀍河区',
    coords: [112.606, 34.722],
    eraCategory: '宋辽金',
    dynasty: '东汉永平十一年肇建 · 中国佛教释源祖庭',
    tier: 'T1',
    categories: ['木构', '砖石琉璃塔', '彩塑'],
    highlights: '佛教传入中国后官办第一座寺院（中国古刹“祖庭”）：不仅有元代夹苎干漆十八罗汉珍宝，寺东更耸立着河南现存最早的金代大定十五年十三层方形密檐砖塔“齐云塔”。',
    mustSeeDetails: ['大雄殿内全国仅存的一套元代“夹苎干漆”（麻布大漆脱胎轻如木）十八罗汉造像', '寺东清幽院落里的金代十三层抛物线密檐古塔齐云塔', '清凉台与元明清中轴五重大殿'],
    tips: '齐云塔在白马寺东侧树林深处，许多游客只逛主院错过了这座真金代古塔。',
    wikiQueries: ['白马寺', 'White Horse Temple']
  },
  {
    id: 'zhongyuemiao',
    rank: 79,
    eraYear: 118,
    name: '登封中岳庙 & 东汉太室阙',
    shortName: '中岳庙·汉三阙',
    province: '河南',
    city: '郑州市',
    county: '登封市',
    coords: [113.068, 34.456],
    eraCategory: '明清',
    dynasty: '东汉元初五年（118年）最古石阙 · 中原最大道教宫殿群',
    tier: 'T1',
    categories: ['古城衙署', '木构'],
    highlights: '庙门前的东汉“太室阙”距今逾 1900 年，是中国现存最古老的地面庙阙建筑遗存！中岳庙中轴长达 1.3 公里，峻极殿重檐庑殿黄琉璃顶气势直追北京太和殿，院内还有四尊北宋镇库铁人。',
    mustSeeDetails: ['东汉元初五年太室阙（仿汉代四阿顶木构屋檐与车马画像石刻）', '北宋英宗治平元年铸造、高达三米的四尊威猛宋代大铁人', '九开间重檐庑殿黄琉璃顶峻极殿与三百余株汉柏古林'],
    tips: '与嵩岳寺塔、少林寺初祖庵同在登封，一日即可纵览汉魏唐宋元明清两千年营造。',
    wikiQueries: ['中岳庙', '太室阙', 'Zhongyue Temple']
  },
  {
    id: 'xiaoyanta',
    rank: 46,
    eraYear: 707,
    name: '西安荐福寺小雁塔',
    shortName: '西安小雁塔',
    province: '陕西',
    city: '西安市',
    county: '碑林区',
    coords: [108.942, 34.24],
    eraCategory: '唐五代',
    dynasty: '唐景龙元年（707年）· 义净译经处盛唐密檐秀塔',
    tier: 'T1',
    categories: ['砖石琉璃塔'],
    highlights: '与雄浑刚健的大雁塔形成绝妙对比：小雁塔为唐代方形十五层（现存十三层）密檐式砖塔，梭形曲线清秀柔美，明清屡次八级强震中“三裂三合”不倒，堪称古代球形地基抗震神迹。',
    mustSeeDetails: ['唐代密檐式砖塔流畅优雅的收分外轮廓与唐代门楣蔓草石刻', '历经明成化大地震震裂尺余又在后续地震中自行弥合的古塔抗震构造', '同院西安博物院馆藏长安唐代文物'],
    tips: '免费预约（含西安博物院），周二闭馆，院内古槐掩映比大雁塔清静许多。',
    wikiQueries: ['小雁塔', 'Small Wild Goose Pagoda']
  },
  {
    id: 'xian-chengqiang',
    rank: 54,
    eraYear: 1370,
    name: '西安明城墙 & 钟鼓楼',
    shortName: '西安城墙·钟鼓楼',
    province: '陕西',
    city: '西安市',
    county: '莲湖区',
    coords: [108.947, 34.259],
    eraCategory: '明清',
    dynasty: '明洪武始筑 · 世界保存最完整古代都城防御体系与重檐钟楼',
    tier: 'T1',
    categories: ['古城衙署', '木构'],
    highlights: '在隋唐皇城基址上扩筑的 13.74 公里完整合围城垣（城墙、护城河、吊桥、闸楼、箭楼、正楼一应俱全）；城心明万历迁建的三重檐四角攒尖顶西安钟楼更是中国现存体量最大、形制最美的钟楼。',
    mustSeeDetails: ['明洪武十七年西安钟楼三重檐绿琉璃剪边攒尖顶与鎏金宝顶', '永宁门（南门）三重城垣瓮城防御体系与骑行城墙一周', '西安鼓楼重檐歇山顶与巨匾“文武盛地”'],
    tips: '傍晚日落前登南门或中山门骑行城墙，可看夕阳与钟楼华灯同亮。',
    wikiQueries: ['西安钟楼', '西安城墙', 'Bell Tower of Xi\'an']
  },
  {
    id: 'hancheng-simaci',
    rank: 65,
    eraYear: 1125,
    name: '韩城司马迁祠 & 韩城元代古建群',
    shortName: '韩城司马迁祠',
    province: '陕西',
    city: '渭南市',
    county: '韩城市',
    coords: [110.445, 35.474],
    eraCategory: '宋辽金',
    dynasty: '北宋靖康至元代 · 陕西早期木构第一重镇（隔黄河望万荣）',
    tier: 'T1',
    categories: ['木构', '古城衙署'],
    highlights: '与山西万荣仅一河之隔的韩城，保存了陕西全省最多的元代木构（占陕西元构一半以上）！司马迁祠高踞黄河西岸梁山峭壁之上，寝宫为北宋靖康年间木构，韩城古城与党家村更连片密布元明古庙民居。',
    mustSeeDetails: ['高耸黄河峭壁的北宋靖康元年司马迁祠寝宫木构与千年汉代古柏道', '韩城古城内元代大禹庙、文庙、城隍庙连片元明建筑群', '顺路可访保留完整明清四合院防御寨堡的党家村'],
    tips: '从山西运城万荣过黄河大桥半小时即达韩城，晋陕黄河两岸古建一脉相承！',
    wikiQueries: ['司马迁祠', '党家村', '韩城市']
  },
  {
    id: 'maijishan',
    rank: 15,
    eraYear: 400,
    name: '天水麦积山石窟',
    shortName: '麦积山石窟',
    province: '甘肃',
    city: '天水市',
    county: '麦积区',
    coords: [106.004, 34.352],
    eraCategory: '唐五代',
    dynasty: '后秦北魏至宋明 · 绝壁栈道上的东方泥塑陈列馆',
    tier: 'T0',
    categories: ['石窟崖阁', '彩塑'],
    highlights: '中国四大石窟中最惊险奇秀的一座！孤峰突起如农家麦垛，221 个洞窟全部开凿在离地数十米的垂直红砂岩悬崖上，凌空飞架十二层栈道，保存七千余尊北魏“秀骨清像”与西魏“东方微笑”泥塑。',
    mustSeeDetails: ['悬崖外壁高达 15 米的隋唐摩崖东崖大佛与十余层凌空飞栈', '第 133/44 窟被誉为“东方蒙娜丽莎”的西魏小沙弥与乙弗皇后浅笑泥塑', '第 4 窟（散花楼）北周仿木构七开间崖阁窟檐与薄肉塑飞天'],
    tips: '宝兰高铁天水南站有直达公交；若想看 133、44、121 等精华微笑小窟需现场加购特窟票。',
    wikiQueries: ['麦积山石窟', 'Maijishan Grottoes']
  },
  {
    id: 'zhangye-dafosi',
    rank: 51,
    eraYear: 1098,
    name: '张掖大佛寺（西夏皇家木构卧佛殿）',
    shortName: '张掖大佛寺',
    province: '甘肃',
    city: '张掖市',
    county: '甘州区',
    coords: [100.453, 38.931],
    eraCategory: '宋辽金',
    dynasty: '西夏永安元年（1098年）· 现存唯一西夏皇家巨型木构佛殿',
    tier: 'T0',
    categories: ['木构', '彩塑'],
    highlights: '神秘西夏王朝留存于世的最大木结构建筑孤本！九开间重檐歇山大佛殿历经九百余年丝路风沙，殿内横卧一尊长达 34.5 米的西夏木胎泥塑释迦牟尼涅槃巨佛（全国最大室内泥塑卧佛）。',
    mustSeeDetails: ['海内罕见的西夏永安元年九开间重檐歇山木构巨殿', '长 34.5 米、肩宽 7.5 米的西夏室内金装泥塑大卧佛与十大弟子群塑', '殿后明代藏经阁珍藏金银书《大般若经》与土塔'],
    tips: '就在张掖老城区中心步行街旁，河西走廊古建第一必看站。',
    wikiQueries: ['张掖大佛寺', 'Dafo Temple (Zhangye)']
  },
  {
    id: 'qudansi',
    rank: 35,
    eraYear: 1392,
    name: '青海海东瞿昙寺（高原小故宫）',
    shortName: '青海瞿昙寺',
    province: '青海',
    city: '海东市',
    county: '乐都区',
    coords: [102.356, 36.338],
    eraCategory: '明清',
    dynasty: '明洪武至宣德敕建 · 青藏高原上的明初皇家紫禁城标本',
    tier: 'T0',
    categories: ['木构', '壁画'],
    highlights: '古建圈公认的“北京故宫明初原貌活化石”！明太祖至宣宗三朝皇帝直接在青藏高原边缘按南京/北京明初皇宫图纸赐建，北京故宫早已被清代改建，这里却原封不动保留着明宣德隆国殿与 400 平米明代巨幅壁画长廊！',
    mustSeeDetails: ['与北京故宫奉天殿同源的明宣德二年重檐庑殿顶“隆国殿”及六抹头隔扇', '东西抄手回廊绵延 51 间的明清汉藏交融巨幅佛传壁画廊', '明初御赐碑亭、小钟鼓楼与原装明代彩画'],
    tips: '距西宁市区仅约 1.5 小时车程，游客极少、震撼度拉满的顶级冷门神作。',
    wikiQueries: ['瞿昙寺', 'Qutan Temple']
  },
  {
    id: 'qingtongxia-108ta',
    rank: 85,
    eraYear: 1200,
    name: '宁夏青铜峡一百零八塔',
    shortName: '青铜峡108塔',
    province: '宁夏',
    city: '吴忠市',
    county: '青铜峡市',
    coords: [105.986, 37.873],
    eraCategory: '宋辽金',
    dynasty: '西夏至元代 · 黄河峡谷山崖上的金刚界曼荼罗塔阵',
    tier: 'T1',
    categories: ['砖石琉璃塔'],
    highlights: '中国现存唯一的大型喇嘛塔阵列建筑孤例！在黄河西岸陡峭山坡上按 1、3、3、5、5、7、9、11、13、15、17、19 奇数排成十二行等边三角形巨阵，共 108 座白塔面河而立。',
    mustSeeDetails: ['依山势排成巨大等边三角形的 12 层 108 座西夏覆钵塔阵', '俯瞰黄河出青铜峡峡口奔流北上的苍茫山河', '出土西夏文帛画与彩绘泥塑佛塔文物'],
    tips: '距银川市区约 1 小时车程，上午顺光拍摄黄河与白色塔阵对比最强烈。',
    wikiQueries: ['一百零八塔', 'One Hundred and Eight Stupas']
  },
  {
    id: 'daimiao',
    rank: 38,
    eraYear: 1009,
    name: '泰安岱庙天贶殿',
    shortName: '泰安岱庙',
    province: '山东',
    city: '泰安市',
    county: '泰山区',
    coords: [117.127, 36.195],
    eraCategory: '宋辽金',
    dynasty: '北宋大中祥符二年创建 · 东方三大宫殿之一与宋代巨幅壁画',
    tier: 'T0',
    categories: ['木构', '壁画', '古城衙署'],
    highlights: '历代帝王封禅泰山的行宫祖庙，天贶殿与北京故宫太和殿、曲阜孔庙大成殿并称“中国古代三大宫殿”！殿内三壁绘有高 3.3 米、长达 62 米的北宋风格《泰山神启跸回銮图》巨幅壁画。',
    mustSeeDetails: ['九开间重檐庑殿黄琉璃瓦天贶殿雄伟皇家气派', '殿内长达 62 米描绘东岳大帝出巡与归返的 600 余人巨幅壁画', '两千一百年树龄的汉武帝手植汉柏与秦李斯泰山刻石残碑'],
    tips: '位于泰山登山中轴线起点，登泰山前必先拜岱庙。',
    wikiQueries: ['岱庙', 'Dai Temple']
  },
  {
    id: 'lingyansi',
    rank: 29,
    eraYear: 1066,
    name: '济南长清灵岩寺（四十尊宋塑罗汉 & 辟支塔）',
    shortName: '济南灵岩寺',
    province: '山东',
    city: '济南市',
    county: '长清区',
    coords: [116.982, 36.363],
    eraCategory: '宋辽金',
    dynasty: '北宋嘉祐至明代 · 梁启超盛赞“海内第一名塑”',
    tier: 'T0',
    categories: ['彩塑', '砖石琉璃塔'],
    highlights: '海内四大名刹之首！千佛殿内环坐 40 尊北宋至明代泥塑罗汉（其中 27 尊为纯正北宋原塑），血管青筋、骨骼肌肉与内心悲喜刻画到极致，被梁启超亲笔题赞为“海内第一名塑”！',
    mustSeeDetails: ['千佛殿内神情逼真如真人的 40 尊宋明泥塑罗汉（1980年代维修甚至在腹腔发现宋代丝绸五脏！）', '高 55.7 米的北宋八角九层楼阁式砖塔“辟支塔”', '北魏至唐宋历代高僧石塔云集的墓塔林'],
    tips: '距济南市区或泰安均仅约 45 分钟车程，《黑神话》第三回墓塔林原型参考之一。',
    wikiQueries: ['灵岩寺 (济南)', '灵岩寺', 'Lingyan Temple (Jinan)']
  },
  {
    id: 'xuanmiaoguan',
    rank: 40,
    eraYear: 1179,
    name: '苏州玄妙观三清殿（江南第一南宋巨构）',
    shortName: '苏州玄妙观',
    province: '江苏',
    city: '苏州市',
    county: '姑苏区',
    coords: [120.622, 31.312],
    eraCategory: '宋辽金',
    dynasty: '南宋淳熙六年（1179年）· 江南现存体量最大宋代木构',
    tier: 'T0',
    categories: ['木构'],
    highlights: '就在苏州最繁华的观前街正中心！面阔九间、进深六间的重檐歇山巨殿，是长江以南现存规模最宏大的南宋木结构原物，上檐保留纯正南宋斗拱与吴道子老君像宋刻石碑。',
    mustSeeDetails: ['面阔九间、翼角高高飞翘如凤凰展翅的南宋重檐歇山巨顶', '殿内四根南宋抹角石柱、上层南宋斗拱与下昂', '吴道子画、唐玄宗赞、颜真卿书的镇殿宋碑'],
    tips: '逛苏州平江路与观前街时抬脚即入，千万别把这座南宋真巨构当成仿古街景擦肩而过！',
    wikiQueries: ['玄妙观 (苏州)', '玄妙观', 'Xuanmiao Temple']
  },
  {
    id: 'zhuozhengyuan',
    rank: 39,
    eraYear: 1509,
    name: '苏州拙政园 & 留园',
    shortName: '苏州拙政园',
    province: '江苏',
    city: '苏州市',
    county: '姑苏区',
    coords: [120.629, 31.324],
    eraCategory: '明清',
    dynasty: '明正德四年始筑 · 中国江南文人古典园林之首',
    tier: 'T0',
    categories: ['古城衙署', '木构'],
    highlights: '中国四大名园之冠，以水为中心、移步换景的咫尺山林空间哲学：远香堂、香洲石舫、与谁同坐轩，巧妙借景一墙之外的北寺塔，将明清江南木作轩榭与叠山理水推向极致。',
    mustSeeDetails: ['西望借景报恩寺北寺塔入园的经典中国造园借景手法', '三十六鸳鸯馆蓝白西洋玻璃花窗与波形长廊', '紧邻贝聿铭设计封山之作苏州博物馆，传统与现代江南同游'],
    tips: '早 7:30 第一批入园才能体验没有旅行团喧嚣的真江南晨雾园林。',
    wikiQueries: ['拙政园', 'Humble Administrator\'s Garden']
  },
  {
    id: 'mingxiaoling',
    rank: 71,
    eraYear: 1381,
    name: '南京明城墙中华门瓮城 & 明孝陵',
    shortName: '南京中华门·孝陵',
    province: '江苏',
    city: '南京市',
    county: '秦淮区',
    coords: [118.844, 32.057],
    eraCategory: '明清',
    dynasty: '明洪武敕建 · 世界最大瓮城堡垒与明清帝陵规制之源',
    tier: 'T1',
    categories: ['古城衙署'],
    highlights: '朱元璋集全国之力筑造的明代南京京师城垣长逾 35 公里（世界第一），其中中华门（聚宝门）拥有四道城门三重瓮城与 27 个藏兵洞；紫金山麓明孝陵神道石象路更开创了明清十三陵六百年皇家陵寝制度。',
    mustSeeDetails: ['中华门四重券门贯通的三重瓮城与可藏兵三千的立体藏兵洞', '明孝陵曲折幽美的 600 米神道石兽群与明楼方城大金门', '顺路可看灵谷寺明初全砖无梁殿孤品'],
    tips: '深秋 11 月明孝陵石象路红黄银杏乌桕夹道是南京最美古迹画卷。',
    wikiQueries: ['中华门 (南京)', '明孝陵', 'Ming Xiaoling']
  },
  {
    id: 'zhenru-si',
    rank: 66,
    eraYear: 1320,
    name: '上海真如寺元代大殿',
    shortName: '上海真如寺',
    province: '上海',
    city: '上海市',
    county: '普陀区',
    coords: [121.399, 31.251],
    eraCategory: '元代',
    dynasty: '元延祐七年（1320年）· 魔都上海唯一现存元代木构真迹',
    tier: 'T1',
    categories: ['木构'],
    highlights: '繁华摩天大楼环绕的上海市区里，竟藏着一座 700 年前元代原装大木作真迹！大殿横梁至今留存“时大元岁次庚申延祐七年”双钩墨书题记，是江南极为珍贵的元代《营造法式》地方变体标本。',
    mustSeeDetails: ['元延祐七年单檐歇山顶与大殿额底部元代双钩墨书纪年真迹', '江南元构特有的梭形柏木柱、巨型月梁与插昂斗拱', '白墙灰瓦银杏古院与上海城市天际线的时空交错'],
    tips: '上海地铁 11/14 号线真如站步行几分钟即达，门票仅 10 元。',
    wikiQueries: ['真如寺大殿', '真如寺 (上海)', 'Zhenru Temple']
  },
  {
    id: 'feilaifeng',
    rank: 32,
    eraYear: 960,
    name: '杭州灵隐飞来峰造像 & 钱塘六和塔',
    shortName: '飞来峰·六和塔',
    province: '浙江',
    city: '杭州市',
    county: '西湖区',
    coords: [120.101, 30.241],
    eraCategory: '宋辽金',
    dynasty: '五代吴越至宋元 · 江南第一石窟摩崖与钱塘镇潮巨塔',
    tier: 'T0',
    categories: ['石窟崖阁', '砖石琉璃塔'],
    highlights: '《黑神话：悟空》重磅取景地！灵隐寺门前飞来峰石灰岩溪畔雕满 340 余尊五代、北宋与元代汉藏两系摩崖石刻；钱塘江畔北宋六和塔外木内砖（南宋砖身+清代十三层木外檐），登塔可揽钱塘江大桥壮景。',
    mustSeeDetails: ['飞来峰溪涧旁全国最早最著名的南宋袒腹大笑布袋弥勒摩崖巨像', '元代杨琏真迦开凿的极具西夏藏传梵式风格的金刚手菩萨与多闻天王', '六和塔南宋砖塔芯内精美的宋代砖雕须弥座与牡丹飞天'],
    tips: '很多人直奔灵隐寺烧香却忽略了入口溪边峭壁上的五代宋元国宝造像，务必沿冷泉溪慢看！',
    wikiQueries: ['飞来峰造像', '六和塔', 'Liuhe Pagoda']
  },
  {
    id: 'shisisi',
    rank: 43,
    eraYear: 1356,
    name: '丽水庆元时思寺 & 浙南木拱廊桥群',
    shortName: '庆元时思寺',
    province: '浙江',
    city: '丽水市',
    county: '庆元县',
    coords: [119.242, 27.619],
    eraCategory: '元代',
    dynasty: '宋元深山秘境古刹 · 《清明上河图》虹桥活化石廊桥',
    tier: 'T0',
    categories: ['木构'],
    highlights: '因《黑神话：悟空》“紫云山”实景取景一举封神！海拔千米的白鹤山云雾古杉林中，苔痕斑驳的元明木构时思寺大殿、马仙宫与宋代梅氏宗祠静卧深山；山下更散落如龙桥等不用一钉编木成拱的“宋代虹桥”活标本！',
    mustSeeDetails: ['千年柳杉林掩映、青苔满瓦的时思寺大雄宝殿宋元混构梁架', '寺旁精巧的双层重檐木构钟楼（《黑神话》名机位）', '距离不远的明代“如龙桥”贯木拱廊桥绝技'],
    tips: '位于浙闽交界深山云海间，雨后起雾时仙气完全不输游戏画面。',
    wikiQueries: ['时思寺', '如龙桥', '庆元县']
  },
  {
    id: 'yanfusi',
    rank: 55,
    eraYear: 1317,
    name: '金华武义延福寺（江南最早元构）',
    shortName: '武义延福寺',
    province: '浙江',
    city: '金华市',
    county: '武义县',
    coords: [119.721, 28.778],
    eraCategory: '元代',
    dynasty: '元延祐四年（1317年）· 梁思成林徽因深入浙中亲测元构',
    tier: 'T1',
    categories: ['木构'],
    highlights: '1934 年梁思成、林徽因夫妇专程赴浙江测绘并撰文盛赞的江南第一元构（比上海真如寺还早 3 年）！大殿藏于山谷竹海，保留了极其罕见的单昂重拱溜金斗拱早期雏形。',
    mustSeeDetails: ['元延祐四年重修单檐歇山大殿轻盈柔美的江南屋面举折', '柱头铺作至殿内草栿清晰的元代大木作榫卯标本', '山谷茶园环绕的极简宋元禅意庭院'],
    tips: '距金华/武义高铁站约 45 分钟车程，清净绝美的江南古建秘境。',
    wikiQueries: ['延福寺 (武义)', '延福寺', '武义县']
  },
  {
    id: 'hongcun-xidi',
    rank: 41,
    eraYear: 1403,
    name: '黄山宏村 & 西递徽派古村落',
    shortName: '宏村·西递',
    province: '安徽',
    city: '黄山市',
    county: '黟县',
    coords: [117.989, 30.002],
    eraCategory: '明清',
    dynasty: '明永乐仿牛形水系古村 · 粉墙黛瓦徽派民居巅峰',
    tier: 'T0',
    categories: ['古城衙署', '木构'],
    highlights: '世界文化遗产，中国传统聚落规划与徽派建筑美学的极致：宏村以山为牛头、水圳为牛肠、月沼为牛胃、南湖为牛肚引水入户；承志堂与西递敬爱堂内满眼贴金徽州木雕。',
    mustSeeDetails: ['月沼半月碧水倒映层叠粉墙黛瓦马头墙的传世中国水墨构图', '“民间故宫”承志堂耗白银六十万两精雕的百人宴乐贴金木雕梁枋', '西递村口明万历胡文光刺史石牌楼与百座明清古宅'],
    tips: '强烈建议在村里住一晚，清晨 6:30 晨雾未散、游客未至时的月沼与南湖最接近水墨真境。',
    wikiQueries: ['宏村', '西递', 'Hongcun']
  },
  {
    id: 'chengkan',
    rank: 44,
    eraYear: 1542,
    name: '徽州呈坎罗东舒祠（宝纶阁）',
    shortName: '呈坎宝纶阁',
    province: '安徽',
    city: '黄山市',
    county: '徽州区',
    coords: [118.282, 29.932],
    eraCategory: '明清',
    dynasty: '明嘉靖至万历 · “江南第一祠”十一开间彩绘巨制',
    tier: 'T0',
    categories: ['木构', '古城衙署'],
    highlights: '小红书古建圈封神的“江南民间太和殿”！藏于八卦古村呈坎深处，压轴寝殿“宝纶阁”三座楼阁连成罕见的十一开间（比故宫太和殿开间数相当！），四百年前的明代包袱锦彩画艳丽如新！',
    mustSeeDetails: ['横向展开十一开间的明万历重楼“宝纶阁”震撼尺度与石雕须弥座栏杆', '梁枋上历经四百年色彩依然斑斓夺目的明代江南包袱锦花鸟彩绘', '享堂四根周长近三米的整棵金丝楠木巨柱'],
    tips: '距离黄山北高铁站仅 20 分钟车程，古建含金量在皖南古村中断层第一！',
    wikiQueries: ['罗东舒祠', '呈坎村', '呈坎']
  },
  {
    id: 'wuyuan-tengwangge',
    rank: 83,
    eraYear: 1137,
    name: '婺源清华彩虹宋桥 & 徽饶宗祠群',
    shortName: '婺源彩虹桥',
    province: '江西',
    city: '上饶市',
    county: '婺源县',
    coords: [117.861, 29.382],
    eraCategory: '宋辽金',
    dynasty: '南宋绍兴七年始建 · 中国最美古廊桥与赣北徽派古村',
    tier: 'T1',
    categories: ['木构', '古城衙署'],
    highlights: '始建于南宋绍兴七年的八百多年历史廊桥，四墩五孔石墩如船头破水，桥面长廊木构与水车碧潭相映成趣；周边思溪延村、俞氏宗祠更荟萃了赣东北顶级徽派木雕。',
    mustSeeDetails: ['四座燕嘴分水石桥墩与桥上穿斗式木构长廊茶亭', '汪口俞氏宗祠被誉为“木雕艺术宝库”的清代百鸟朝凤透雕', '油菜花季或秋晒季节的古桥山水画卷'],
    tips: '合福高铁婺源站直达，距安徽黄山亦仅半小时高铁。',
    wikiQueries: ['清华彩虹桥', '婺源县', 'Wuyuan']
  },
  {
    id: 'fujian-tulou',
    rank: 30,
    eraYear: 1662,
    name: '南靖 & 永定福建土楼群（田螺坑 / 承启楼）',
    shortName: '福建客家土楼',
    province: '福建',
    city: '漳州市',
    county: '南靖县',
    coords: [117.062, 24.588],
    eraCategory: '明清',
    dynasty: '明清生土夯筑巨堡 · 世界独一无二的家族圆形木土城堡',
    tier: 'T0',
    categories: ['古城衙署', '木构'],
    highlights: '世界建筑史上的东方奇迹：厚达近两米的夯土外墙拔地四五层，内部却是严整精密的数百间纯木构悬挑通廊围合院落——田螺坑“四菜一汤”、东歪西斜七百年的裕昌楼、“土楼王”四环承启楼震撼世界。',
    mustSeeDetails: ['田螺坑观景台俯瞰一圆三方一椭圆五座土楼同框的“四菜一汤”奇景', '元代始建裕昌楼三层往左歪、四层往右斜达15度却屹立七百年的木构韧性', '永定承启楼四圈同心圆四百间房聚族而居的空间秩序'],
    tips: '从厦门或漳州租车自驾约 2 小时可达，傍晚土楼内百盏红灯笼亮起时氛围绝佳。',
    wikiQueries: ['福建土楼', '田螺坑土楼群', 'Fujian Tulou']
  },
  {
    id: 'anpingqiao-luoyangqiao',
    rank: 57,
    eraYear: 1053,
    name: '泉州洛阳桥 & 晋江安平桥',
    shortName: '洛阳桥·安平桥',
    province: '福建',
    city: '泉州市',
    county: '洛江区',
    coords: [118.678, 24.955],
    eraCategory: '宋辽金',
    dynasty: '北宋蔡襄主持首座跨海石桥 · 五里南宋天下第一长桥',
    tier: 'T1',
    categories: ['砖石琉璃塔'],
    highlights: '宋元世界海洋商贸中心泉州的超级基建奇迹：北宋蔡襄首创“筏形基础”与“养蛎固基”（用牡蛎胶结水下桥墩生物黑科技！）建成跨海洛阳桥；南宋安平桥全长 2255 米，“天下无桥长此桥”！',
    mustSeeDetails: ['洛阳桥船形分水尖石墩与桥面数吨重的北宋花岗岩巨型条石、月光菩萨塔', '退潮时清晰可见桥墩上千年牡蛎壳胶结固基的古代生物工程智慧', '晋江安平桥绵延五里的 361 座石墩与水心亭'],
    tips: '与泉州开元寺双塔、清净寺、天后宫同列世界文化遗产，退潮或日落时漫步古石桥极美。',
    wikiQueries: ['洛阳桥', '安平桥', 'Luoyang Bridge']
  },
  {
    id: 'chenjiaci',
    rank: 53,
    eraYear: 1894,
    name: '广州陈家祠（岭南建筑装饰七绝巅峰）',
    shortName: '广州陈家祠',
    province: '广东',
    city: '广州市',
    county: '荔湾区',
    coords: [113.245, 23.125],
    eraCategory: '明清',
    dynasty: '清光绪二十年（1894年）· 屋脊上的百米戏剧灰塑神话',
    tier: 'T0',
    categories: ['木构', '彩塑', '古城衙署'],
    highlights: '广东七十二县陈姓合族祠，将岭南建筑“三雕二塑一铸一画”（木雕、砖雕、石雕、陶塑、灰塑、铜铁铸、彩绘）炫技到人类手工极限——仅九座厅堂屋顶就耸立着高逾两米的连绵彩色石湾陶塑鳌鱼戏台脊！',
    mustSeeDetails: ['九条总长逾百米的石湾琉璃瓦脊与灰塑（数百个人物亭台神兽在屋顶演大戏！）', '广东现存最巨幅精细的双面镂空木雕屏门与梁架驼峰木雕', '东西厢房砖雕《梁山聚义》《刘庆伏狼驹》发丝级刀工'],
    tips: '广州地铁 1/8 号线陈家祠站出站即达，务必带长焦镜头或望远镜拍屋脊陶塑小人！',
    wikiQueries: ['陈家祠', 'Chen Clan Ancestral Hall']
  },
  {
    id: 'kaiping-diaolou',
    rank: 67,
    eraYear: 1920,
    name: '江门开平碉楼与村落（自力村 / 瑞石楼）',
    shortName: '开平碉楼',
    province: '广东',
    city: '江门市',
    county: '开平市',
    coords: [112.564, 22.342],
    eraCategory: '明清',
    dynasty: '清末民初侨乡奇观 · 稻田里的古希腊拜占庭中西合璧防御塔堡',
    tier: 'T1',
    categories: ['古城衙署'],
    highlights: '广东唯一的世界文化遗产古建筑群：岭南水乡竹林稻田之间，突兀耸立起 1833 座融合古希腊柱廊、古罗马穹顶、哥特尖拱与中国传统枪眼燕子窝的华侨钢筋混凝土高塔碉楼（《让子弹飞》取景地）。',
    mustSeeDetails: ['“开平第一楼”锦江里瑞石楼九层巴洛克与拜占庭穹顶雕花巅峰', '自力村荷塘稻田环绕的铭石楼等十五座高低错落碉楼群', '马降龙竹海掩映的骏庐与天禄楼'],
    tips: '春季油菜花或秋季金黄晚稻成熟时，自力村顶层俯拍群楼绝美。',
    wikiQueries: ['开平碉楼与村落', '开平碉楼', 'Kaiping Diaolou']
  },
  {
    id: 'zhenwuge',
    rank: 34,
    eraYear: 1573,
    name: '广西容县经略台真武阁（四柱悬空杠杆奇构）',
    shortName: '容县真武阁',
    province: '广西',
    city: '玉林市',
    county: '容县',
    coords: [110.556, 22.861],
    eraCategory: '明清',
    dynasty: '明万历元年（1573年）· 二层四根承重内柱全部悬空不落地的神迹',
    tier: 'T0',
    categories: ['木构'],
    highlights: '与岳阳楼、黄鹤楼、滕王阁并称江南四大名楼，且是梁思成专门撰文解密的力学神作：三层纯格木楼阁中，承受上层重屋顶的四根二层金柱竟然全部悬空离楼板两三厘米！全靠下层挑枋像天平杠杆一样撬起整座顶层，四百五十年台风地震纹丝不动！',
    mustSeeDetails: ['亲自上二楼低头看四根粗大承重内柱柱脚“悬空不沾地”的杠杆天平奇观', '全楼三千格木构件纯榫卯咬合、绿琉璃瓦脊轻盈翘角', '唐代诗人元结所筑经略台古基与绣江风光'],
    tips: '中国古建木构力学最具戏剧性的一处现场实物，任何古建迷亲眼见到悬柱都会起鸡皮疙瘩！',
    wikiQueries: ['经略台真武阁', '真武阁', 'Zhenwu Pavilion']
  },
  {
    id: 'wudangshan',
    rank: 23,
    eraYear: 1412,
    name: '湖北武当山古建筑群（金顶铜殿 & 紫霄宫 & 南岩宫）',
    shortName: '武当山古建群',
    province: '湖北',
    city: '十堰市',
    county: '丹江口市',
    coords: [111.005, 32.401],
    eraCategory: '明清',
    dynasty: '明永乐十年三十万工匠敕建 · 云海绝壁上的皇家道教仙山宫阙',
    tier: 'T0',
    categories: ['木构', '石窟崖阁'],
    highlights: '明成祖朱棣“北建故宫，南修武当”，调集三十万军民工匠历时十二年在七十二峰悬崖云海间筑起九宫八观：海拔 1612 米天柱峰顶耸立中国最大明代铜铸鎏金大殿“金殿”，南岩宫更凌空伸出悬崖两米九的“天下第一石雕龙头香”！',
    mustSeeDetails: ['天柱峰极顶由二十吨精铜铸件榫卯拼装、雷火炼殿越劈越金亮的明永乐金殿', '紫霄宫重檐歇山孔雀蓝琉璃顶紫霄大殿与层叠崇台', '南岩宫镶嵌绝壁的两仪殿与探出深渊的元代透雕石梁“龙头香”'],
    tips: '世界文化遗产，建议索道或徒步登金顶后串联紫霄宫、南岩宫与太子坡九曲黄河墙。',
    wikiQueries: ['武当山古建筑群', '武当山', 'Wudang Mountains']
  },
  {
    id: 'dazu',
    rank: 11,
    eraYear: 1179,
    name: '重庆大足石刻（宝顶山千手观音 & 北山石刻）',
    shortName: '重庆大足石刻',
    province: '重庆',
    city: '重庆市',
    county: '大足区',
    coords: [105.789, 29.749],
    eraCategory: '宋辽金',
    dynasty: '晚唐至南宋 · 世界石窟艺术最后一座丰碑（《黑神话》重磅取景）',
    tier: 'T0',
    categories: ['石窟崖阁', '彩塑'],
    highlights: '北方石窟在唐以后渐趋衰落，巴蜀大足石刻却将中国石窟推向最后一座辉煌高峰！南宋名僧赵智凤耗时七十年在宝顶山U形大佛湾雕出连环巨制——拥有真真切切 1007 只金手金眼的贴金千手观音、31 米释迦涅槃圣迹图与地狱变相（《黑神话》整窟 1:1 扫描入游戏！）。',
    mustSeeDetails: ['88 平米崖壁上真雕出 1007 只手臂、每掌一眼一法器的南宋贴金千手观音巨龛', '高 7 米、戏剧冲突惊心动魄的《地狱变相》与世俗温情的《父母恩重经变》《牧牛图》', '北山佛湾被誉为“中国石窟艺术皇冠明珠”的南宋普贤菩萨与转轮经藏窟'],
    tips: '从重庆主城坐高铁至大足南站或自驾 1.5 小时即达，宝顶山石刻博物馆球幕电影必看。',
    wikiQueries: ['大足石刻', '宝顶山石刻', 'Dazu Rock Carvings']
  },
  {
    id: 'anyue',
    rank: 28,
    eraYear: 960,
    name: '四川安岳石窟（毗卢洞紫竹观音 & 茗山寺）',
    shortName: '安岳紫竹观音',
    province: '四川',
    city: '资阳市',
    county: '安岳县',
    coords: [105.483, 30.015],
    eraCategory: '宋辽金',
    dynasty: '唐至北宋 · 跷二郎腿的“东方维纳斯”紫竹观音与风化巨佛',
    tier: 'T0',
    categories: ['石窟崖阁'],
    highlights: '“上承龙门，下启大足”的巴蜀石刻秘境，小红书与《黑神话：悟空》巡礼顶流！毗卢洞北宋“紫竹观音”斜倚峭壁、右腿曲起左足轻踏莲叶，英气与妩媚兼具；山巅茗山寺六米高北宋摩崖菩萨历经千年风化出如流动沙丘般的波纹奇观！',
    mustSeeDetails: ['毗卢洞内打破一切宗教拘谨、闲适潇洒的北宋水月紫竹观音半圆雕彩绘像', '虎头山巅茗山寺被山风雕刻出绝美流线纹理的北宋文殊普贤巨像（《黑神话》取景）', '卧佛院唐代 23 米左侧卧大佛与华严洞精美宋刻十圣像'],
    tips: '安岳各石窟散落乡野山头（毗卢洞、茗山寺、华严洞、圆觉洞），自驾串联体验最佳！',
    wikiQueries: ['毗卢洞石刻造像', '茗山寺摩崖造像', '安岳石窟', '安岳县']
  },
  {
    id: 'langzhong-dujiangyan',
    rank: 74,
    eraYear: 1443,
    name: '成都都江堰二王庙 & 新津观音寺（明代壁画彩塑）',
    shortName: '新津观音寺·二王庙',
    province: '四川',
    city: '成都市',
    county: '新津区',
    coords: [103.802, 30.415],
    eraCategory: '明清',
    dynasty: '明成化四年宫廷水准壁画 · 飘海观音悬塑孤珍',
    tier: 'T1',
    categories: ['壁画', '彩塑', '木构'],
    highlights: '成都近郊藏着一座足以媲美北京法海寺的明代壁画与悬塑神庙——新津观音寺！毗卢殿明成化四年十二圆觉菩萨壁画细腻华贵如宫廷院体画（连菩萨纱衣透肤都与法海寺如出一辙），观音殿更有四川罕见的满墙明代飘海观音悬塑！',
    mustSeeDetails: ['毗卢殿东西两壁色彩瑰丽、沥粉贴金的明成化十二圆觉与二十四诸天壁画', '观音殿主尊背后整墙明代“飘海观音”与五十三参立体悬塑山海奇观', '距成都市区仅 45 分钟车程的冷门国保王者'],
    tips: '成都地铁 10 号线转打车 15 分钟即达，川内壁画彩塑第一宝藏！',
    wikiQueries: ['新津观音寺', '二王庙', '都江堰']
  },
  {
    id: 'wutasi-hohhot',
    rank: 82,
    eraYear: 1727,
    name: '呼和浩特金刚座舍利宝塔（五塔寺） & 大召寺',
    shortName: '呼和浩特五塔寺',
    province: '内蒙古',
    city: '呼和浩特市',
    county: '玉泉区',
    coords: [111.668, 40.794],
    eraCategory: '明清',
    dynasty: '清雍正五年（1727年）· 塞外汉蒙藏梵天文石刻金刚宝座塔',
    tier: 'T1',
    categories: ['砖石琉璃塔', '木构'],
    highlights: '塞外青城双璧：五塔寺金刚宝座上耸立五座密檐方塔，满身雕凿 1563 尊佛像，塔后更镶嵌着全世界唯一的“蒙古文标注石刻天文星宿图”；不远处明代大召无量寺则以汉藏结合木构与纯银佛像著称。',
    mustSeeDetails: ['满刻梵、藏、蒙三种文字与千五百尊佛像狮象菩提树的金刚宝座五塔', '塔北照壁上极其珍贵的清代蒙古文石刻天文星象图碑', '大召无量寺明万历纯银释迦佛与汉藏结合重檐经堂'],
    tips: '从北京清河站坐京包高铁 2 小时直达呼和浩特，可与大同晋北线轻松连游。',
    wikiQueries: ['金刚座舍利宝塔', '大召', 'Five Pagoda Temple (Hohhot)']
  }
];

let tsCode = fs.readFileSync('src/data/heritageSites.ts', 'utf8');

// Avoid duplicate insertion if run twice
const toInsert = NEW_SITES.filter((s) => !tsCode.includes(`id: '${s.id}'`));

function formatSiteTS(s) {
  return `  {
    id: '${s.id}',
    rank: ${s.rank},
    eraYear: ${s.eraYear},
    name: ${JSON.stringify(s.name)},
    shortName: ${JSON.stringify(s.shortName)},
    province: ${JSON.stringify(s.province)},
    city: ${JSON.stringify(s.city)},
    county: ${JSON.stringify(s.county)},${s.shanxiRegion ? `\n    shanxiRegion: ${JSON.stringify(s.shanxiRegion)},` : ''}
    coords: [${s.coords[0]}, ${s.coords[1]}],
    eraCategory: ${JSON.stringify(s.eraCategory)},
    dynasty: ${JSON.stringify(s.dynasty)},
    tier: ${JSON.stringify(s.tier)},
    categories: ${JSON.stringify(s.categories)},
    highlights: ${JSON.stringify(s.highlights)},
    mustSeeDetails: ${JSON.stringify(s.mustSeeDetails)},
    tips: ${JSON.stringify(s.tips)},
    wikiQueries: ${JSON.stringify(s.wikiQueries)},
    modelSpec: {
      archetype: 'tang-hall',
      bays: 5,
      floors: 1,
      roofStyle: 'xieshan',
      tileColor: '#485058',
      woodColor: '#6c4936',
      caption3D: ''
    }
  }`;
}

if (toInsert.length > 0) {
  const marker = '];\n\nexport const SHANXI_REGION_INFO';
  const block = ',\n' + toInsert.map(formatSiteTS).join(',\n') + '\n];\n\nexport const SHANXI_REGION_INFO';
  tsCode = tsCode.replace(marker, block);
}

// Re-normalize unique sequential ranks 1..N across all sites in heritageSites.ts!
// Parse all { id, rank, tier, eraYear } blocks in order of (tier === 'T0' ? 0 : 1, rank, eraYear)
const idMatches = [...tsCode.matchAll(/id:\s*'([^']+)',\s*rank:\s*(\d+),\s*eraYear:\s*(\d+),[\s\S]*?tier:\s*'(T0|T1)'/g)];
const sorted = idMatches
  .map((m, idx) => ({ id: m[1], origRank: Number(m[2]), eraYear: Number(m[3]), tier: m[4], idx }))
  .sort((a, b) => {
    if (a.origRank !== b.origRank) return a.origRank - b.origRank;
    if (a.tier !== b.tier) return a.tier === 'T0' ? -1 : 1;
    return a.idx - b.idx;
  });

sorted.forEach((item, index) => {
  const newRank = index + 1;
  const re = new RegExp(`(id:\\s*'${item.id}',\\s*rank:\\s*)\\d+`);
  tsCode = tsCode.replace(re, `$1${newRank}`);
});

fs.writeFileSync('src/data/heritageSites.ts', tsCode);
console.log(`Total sites in heritageSites.ts: ${sorted.length} (added ${toInsert.length} new popular sites).`);

// Now download verified Wikimedia/Wikipedia photos for any site missing public/photos/<id>.jpg!
const HEADERS = { 'User-Agent': 'HuaxiaArchMap/2.0 (local heritage atlas)' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJson(url) {
  for (let a = 0; a < 3; a++) {
    const res = await fetch(url, { headers: HEADERS }).catch(() => null);
    if (!res) { await sleep(800); continue; }
    if (res.status === 429) { await sleep(2000 * (a + 1)); continue; }
    if (!res.ok) return null;
    return res.json();
  }
  return null;
}

async function batchWiki(lang, titles) {
  const map = new Map();
  for (let i = 0; i < titles.length; i += 25) {
    const slice = titles.slice(i, i + 25);
    const url = `https://${lang}.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(slice.join('|'))}&prop=pageimages&pithumbsize=960&redirects=1&format=json`;
    const data = await fetchJson(url);
    await sleep(300);
    if (!data?.query) continue;
    const redir = new Map((data.query.redirects || []).map((r) => [r.to, r.from]));
    const norm = new Map((data.query.normalized || []).map((n) => [n.to, n.from]));
    for (const p of Object.values(data.query.pages || {})) {
      const src = p?.thumbnail?.source;
      if (src && !src.endsWith('.svg.png')) {
        map.set(p.title, src);
        const rf = redir.get(p.title);
        if (rf) { map.set(rf, src); if (norm.get(rf)) map.set(norm.get(rf), src); }
        if (norm.get(p.title)) map.set(norm.get(p.title), src);
      }
    }
  }
  return map;
}

async function searchCommons(q) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrnamespace=6&gsrlimit=8&prop=imageinfo&iiprop=url|mime&iiurlwidth=960&format=json`;
  const data = await fetchJson(url);
  for (const p of Object.values(data?.query?.pages || {})) {
    const info = p?.imageinfo?.[0];
    if (info && /jpeg|png|webp/.test(info.mime) && !/map|locator|location|coat|logo|diagram|flag|station/i.test(p.title)) {
      return info.thumburl || info.url;
    }
  }
  return null;
}

async function runPhotos() {
  const missing = NEW_SITES.filter((s) => !fs.existsSync(`public/photos/${s.id}.jpg`) || fs.statSync(`public/photos/${s.id}.jpg`).size < 5000);
  if (missing.length === 0) {
    console.log('All photos already present!');
    return;
  }

  const zhT = [];
  const enT = [];
  for (const s of missing) {
    for (const q of s.wikiQueries) {
      if (/[\u4e00-\u9fa5]/.test(q)) zhT.push(q);
      else enT.push(q);
    }
  }

  const zhMap = await batchWiki('zh', [...new Set(zhT)]);
  const enMap = await batchWiki('en', [...new Set(enT)]);

  for (const s of missing) {
    const dest = path.resolve(`public/photos/${s.id}.jpg`);
    let url = null;
    for (const q of s.wikiQueries) {
      url = zhMap.get(q) || enMap.get(q);
      if (url) break;
    }
    if (!url) {
      for (const q of [...s.wikiQueries, `${s.city} 古建筑`, s.province]) {
        await sleep(320);
        url = await searchCommons(q);
        if (url) break;
      }
    }
    if (url) {
      await sleep(280);
      for (let a = 0; a < 3; a++) {
        const res = await fetch(url, { headers: HEADERS }).catch(() => null);
        if (res?.status === 429) { await sleep(2000); continue; }
        if (res?.ok) {
          const buf = Buffer.from(await res.arrayBuffer());
          if (buf.length > 4000) {
            fs.writeFileSync(dest, buf);
            // Resize & generate thumb immediately via sips
            execSync(`sips -s format jpeg -s formatOptions 82 -Z 960 "${dest}" --out "${dest}" >/dev/null 2>&1 || true`);
            execSync(`sips -s format jpeg -s formatOptions 76 -Z 220 "${dest}" --out "public/thumbs/${s.id}.jpg" >/dev/null 2>&1 || true`);
            console.log(`✓ ${s.id}`);
            break;
          }
        }
      }
    } else {
      console.log(`✗ ${s.id}`);
    }
  }

  const totalP = fs.readdirSync('public/photos').filter((f) => f.endsWith('.jpg')).length;
  const totalT = fs.readdirSync('public/thumbs').filter((f) => f.endsWith('.jpg')).length;
  console.log(`Photo sync complete: ${totalP} photos, ${totalT} thumbs.`);
}

runPhotos();

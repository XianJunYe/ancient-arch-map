import fs from 'node:fs';
import path from 'node:path';

const SITE_QUERIES = {
  'xiaoxitian': ['小西天 (隰县)', 'Xiaoxitian', 'Qianfo Cliff', '隰县小西天'],
  'yonglegong': ['永乐宫', 'Yongle Palace'],
  'guangrenwangmiao': ['广仁王庙', 'Guangrenwang Temple'],
  'guangshengsi': ['广胜寺', 'Guangsheng Temple', '飞虹塔'],
  'feiyunlou': ['万荣东岳庙', '飞云楼'],
  'guandimiao': ['解州关帝庙', 'Guandi Temple'],
  'puxian-dongyuemiao': ['蒲县东岳庙', '东岳庙'],
  'fencheng': ['汾城古建筑群', '襄汾县'],
  'huozhoushu': ['霍州州署', '霍州市'],
  'fushengsi': ['福胜寺 (新绛)', '福胜寺'],
  'qinglongsi': ['青龙寺 (稷山)', '马村砖雕墓'],
  'houtuci': ['万荣后土祠', '后土祠'],
  'xinjiang-yuan': ['绛守居园池', '绛州大堂', '龙兴寺 (新绛)'],
  'guanquelou-tieniu': ['鹳雀楼', 'Stork Tower', '蒲津渡遗址'],
  'foguangsi': ['佛光寺', '佛光寺 (五台)', 'Foguang Temple'],
  'nanchansi': ['南禅寺 (五台)', '南禅寺大殿', 'Nanchan Temple'],
  'yingxian-muta': ['佛宫寺释迦塔', 'Pagoda of Fogong Temple'],
  'xuankongsi': ['悬空寺', 'Hanging Temple'],
  'yungang': ['云冈石窟', 'Yungang Grottoes'],
  'huayansi': ['华严寺 (大同)', '善化寺', 'Huayan Temple (Datong)'],
  'shanhuasi': ['善化寺', 'Shanhua Temple'],
  'chongfusi': ['崇福寺 (朔州)', 'Chongfu Temple'],
  'yanshansi': ['岩山寺', '繁峙县'],
  'jinci': ['晋祠', 'Jinci'],
  'zhenguosi': ['镇国寺', 'Zhenguo Temple'],
  'shuanglinsi': ['双林寺', 'Shuanglin Temple'],
  'pingyao': ['平遥古城', 'Ancient City of Pingyao'],
  'xianshenlou': ['祆神楼', '介休祆神楼', '介休后土庙'],
  'wangjiadayuan': ['王家大院', 'Wang Family Compound'],
  'xuanzhongsi': ['玄中寺', 'Xuanzhong Temple'],
  'yuhuangmiao': ['府城玉皇庙', '泽州玉皇庙'],
  'tiefosi-gaoping': ['铁佛寺 (高平)', '高平市'],
  'guanyintang': ['观音堂 (长治)', '长治市'],
  'longmensi': ['龙门寺 (平顺)', '龙门寺'],
  'tiantaian': ['天台庵', '平顺县'],
  'qingliansi': ['青莲寺', '晋城市'],
  'dulesi': ['独乐寺', 'Dule Temple'],
  'longxingsi': ['隆兴寺', 'Longxing Temple'],
  'taihedian': ['太和殿', 'Hall of Supreme Harmony'],
  'qiniandian': ['祈年殿', 'Temple of Heaven'],
  'fengguosi': ['奉国寺', 'Fengguo Temple'],
  'mogaoku': ['莫高窟', 'Mogao Caves'],
  'dayanta': ['大雁塔', 'Giant Wild Goose Pagoda'],
  'shuilu-an': ['水陆庵', '蓝田县'],
  'songyuesita': ['嵩岳寺塔', 'Songyue Pagoda'],
  'kongmiao': ['曲阜孔庙', 'Temple of Confucius, Qufu'],
  'huqiuta': ['虎丘塔', '云岩寺塔', 'Tiger Hill, Suzhou'],
  'baoguosi': ['保国寺', 'Baoguo Temple'],
  'hualinsi': ['华林寺 (福州)', 'Hualin Temple (Fuzhou)'],
  'kaiyuansi-quanzhou': ['泉州开元寺', 'Kaiyuan Temple (Quanzhou)'],
  'baoensi-pingwu': ['平武报恩寺', '报恩寺 (平武)'],
  'chongshengsi': ['崇圣寺三塔', 'Three Pagodas'],
  'potala': ['布达拉宫', 'Potala Palace'],
  'yueyanglou': ['岳阳楼', 'Yueyang Tower']
};

const HEADERS = {
  'User-Agent': 'HuaxiaArchMap/1.0 (https://example.org; local heritage study)'
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJsonWithRetry(url, retries = 3) {
  for (let a = 0; a < retries; a++) {
    const res = await fetch(url, { headers: HEADERS });
    if (res.status === 429) {
      await sleep(1800 * (a + 1));
      continue;
    }
    if (!res.ok) return null;
    return res.json();
  }
  return null;
}

async function batchWikiThumbnails(lang, titles) {
  const map = new Map();
  for (let i = 0; i < titles.length; i += 25) {
    const slice = titles.slice(i, i + 25);
    const url = `https://${lang}.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(slice.join('|'))}&prop=pageimages&pithumbsize=960&redirects=1&format=json`;
    const data = await fetchJsonWithRetry(url);
    await sleep(350);
    if (!data?.query) continue;

    const redirectMap = new Map();
    for (const r of data.query.redirects || []) {
      redirectMap.set(r.to, r.from);
    }
    const normMap = new Map();
    for (const n of data.query.normalized || []) {
      normMap.set(n.to, n.from);
    }

    for (const page of Object.values(data.query.pages || {})) {
      const src = page?.thumbnail?.source;
      if (src && !src.endsWith('.svg.png')) {
        map.set(page.title, src);
        const rFrom = redirectMap.get(page.title);
        if (rFrom) {
          map.set(rFrom, src);
          const nFrom = normMap.get(rFrom);
          if (nFrom) map.set(nFrom, src);
        }
        const nDirect = normMap.get(page.title);
        if (nDirect) map.set(nDirect, src);
      }
    }
  }
  return map;
}

async function searchCommonsSingle(query) {
  const api = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrnamespace=6&gsrlimit=6&prop=imageinfo&iiprop=url|mime&iiurlwidth=960&format=json`;
  const data = await fetchJsonWithRetry(api);
  const pages = data?.query?.pages;
  if (!pages) return null;
  for (const p of Object.values(pages)) {
    const info = p?.imageinfo?.[0];
    if (info && (info.mime === 'image/jpeg' || info.mime === 'image/png' || info.mime === 'image/webp')) {
      if (!/map|locator|location|plan|diagram|logo|icon|coat/i.test(p.title)) {
        return info.thumburl || info.url;
      }
    }
  }
  return null;
}

async function downloadSequential(url, dest) {
  for (let a = 0; a < 3; a++) {
    const res = await fetch(url, { headers: HEADERS });
    if (res.status === 429) {
      await sleep(2200 * (a + 1));
      continue;
    }
    if (!res.ok) return false;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 3500) return false;
    fs.writeFileSync(dest, buf);
    return true;
  }
  return false;
}

async function main() {
  const outDir = path.resolve('public/photos');
  fs.mkdirSync(outDir, { recursive: true });

  const zhTitles = [];
  const enTitles = [];
  for (const qs of Object.values(SITE_QUERIES)) {
    for (const q of qs) {
      if (/[\u4e00-\u9fa5]/.test(q)) zhTitles.push(q);
      else enTitles.push(q);
    }
  }

  console.log('Batch querying zh.wikipedia & en.wikipedia thumbnails...');
  const zhMap = await batchWikiThumbnails('zh', [...new Set(zhTitles)]);
  const enMap = await batchWikiThumbnails('en', [...new Set(enTitles)]);

  const manifest = {};
  for (const [id, queries] of Object.entries(SITE_QUERIES)) {
    const dest = path.join(outDir, `${id}.jpg`);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 4000) {
      manifest[id] = `/photos/${id}.jpg`;
      continue;
    }

    let imgUrl = null;
    for (const q of queries) {
      imgUrl = zhMap.get(q) || enMap.get(q);
      if (imgUrl) break;
    }
    if (!imgUrl) {
      for (const q of queries) {
        await sleep(350);
        imgUrl = await searchCommonsSingle(q);
        if (imgUrl) break;
      }
    }

    if (imgUrl) {
      await sleep(320);
      const ok = await downloadSequential(imgUrl, dest);
      if (ok) {
        manifest[id] = `/photos/${id}.jpg`;
        console.log(`✓ ${id}`);
        continue;
      }
    }
    console.log(`✗ ${id}`);
  }

  fs.writeFileSync(path.resolve('src/data/photoManifest.json'), JSON.stringify(manifest, null, 2));
  console.log(`Completed: ${Object.keys(manifest).length}/${Object.keys(SITE_QUERIES).length} local photos ready.`);
}

main();

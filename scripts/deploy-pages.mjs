import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const siteDir = path.join(root, '_site');
const buildingDir = path.join(siteDir, 'building');

fs.rmSync(siteDir, { recursive: true, force: true });
fs.mkdirSync(buildingDir, { recursive: true });
fs.cpSync(path.join(root, 'dist'), buildingDir, { recursive: true });

fs.writeFileSync(path.join(siteDir, 'CNAME'), 'map.yeexianjunai.com\n');
fs.writeFileSync(path.join(siteDir, '.nojekyll'), '');
fs.writeFileSync(
  path.join(siteDir, 'index.html'),
  `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <meta http-equiv="refresh" content="0; url=./building/" />
    <title>跳转中 · 华夏营造录</title>
    <script>location.replace('./building/' + location.search + location.hash);</script>
  </head>
  <body style="background:#121110;color:#efe9df;font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0">
    <a href="./building/" style="color:#d4af73;text-decoration:none">正在进入华夏营造录 · 中国古建筑寻访舆图 →</a>
  </body>
</html>
`
);

// Use a temporary git worktree / index inside the same repo so all 32MB photo blobs are deduplicated on push!
const run = (cmd) => execSync(cmd, { cwd: root, stdio: 'inherit' });
const tmpIdx = path.join(root, '.git', 'gh-pages.index');
fs.rmSync(tmpIdx, { force: true });

const env = { ...process.env, GIT_INDEX_FILE: tmpIdx, GIT_WORK_TREE: siteDir };
execSync('git add -A', { cwd: siteDir, env, stdio: 'inherit' });
const tree = execSync('git write-tree', { cwd: root, env }).toString().trim();
const commit = execSync(`git commit-tree ${tree} -m "deploy: publish /building static site"`, {
  cwd: root,
  env,
})
  .toString()
  .trim();
fs.rmSync(tmpIdx, { force: true });

run(`git update-ref refs/heads/gh-pages ${commit}`);
run('git push -f origin gh-pages');
console.log('Successfully deployed to gh-pages branch (https://map.yeexianjunai.com/building/)');

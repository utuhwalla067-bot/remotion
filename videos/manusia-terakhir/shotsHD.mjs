// node shots.mjs [scene,scene] [0.45,0.88] -> frames of the whole video at those moments of each scene, shots/*.jpg and sheet.jpg
import {bundle} from '@remotion/bundler'; import {openBrowser, renderStill, selectComposition} from '@remotion/renderer'; import fs from 'fs'; import {execSync} from 'child_process';
const o = {browserExecutable: process.env.BROWSER_EXE ?? '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell', chromiumOptions: {gl: 'swangle'}};
const tl = JSON.parse(fs.readFileSync('src/timeline.json')), only = process.argv[2]?.split(',').filter(Boolean), ps = (process.argv[3] || '0.45,0.88').split(',').map(Number), dir = process.argv[4] ?? 'shots';
const serveUrl = await bundle({entryPoint: process.cwd() + '/src/index.tsx'}), composition = await selectComposition({serveUrl, id: 'Video', ...o}); fs.rmSync(dir, {recursive: true, force: true}); fs.mkdirSync(dir);
const jobs = tl.scenes.flatMap((s, i) => only?.length && !only.includes(s.name) ? [] : ps.map((p) => [i, p])), n = jobs.length; let bad = 0;
await Promise.all([0, 1, 2, 3].map(async () => { const b = await openBrowser('chrome', o);
  while (jobs.length) { const [i, p] = jobs.shift(), a = tl.scenes[i].start, e = tl.scenes[i + 1]?.start ?? tl.duration; try { await renderStill({serveUrl, composition, frame: Math.floor((a + (e - a) * p) * 24), scale: 1, imageFormat: 'jpeg', jpegQuality: 90, output: `${dir}/${String(i).padStart(2, '0')}-${p}.jpg`, puppeteerInstance: b, onBrowserLog: (l) => l.text.startsWith('IPFIX') && console.log(tl.scenes[i].name, l.text), ...o}); } catch (x) { bad++; console.log(tl.scenes[i].name, String(x).slice(0, 200)); } }
  await b.close({silent: true}); }));
console.log('failed', bad, 'of', n); if (n > bad) execSync(`ffmpeg -v error -y -pattern_type glob -i '${dir}/*.jpg' -vf "tile=4x${Math.ceil(n / 4)}:padding=6" -frames:v 1 ${dir}.jpg`); process.exit(0);

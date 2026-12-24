// node shots.mjs [0.35,0.85] [scene,scene] [style] -> shots/*.jpg and sheet.jpg; scenes come from the timeline
import {bundle} from '@remotion/bundler'; import {openBrowser, renderStill, selectComposition} from '@remotion/renderer'; import fs from 'fs'; import {execSync} from 'child_process';
const o = {browserExecutable: process.env.BROWSER_EXE ?? '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell', chromiumOptions: {gl: 'swangle'}};
const tl = JSON.parse(fs.readFileSync('src/timeline.json')), inputProps = {style: process.argv[4] || null}, only = process.argv[3]?.split(',').filter(Boolean);
const serveUrl = await bundle({entryPoint: process.cwd() + '/src/index.tsx'}), composition = await selectComposition({serveUrl, id: 'Short', inputProps, ...o});
fs.rmSync('shots', {recursive: true, force: true}); fs.mkdirSync('shots');
const ps = (process.argv[2] || '0.35,0.85').split(',').map(Number), jobs = tl.scenes.flatMap((s, i) => only?.length && !only.includes(s.name) ? [] : ps.map((p) => [i, p])); let bad = 0; const n = jobs.length;
await Promise.all([0, 1, 2].map(async () => { const b = await openBrowser('chrome', o);
  while (jobs.length) { const [i, p] = jobs.shift(), a = tl.scenes[i].start, e = tl.scenes[i + 1]?.start ?? tl.duration; try { await renderStill({serveUrl, composition, inputProps, frame: Math.floor((a + (e - a) * p) * 30), scale: 0.3, imageFormat: 'jpeg', output: `shots/${String(i).padStart(2, '0')}-${p}.jpg`, puppeteerInstance: b, ...o}); } catch (x) { bad++; console.log(tl.scenes[i].name, String(x).slice(0, 300)); } }
  await b.close({silent: true}); }));
console.log('failed', bad); if (!bad) execSync(`ffmpeg -v error -y -pattern_type glob -i 'shots/*.jpg' -vf "tile=${Math.min(8, n)}x${Math.ceil(n / 8)}:padding=6" -frames:v 1 sheet.jpg`); process.exit(bad ? 1 : 0);

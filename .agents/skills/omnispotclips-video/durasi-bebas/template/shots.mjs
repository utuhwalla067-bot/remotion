import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'fs';
const chromiumOptions = {gl: 'swangle'};
const exe = process.env.BROWSER_EXE ?? '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const all = [...fs.readFileSync('script.txt', 'utf8').matchAll(/^@(\w+)/gm)].map((m) => m[1]);
const names = process.argv[2] ? process.argv[2].split(',') : all;
const ps = (process.argv[3] ?? '0.45,0.88').split(',').map(Number);
const serveUrl = await bundle({entryPoint: process.cwd() + '/src/index.tsx'});
fs.rmSync('shots', {recursive: true, force: true}); fs.mkdirSync('shots');
const base = await selectComposition({serveUrl, id: 'Shot', inputProps: {name: all[0]}, browserExecutable: exe, chromiumOptions});
const full = await selectComposition({serveUrl, id: 'Video', browserExecutable: exe, chromiumOptions});
const at = (process.argv[4] ?? '').split(',').filter(Boolean).map(Number);
const jobs = at.length ? at.map((s) => ['V', s]) : names.flatMap((n) => ps.map((p) => [n, p]));
let bad = 0;
await Promise.all([0, 1, 2].map(async () => {
  const b = await openBrowser('chrome', {browserExecutable: exe, chromiumOptions});
  while (jobs.length) {
    const [name, p] = jobs.shift();
    try { if (name === 'V') { await renderStill({serveUrl, composition: full, frame: Math.round(p * 24), scale: 0.33, imageFormat: 'jpeg', output: `shots/${String(p).padStart(6, '0')}.jpg`, puppeteerInstance: b, chromiumOptions}); continue; } await renderStill({serveUrl, composition: {...base, props: {name}}, inputProps: {name}, frame: Math.round(p * 383), scale: 0.25, imageFormat: 'jpeg', output: `shots/${String(all.indexOf(name)).padStart(2, '0')}-${p}.jpg`, puppeteerInstance: b, chromiumOptions}); }
    catch (e) { bad++; console.log(name, String(e).slice(0, 300)); }
  }
  await b.close({silent: true});
}));
console.log('failed', bad); process.exit(0);

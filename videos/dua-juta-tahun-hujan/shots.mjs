import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'fs';
const exe = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const all = [...fs.readFileSync('script.txt', 'utf8').matchAll(/^@(\w+)/gm)].map((m) => m[1]);
const names = process.argv[2] ? process.argv[2].split(',') : all;
const ps = (process.argv[3] ?? '0.45,0.88').split(',').map(Number);
const serveUrl = await bundle({entryPoint: process.cwd() + '/src/index.tsx'});
fs.rmSync('shots', {recursive: true, force: true}); fs.mkdirSync('shots');
const base = await selectComposition({serveUrl, id: 'Shot', inputProps: {name: 'hook'}, browserExecutable: exe});
const jobs = names.flatMap((n) => ps.map((p) => [n, p]));
let bad = 0;
await Promise.all([0, 1, 2].map(async () => {
  const b = await openBrowser('chrome', {browserExecutable: exe});
  while (jobs.length) {
    const [name, p] = jobs.shift();
    try { await renderStill({serveUrl, composition: {...base, props: {name}}, inputProps: {name}, frame: Math.round(p * 383), scale: 0.25, imageFormat: 'jpeg', output: `shots/${String(all.indexOf(name)).padStart(2, '0')}-${p}.jpg`, puppeteerInstance: b}); }
    catch (e) { bad++; console.log(name, String(e).slice(0, 300)); }
  }
  await b.close({silent: true});
}));
console.log('failed', bad); process.exit(0);

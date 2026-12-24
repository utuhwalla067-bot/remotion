// node styles.mjs scene [0.5] -> the same scene in every look, shots/style-*.jpg
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'fs';
const chromiumOptions = {gl: 'swangle'};
const exe = process.env.BROWSER_EXE ?? '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const looks = [...fs.readFileSync('src/style.tsx', 'utf8').matchAll(/^  (\w+): \{.*paper:/gm)].map((m) => m[1]);
const names = process.argv[2].split(','), p = Number(process.argv[3] ?? 0.5);
const serveUrl = await bundle({entryPoint: process.cwd() + '/src/index.tsx'});
fs.mkdirSync('shots', {recursive: true});
const comp = await selectComposition({serveUrl, id: 'Shot', browserExecutable: exe, chromiumOptions});
const jobs = looks.flatMap((style) => names.map((name) => ({name, style})));
await Promise.all([0, 1, 2].map(async () => {
  const b = await openBrowser('chrome', {browserExecutable: exe, chromiumOptions});
  while (jobs.length) { const j = jobs.shift(), a = Date.now(); await renderStill({serveUrl, composition: {...comp, props: j}, inputProps: j, frame: Math.round(p * 383), scale: 0.5, imageFormat: 'jpeg', output: `shots/style-${looks.indexOf(j.style)}-${j.style}-${j.name}.jpg`, puppeteerInstance: b, chromiumOptions}); console.log(j.style, j.name, Date.now() - a, 'ms'); }
  await b.close({silent: true});
}));
process.exit(0);

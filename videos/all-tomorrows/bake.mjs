import fs from 'node:fs';
import {bundle} from '@remotion/bundler';
import {selectComposition, renderStill, openBrowser} from '@remotion/renderer';
import tl from './src/timeline.json' with {type: 'json'};
const POSES = 12;
const PROGRESSIVE = ['handfade', 'terraform', 'ominous', 'dyingsun', 'dawn'];
const browserExecutable = process.env.BROWSER;
fs.mkdirSync('public/baked', {recursive: true});
const serveUrl = await bundle({entryPoint: './src/index.tsx'});
const browser = await openBrowser('chrome', {browserExecutable});
const jobs = [];
const seen = new Set();
tl.scenes.forEach((s, i) => {
  if (seen.has(s.name) || (process.env.ONLY && !process.env.ONLY.split(',').includes(s.name))) return;
  seen.add(s.name);
  const dur = (tl.scenes[i + 1]?.start ?? tl.duration) - s.start;
  for (let p = 0; p < POSES; p++) {
    const t = PROGRESSIVE.includes(s.name) ? ((p + 0.5) / POSES) * dur : 2 + p / 6;
    jobs.push({name: s.name, t, output: `public/baked/${s.name}-${p}.webp`});
  }
});
console.log(jobs.length, 'poses');
let done = 0;
const worker = async () => {
  for (let j; (j = jobs.shift()); ) {
    if (!fs.existsSync(j.output)) {
      const inputProps = {name: j.name, t: j.t};
      const composition = await selectComposition({serveUrl, id: 'Art', inputProps, puppeteerInstance: browser});
      await renderStill({serveUrl, composition, inputProps, output: j.output, imageFormat: 'webp', puppeteerInstance: browser, timeoutInMilliseconds: 180000});
    }
    if (++done % 24 === 0) console.log(done, new Date().toISOString());
  }
};
await Promise.all([1, 2, 3, 4].map(worker));
await browser.close({silent: true});
console.log('done');

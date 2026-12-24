// node demo.mjs [seconds,comma] [Demo|Katalog] [scale] -> check stills of the five tools or the style catalogue
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'fs';
const exe = process.env.BROWSER_EXE ?? '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell', chromiumOptions = {gl: 'swangle'};
const serveUrl = await bundle({entryPoint: process.cwd() + '/src/index.tsx'}); fs.rmSync('shots', {recursive: true, force: true}); fs.mkdirSync('shots');
const composition = await selectComposition({serveUrl, id: process.argv[3] ?? 'Demo', browserExecutable: exe, chromiumOptions});
const jobs = (process.argv[2] ?? '0.2,1.6,2.4,3.8,4.6,5.7,6.2,7.7,8.6,9.5,10,11.7,12.4,13.6,14.6,15.8,16.4,17.6,18.6,19.8').split(',').map(Number);
await Promise.all([0, 1, 2].map(async () => { const b = await openBrowser('chrome', {browserExecutable: exe, chromiumOptions});
  while (jobs.length) { const s = jobs.shift(), a = Date.now(); try { await renderStill({serveUrl, composition, frame: Math.round(s * 24), scale: Number(process.argv[4] ?? 0.33), imageFormat: 'jpeg', output: `shots/${String(s.toFixed(1)).padStart(5, '0')}.jpg`, puppeteerInstance: b, chromiumOptions, timeoutInMilliseconds: 60000}); console.log(s, Date.now() - a, 'ms'); } catch (e) { console.log('FAIL', s, String(e.stack ?? e).slice(0, 400)); } } await b.close({silent: true}); }));
process.exit(0);

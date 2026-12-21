import {bundle} from '@remotion/bundler';
import {selectComposition, renderStill} from '@remotion/renderer';
import tl from './src/timeline.json' with {type:'json'};
const serveUrl = await bundle({entryPoint: './src/index.tsx'});
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const composition = await selectComposition({serveUrl, id: 'Video', browserExecutable});
const seen = new Set();
const only = process.argv[2]?.split(',');
for (const s of tl.scenes) { if (only && !only.includes(s.name)) continue;
  if (seen.has(s.name)) continue; seen.add(s.name);
  await renderStill({serveUrl, composition, browserExecutable, frame: Math.round((s.start + 4.5) * 24), output: 'stills/' + String(seen.size).padStart(2,'0') + '.png', scale: 0.25});
}

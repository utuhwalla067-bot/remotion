// node satu.mjs out.jpg sec,sec -> full-size frames side by side
import {bundle} from '@remotion/bundler'; import {renderStill, selectComposition} from '@remotion/renderer'; import {execSync} from 'child_process';
const o = {browserExecutable: '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell', chromiumOptions: {gl: 'swangle'}};
const serveUrl = await bundle({entryPoint: process.cwd() + '/src/index.tsx'}), composition = await selectComposition({serveUrl, id: 'Video', ...o}), T = process.argv[3].split(',').map(Number);
await Promise.all(T.map((t, i) => renderStill({serveUrl, composition, frame: Math.round(t * 24), scale: 0.6, imageFormat: 'jpeg', output: `sat${i}.jpg`, ...o})));
execSync(`ffmpeg -v error -y ${T.map((_, i) => `-i sat${i}.jpg`).join(' ')} -filter_complex vstack=inputs=${T.length} ${process.argv[2]}`); process.exit(0);

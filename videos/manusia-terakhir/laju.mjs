// ms per frame: node laju.mjs [first frame] [concurrency]
import {renderFrames, selectComposition} from '@remotion/renderer';
const o = {browserExecutable: process.env.BROWSER_EXE ?? '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell', chromiumOptions: {gl: process.env.GL ?? 'swangle'}}, serveUrl = process.cwd() + '/build', c = await selectComposition({serveUrl, id: 'Video', ...o}), f = +process.argv[2], N = +(process.argv[3] ?? 1); let t0, t1, n = 0;
await renderFrames({serveUrl, composition: c, inputProps: {}, frameRange: [f, f + 19 + 4 * N], concurrency: N, imageFormat: 'jpeg', jpegQuality: 92, outputDir: null, onStart: () => {}, onFrameUpdate: () => { n++; if (n === 4 * N) t0 = Date.now(); t1 = Date.now(); }, onFrameBuffer: () => {}, ...o});
console.log(f, 'x' + N, Math.round((t1 - t0) / (n - 4 * N)), 'ms/frame'); process.exit(0);

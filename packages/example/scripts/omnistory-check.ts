/**
 * Pemeriksaan sebelum render OmniStory.
 *   bun packages/example/scripts/omnistory-check.ts out/omnistory-props.json
 * Keluar dengan kode 1 kalau ada ERROR. WARN tidak menggagalkan, tapi harus dibaca.
 */
import {existsSync, readFileSync} from 'node:fs';
import path from 'node:path';
import {
	OMNI_FPS,
	computeSceneDurations,
	omniStorySchema,
} from '../src/OmniStory/schema';

const file = process.argv[2];
if (!file) {
	console.error('Pemakaian: omnistory-check.ts <props.json>');
	process.exit(1);
}

const parsed = omniStorySchema.safeParse(JSON.parse(readFileSync(file, 'utf8')));
if (!parsed.success) {
	console.error('ERROR schema tidak valid:');
	for (const issue of parsed.error.issues) {
		console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
	}

	process.exit(1);
}

const props = parsed.data;
const errors: string[] = [];
const warns: string[] = [];
const publicDir = path.resolve(import.meta.dirname, '../public');

const exists = (src: string | null) =>
	src === null || src.startsWith('http') || existsSync(path.join(publicDir, src));

if (!exists(props.musicSrc)) errors.push(`musicSrc tidak ada di public/: ${props.musicSrc}`);

const durations = computeSceneDurations(props);
const total = durations.reduce((a, b) => a + b, 0);
let cursor = 0;

console.log(`Dunia: ${props.world} | tema: ${props.theme} | channel: ${props.channel}`);
console.log(`Musik: ${props.musicSrc ?? '(tidak ada)'}\n`);

props.scenes.forEach((scene, i) => {
	const words = scene.text.trim().split(/\s+/).filter(Boolean).length;
	const sec = (durations[i] / OMNI_FPS).toFixed(1);
	console.log(
		`#${i + 1} ${(cursor / OMNI_FPS).toFixed(1).padStart(5)}s +${sec.padStart(4)}s  ${scene.speaker.padEnd(4)} ${scene.camera.padEnd(8)} ${(scene.world ?? props.world).padEnd(7)} "${scene.text}"`,
	);
	cursor += durations[i];

	if (scene.speaker !== 'none' && words === 0) errors.push(`Scene ${i + 1}: pembicara ada tapi teks kosong`);
	if (words > 16) warns.push(`Scene ${i + 1}: ${words} kata, terlalu panjang untuk satu caption (maks ~12)`);
	if (!exists(scene.voiceSrc)) errors.push(`Scene ${i + 1}: voiceSrc tidak ada: ${scene.voiceSrc}`);
	for (const fx of scene.sfx) {
		if (!exists(fx.src)) errors.push(`Scene ${i + 1}: sfx tidak ada: ${fx.src}`);
		if (fx.atFrame >= durations[i]) warns.push(`Scene ${i + 1}: sfx ${fx.src} jatuh di luar scene (frame ${fx.atFrame})`);
	}

	if (i > 0 && scene.camera === props.scenes[i - 1].camera) {
		warns.push(`Scene ${i + 1}: kamera sama dengan scene sebelumnya (${scene.camera}), variasikan`);
	}
});

console.log(`\nTotal: ${(total / OMNI_FPS).toFixed(1)} detik (${total} frame)`);

if (durations[0] > 4.5 * OMNI_FPS) warns.push('Scene 1 lebih dari 4,5 detik: hook terlalu lambat');
if (props.scenes[0].camera === 'wide' && props.scenes[0].speaker === 'none') warns.push('Pembuka tanpa tokoh bicara dan kamera wide: kurang menarik perhatian');
if (props.scenes.filter((s) => s.speaker !== 'none').length < 2) warns.push('Kurang dialog: minimal 2 scene berbicara');
if (new Set(props.scenes.map((s) => s.camera)).size < 3) warns.push('Variasi kamera kurang: pakai minimal 3 jenis shot');
if (total / OMNI_FPS > 90) warns.push('Lebih dari 90 detik: kurang cocok untuk Reels/Shorts/TikTok');
if (total / OMNI_FPS < 12) warns.push('Kurang dari 12 detik: terlalu singkat untuk bercerita');
if (props.scenes.some((s) => s.voiceSrc) && props.scenes.some((s) => s.speaker !== 'none' && !s.voiceSrc)) {
	warns.push('Sebagian scene bicara tidak punya voice over: suara tidak konsisten');
}
if (!props.musicSrc) warns.push('Tanpa musik latar');
if (props.bottomSafe < 300) warns.push('bottomSafe < 300: caption bisa tertutup UI platform');

for (const e of errors) console.error(`ERROR ${e}`);
for (const w of warns) console.warn(`WARN  ${w}`);
if (errors.length === 0 && warns.length === 0) console.log('OK: semua pemeriksaan lolos');
process.exit(errors.length > 0 ? 1 : 0);

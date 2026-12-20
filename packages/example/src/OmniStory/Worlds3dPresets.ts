import type {WorldSpec3d} from './schema';

const p = (m: string, x: number, z: number, s = 1, ry = 0) => ({m, x, z, s, ry});
const sc = (m: string, count: number, x: [number, number], z: [number, number], s: [number, number], seed: number) => ({m, count, x, z, s, seed});

/**
 * Preset dunia 3D generik. Untuk cerita nyata, buat spesifikasi khusus cerita
 * (props.worlds3d) dengan model Sculta sendiri, jangan hanya memakai preset.
 */
export const presets3d: Record<string, WorldSpec3d> = {
	sawah: {
		models: ['palm', 'house', 'papaya', 'logb', 'rock'],
		sky: null,
		ground: 'dirt',
		road: false,
		sea: false,
		grass: {density: 1, tip: null, base: null},
		smoke: [],
		props: [p('house', -15, -12, 1.4, 0.5), p('house', 30, -46, 1.4, -0.4), p('papaya', -7, -4, 1.3), p('papaya', 7.5, -5.5, 1.5), p('papaya', 14, -3, 1.2), p('papaya', -20, -4, 1.4), p('papaya', 1, -14, 1.5), p('papaya', 18, -17, 1.6), p('logb', -3, -3.5, 1, 0.1), p('rock', 5, -1.5, 0.35), p('papaya', 9, 5, 1.5)],
		scatter: [sc('palm', 22, [-70, 70], [-110, -40], [0.8, 1.5], 1), sc('palm', 6, [-26, 26], [-28, -22], [0.8, 1.2], 2)],
	},
	kota: {
		models: ['bld', 'b_wide', 'tower', 'lamp', 'car', 'trcone', 'dump', 'zombie/shop', 'zombie/sign', 'zombie/tlight', 'bush'],
		sky: null,
		ground: 'asphalt',
		road: true,
		sea: false,
		grass: {density: 0.1, tip: null, base: null},
		smoke: [],
		props: [
			...[-26, -17, -8, 1, 10, 19, 28].map((x, i) => p('zombie/shop', x, -13, 1.3 + (i % 2) * 0.1)),
			p('car', -12, -7, 1.15, 0.2),
			p('car', 8, -8, 1.15, 2.9),
			p('lamp', -20, -5.5),
			p('lamp', -3, -5.5),
			p('lamp', 14, -5.5),
			p('zombie/tlight', 22, -5.5),
			p('zombie/sign', -15, -5),
			p('dump', 18, -7, 1.2),
			p('trcone', 6, 6.5, 1.5),
		],
		scatter: [sc('b_wide', 8, [-50, 50], [-30, -24], [1.4, 2], 3), sc('bld', 10, [-60, 60], [-50, -36], [1.5, 2.4], 4), sc('tower', 8, [-70, 70], [-120, -70], [1.8, 3], 5), sc('trcone', 4, [-12, 12], [-4, -2], [1, 1.3], 6)],
	},
	hutan: {
		models: ['pine', 'rock', 'mush', 'gmush', 'logb', 'bush'],
		sky: null,
		ground: 'grass',
		road: false,
		sea: false,
		grass: {density: 0.6, tip: null, base: null},
		smoke: [],
		props: [p('logb', 1.5, -3, 1.4, 0.15), p('logb', -8, -4.5, 1.2, -0.3), p('bush', -7.5, 6, 1.8), p('gmush', 7, 5.5, 2)],
		scatter: [sc('pine', 30, [-50, 50], [-80, -10], [1.3, 2.7], 11), sc('pine', 10, [-24, 24], [-12, -9], [1.3, 2], 12), sc('rock', 10, [-14, 14], [-16, -2], [0.35, 0.95], 13), sc('bush', 9, [-15, 15], [-14, -4], [0.7, 1.3], 14), sc('mush', 9, [-9, 9], [-7, -1.5], [0.5, 1.3], 15), sc('gmush', 4, [-9, 9], [-7, -1.5], [0.5, 1.3], 16)],
	},
	pantai: {
		models: ['palm', 'boat', 'umb', 'crate', 'rock'],
		sky: null,
		ground: 'sand',
		road: false,
		sea: true,
		grass: {density: 0.08, tip: '#d9d083', base: '#7a8a3a'},
		smoke: [],
		props: [p('boat', 11, -9, 1.2, 0.35), p('boat', -20, -14, 1, -0.2), p('umb', -9, -4, 1.3, 0.3), p('umb', 6, -6, 1.2), p('crate', -3, -4.5, 0.9), p('crate', 3.5, -5.5, 0.9, 1), p('palm', -10, 6, 1.1), p('crate', 8, 7, 1.2)],
		scatter: [sc('palm', 12, [-30, 40], [-24, -6], [1, 1.6], 21), sc('rock', 8, [-22, 22], [-13, -3], [0.3, 0.8], 22)],
	},
	rumah: {
		models: ['house', 'fence', 'papaya', 'crate', 'lamp', 'bush', 'palm'],
		sky: null,
		ground: 'dirt',
		road: false,
		sea: false,
		grass: {density: 0.8, tip: null, base: null},
		smoke: [],
		props: [p('house', -10, -9, 2, 0.35), p('house', 22, -20, 1.6, -0.5), ...new Array(9).fill(0).map((_, i) => p('fence', -26 + i * 5.2, -4.6, 1.2)), p('papaya', 5, -7, 1.4), p('papaya', 14, -10, 1.5), p('crate', 3, -5.5), p('lamp', 9, -6), p('bush', -4, -5.2), p('bush', 13, -5.8, 1.1), p('bush', -7.5, 6.5, 1.8)],
		scatter: [sc('palm', 10, [-40, 40], [-90, -40], [0.8, 1.3], 31)],
	},
	angkasa: {
		models: ['rocket', 'antenna', 'crystal', 'rock', 'crate'],
		sky: 'space',
		ground: 'regolith',
		road: false,
		sea: false,
		grass: null,
		smoke: [],
		props: [p('rocket', 14, -12, 2.2), p('rocket', -24, -30, 3, 0.4), p('crate', 3, -4.5, 1.1), p('crystal', -8, 7, 1.8), p('crystal', 9, 8, 2.2)],
		scatter: [sc('antenna', 5, [-22, 22], [-14, -9], [1.4, 1.8], 41), sc('crystal', 14, [-20, 20], [-28, -3], [0.7, 1.9], 42), sc('rock', 12, [-26, 26], [-32, -2], [0.4, 1.4], 43)],
	},
};

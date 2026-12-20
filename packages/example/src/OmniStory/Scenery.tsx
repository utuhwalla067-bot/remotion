import React, {useMemo} from 'react';
import type {OmniStoryProps} from './schema';

export type Camera = {s: number; fx: number; fy: number};

const TAU = Math.PI * 2;

const palettes = {
	day: {
		skyTop: '#6fb1ee',
		skyBottom: '#e3f2fc',
		cloud: '#ffffff',
		glow: 'rgba(255,255,255,0.75)',
		fieldA: '#6fae3c',
		fieldB: '#4f9030',
		fieldFar: '#8cbf5a',
		dirtA: '#c29866',
		dirtB: '#a97d4e',
		grass: '#5fa23a',
		grassDark: '#3f7d28',
		roof: '#d8602b',
		wall: '#6b5a4c',
		tint: 'rgba(255,255,255,0)',
	},
	sunset: {
		skyTop: '#3d3f8f',
		skyBottom: '#f8a860',
		cloud: '#ffd2a6',
		glow: 'rgba(255,214,150,0.85)',
		fieldA: '#4f8a38',
		fieldB: '#3a6e2c',
		fieldFar: '#6a9a4e',
		dirtA: '#a9794f',
		dirtB: '#8d6340',
		grass: '#4a8a33',
		grassDark: '#2f5f22',
		roof: '#c24f27',
		wall: '#5a4a44',
		tint: 'rgba(255,120,40,0.12)',
	},
} as const;

// Pseudo-random yang deterministik, supaya render selalu sama
const rand = (seed: number) => {
	const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};

const layerTransform = (cam: Camera, depth: number) => {
	const sd = 1 + (cam.s - 1) * depth;
	const px = 540 + (cam.fx - 540) * depth;
	const py = 960 + (cam.fy - 960) * depth;
	return `translate(540 960) scale(${sd}) translate(${-px} ${-py})`;
};

const Palm: React.FC<{
	x: number;
	base: number;
	h: number;
	phase: number;
	t: number;
	total: number;
	frond: string;
}> = ({x, base, h, phase, t, total, frond}) => {
	const sway = Math.sin((t / total) * TAU * 2 + phase) * 5;
	const topX = x + sway * 1.6;
	const topY = base - h;
	const fronds = [];
	for (let i = 0; i < 9; i++) {
		const a = (i / 9) * TAU + phase;
		const len = h * 0.42;
		const droop = 0.55;
		const ex = topX + Math.cos(a) * len;
		const ey = topY + Math.sin(a) * len * 0.35 + len * droop * (Math.sin(a) > 0 ? 0.5 : 0.9);
		const cx = topX + Math.cos(a) * len * 0.55;
		const cy = topY - len * 0.28 + Math.sin(a) * len * 0.1;
		fronds.push(
			<path
				key={i}
				d={`M ${topX} ${topY} Q ${cx} ${cy} ${ex} ${ey}`}
				stroke={frond}
				strokeWidth={h * 0.028}
				strokeLinecap="round"
				fill="none"
			/>,
		);
	}

	return (
		<g>
			<path
				d={`M ${x - h * 0.02} ${base} Q ${x + sway * 0.4} ${base - h * 0.5} ${topX} ${topY}`}
				stroke="#8a6b4d"
				strokeWidth={h * 0.035}
				strokeLinecap="round"
				fill="none"
			/>
			{fronds}
		</g>
	);
};

const Papaya: React.FC<{
	x: number;
	base: number;
	h: number;
	t: number;
	total: number;
	phase: number;
}> = ({x, base, h, t, total, phase}) => {
	const sway = Math.sin((t / total) * TAU * 3 + phase) * 3;
	const topX = x + sway;
	const topY = base - h;
	return (
		<g>
			<path
				d={`M ${x} ${base} L ${topX} ${topY}`}
				stroke="#a9aa8a"
				strokeWidth={h * 0.06}
				strokeLinecap="round"
			/>
			{[-1, -0.55, 0, 0.55, 1].map((k) => (
				<g key={k}>
					<path
						d={`M ${topX} ${topY} Q ${topX + k * h * 0.28} ${topY - h * 0.18} ${topX + k * h * 0.4} ${topY + h * 0.05}`}
						stroke="#2c6a3a"
						strokeWidth={h * 0.02}
						fill="none"
						strokeLinecap="round"
					/>
					<ellipse
						cx={topX + k * h * 0.38}
						cy={topY + h * 0.02}
						rx={h * 0.13}
						ry={h * 0.05}
						fill="#3a8a48"
						transform={`rotate(${k * 18} ${topX + k * h * 0.38} ${topY + h * 0.02})`}
					/>
				</g>
			))}
			{[-0.03, 0.03, 0].map((k, i) => (
				<ellipse
					key={i}
					cx={topX + k * h}
					cy={topY + h * (0.08 + i * 0.03)}
					rx={h * 0.03}
					ry={h * 0.05}
					fill="#f0a22e"
				/>
			))}
		</g>
	);
};

const House: React.FC<{x: number; base: number; w: number; roof: string; wall: string}> = ({
	x,
	base,
	w,
	roof,
	wall,
}) => (
	<g>
		<rect x={x} y={base - w * 0.5} width={w} height={w * 0.8} fill={wall} />
		<polygon
			points={`${x - w * 0.1},${base - w * 0.5} ${x + w * 0.5},${base - w * 0.9} ${x + w * 1.1},${base - w * 0.5}`}
			fill={roof}
		/>
		<rect x={x + w * 0.4} y={base - w * 0.25} width={w * 0.2} height={w * 0.5} fill="rgba(0,0,0,0.35)" />
	</g>
);

export const Scenery: React.FC<{
	theme: OmniStoryProps['theme'];
	camera: Camera;
	t: number;
	total: number;
}> = ({theme, camera, t, total}) => {
	const p = palettes[theme];
	const progress = t / total;

	// Semua gerakan latar memakai kelipatan bulat dari `total`,
	// jadi frame terakhir menyambung mulus ke frame pertama.
	const clouds = useMemo(
		() =>
			[0, 1, 2, 3, 4].map((i) => ({
				base: rand(i + 1) * 1680,
				y: 170 + rand(i + 9) * 430,
				size: 0.8 + rand(i + 20) * 0.9,
				laps: i % 2 === 0 ? 1 : 2,
			})),
		[],
	);

	const rows = useMemo(
		() =>
			new Array(26).fill(0).map((_, i) => ({
				y: 970 + i * 14 + i * i * 0.9,
				seedX: rand(i + 300),
			})),
		[],
	);

	return (
		<svg
			width={1080}
			height={1920}
			viewBox="0 0 1080 1920"
			style={{position: 'absolute', inset: 0}}
		>
			<defs>
				<linearGradient id="omni-sky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={p.skyTop} />
					<stop offset="1" stopColor={p.skyBottom} />
				</linearGradient>
				<linearGradient id="omni-dirt" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={p.dirtA} />
					<stop offset="1" stopColor={p.dirtB} />
				</linearGradient>
				<linearGradient id="omni-field" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={p.fieldFar} />
					<stop offset="0.25" stopColor={p.fieldA} />
					<stop offset="1" stopColor={p.fieldB} />
				</linearGradient>
				<filter id="omni-blur-fg" x="-10%" y="-10%" width="120%" height="120%">
					<feGaussianBlur stdDeviation="7" />
				</filter>
				<filter id="omni-blur-far" x="-10%" y="-10%" width="120%" height="120%">
					<feGaussianBlur stdDeviation="1.6" />
				</filter>
			</defs>

			{/* Langit */}
			<g transform={layerTransform(camera, 0)}>
				<rect x={-800} y={-1200} width={2700} height={3400} fill="url(#omni-sky)" />
				<circle cx={820} cy={330} r={260} fill={p.glow} opacity={0.55} />
				<circle cx={820} cy={330} r={110} fill="#fffbe6" opacity={0.9} />
			</g>

			{/* Awan */}
			<g transform={layerTransform(camera, 0.08)} opacity={0.95}>
				{clouds.map((c, i) => {
					const x = ((((c.base + 1680 * c.laps * progress) % 1680) + 1680) % 1680) - 300;
					return (
						<g key={i} transform={`translate(${x} ${c.y}) scale(${c.size})`}>
							<ellipse cx={0} cy={0} rx={140} ry={52} fill={p.cloud} />
							<ellipse cx={-70} cy={-28} rx={80} ry={50} fill={p.cloud} />
							<ellipse cx={50} cy={-42} rx={96} ry={62} fill={p.cloud} />
						</g>
					);
				})}
			</g>

			{/* Pohon kelapa & rumah jauh */}
			<g transform={layerTransform(camera, 0.28)} filter="url(#omni-blur-far)">
				<Palm x={120} base={1010} h={520} phase={0.3} t={t} total={total} frond="#2f6f4b" />
				<Palm x={930} base={1010} h={640} phase={1.7} t={t} total={total} frond="#2a6544" />
				<Palm x={560} base={1010} h={380} phase={2.6} t={t} total={total} frond="#357a52" />
				<House x={250} base={1010} w={190} roof={p.roof} wall={p.wall} />
				<House x={700} base={1010} w={150} roof={p.roof} wall={p.wall} />
			</g>

			{/* Sawah */}
			<g transform={layerTransform(camera, 0.55)}>
				<rect x={-800} y={960} width={2700} height={1700} fill="url(#omni-field)" />
				{rows.map((r, i) => (
					<rect
						key={i}
						x={-800}
						y={r.y}
						width={2700}
						height={4 + i * 0.5}
						fill={p.grassDark}
						opacity={0.35}
					/>
				))}
				<Papaya x={160} base={1120} h={300} t={t} total={total} phase={0.5} />
				<Papaya x={900} base={1140} h={340} t={t} total={total} phase={2.1} />
			</g>

			{/* Tanah tempat karakter berpijak */}
			<g transform={layerTransform(camera, 1)}>
				<rect x={-800} y={1270} width={2700} height={1100} fill="url(#omni-dirt)" />
				{new Array(36).fill(0).map((_, i) => (
					<ellipse
						key={i}
						cx={-200 + rand(i + 400) * 1500}
						cy={1300 + rand(i + 440) * 250}
						rx={6 + rand(i + 470) * 10}
						ry={3 + rand(i + 500) * 4}
						fill="rgba(0,0,0,0.12)"
					/>
				))}
			</g>
		</svg>
	);
};

/** Rumput depan yang blur. Digambar setelah karakter supaya terasa ada kedalaman. */
export const ForegroundGrass: React.FC<{
	theme: OmniStoryProps['theme'];
	camera: Camera;
	t: number;
	total: number;
}> = ({theme, camera, t, total}) => {
	const p = palettes[theme];
	const progress = t / total;
	const blades = useMemo(
		() =>
			new Array(70).fill(0).map((_, i) => ({
				x: -250 + rand(i + 700) * 1580,
				h: 260 + rand(i + 740) * 300,
				lean: (rand(i + 780) - 0.5) * 120,
				w: 14 + rand(i + 820) * 22,
				k: 2 + (i % 3),
				phase: rand(i + 860) * TAU,
				dark: rand(i + 900) > 0.5,
			})),
		[],
	);

	return (
		<svg
			width={1080}
			height={1920}
			viewBox="0 0 1080 1920"
			style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
		>
			<defs>
				<filter id="omni-blur-fg2" x="-10%" y="-10%" width="120%" height="120%">
					<feGaussianBlur stdDeviation="8" />
				</filter>
			</defs>
			<g transform={layerTransform(camera, 1.45)} filter="url(#omni-blur-fg2)">
				<rect x={-800} y={1900} width={2700} height={900} fill={p.grassDark} />
				{blades.map((b, i) => {
					const sway = Math.sin(progress * TAU * b.k + b.phase) * 22;
					const baseY = 1960;
					const tipX = b.x + b.lean + sway;
					const tipY = baseY - b.h;
					return (
						<path
							key={i}
							d={`M ${b.x - b.w} ${baseY} Q ${b.x + sway * 0.3} ${baseY - b.h * 0.55} ${tipX} ${tipY} Q ${b.x + b.w * 0.4 + sway * 0.3} ${baseY - b.h * 0.5} ${b.x + b.w} ${baseY} Z`}
							fill={b.dark ? p.grassDark : p.grass}
						/>
					);
				})}
			</g>
			<rect width={1080} height={1920} fill={p.tint} />
		</svg>
	);
};

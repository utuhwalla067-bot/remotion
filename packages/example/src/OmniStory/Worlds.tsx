import React from 'react';

/**
 * Dunia-dunia untuk OmniStory. Setiap dunia mengembalikan layer berlapis
 * (jauh -> dekat) yang dipasang paralaks oleh <Scenery>. Semua animasi
 * memakai kelipatan bulat dari durasi video, jadi loop selalu menyambung.
 */

export const TAU = Math.PI * 2;

export const rand = (seed: number) => {
	const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};

export type WorldName =
	| 'sawah'
	| 'kota'
	| 'pantai'
	| 'hutan'
	| 'rumah'
	| 'angkasa';

export type ThemeName = 'day' | 'sunset' | 'night';

export type WorldCtx = {
	t: number;
	total: number;
	progress: number;
	theme: ThemeName;
};

export type WorldLayer = {
	depth: number;
	blur?: number;
	node: React.ReactNode;
};

export type WorldDef = {
	layers: (ctx: WorldCtx) => WorldLayer[];
	/** Layer di depan karakter (blur, depth of field) */
	foreground: (ctx: WorldCtx) => React.ReactNode;
};

/** Posisi berulang: bergeser `laps` kali panjang `span` selama satu video */
const lap = (base: number, laps: number, span: number, progress: number) =>
	((((base + span * laps * progress) % span) + span) % span);

const wave = (progress: number, k: number, phase = 0) =>
	Math.sin(progress * TAU * k + phase);

export const skyColors: Record<ThemeName, [string, string]> = {
	day: ['#6fb1ee', '#e3f2fc'],
	sunset: ['#3d3f8f', '#f8a860'],
	night: ['#070b2a', '#27346b'],
};

export const themeTint: Record<ThemeName, string> = {
	day: 'rgba(255,255,255,0)',
	sunset: 'rgba(255,120,40,0.12)',
	night: 'rgba(8,16,70,0.42)',
};

const Cloud: React.FC<{x: number; y: number; s: number; c: string}> = ({
	x,
	y,
	s,
	c,
}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<ellipse cx={0} cy={0} rx={140} ry={52} fill={c} />
		<ellipse cx={-70} cy={-28} rx={80} ry={50} fill={c} />
		<ellipse cx={50} cy={-42} rx={96} ry={62} fill={c} />
	</g>
);

const Bird: React.FC<{x: number; y: number; s: number; flap: number; c: string}> = ({
	x,
	y,
	s,
	flap,
	c,
}) => (
	<path
		d={`M ${x - 26 * s} ${y - flap * 12 * s} Q ${x - 10 * s} ${y - 14 * s} ${x} ${y} Q ${x + 10 * s} ${y - 14 * s} ${x + 26 * s} ${y - flap * 12 * s}`}
		stroke={c}
		strokeWidth={4 * s}
		strokeLinecap="round"
		fill="none"
	/>
);

const Sky: React.FC<{theme: ThemeName; sun?: boolean; stars?: boolean}> = ({
	theme,
	sun = true,
	stars = true,
}) => {
	const [top, bottom] = skyColors[theme];
	return (
		<g>
			<rect x={-800} y={-1200} width={2700} height={3400} fill={top} />
			<rect x={-800} y={300} width={2700} height={900} fill={bottom} opacity={0.85} />
			<rect x={-800} y={-200} width={2700} height={700} fill={top} opacity={0.5} />
			{theme === 'night' && stars
				? new Array(60).fill(0).map((_, i) => (
						<circle
							key={i}
							cx={-100 + rand(i + 3) * 1280}
							cy={-100 + rand(i + 33) * 1000}
							r={1.5 + rand(i + 63) * 2.8}
							fill="#fff"
							opacity={0.5 + rand(i + 93) * 0.5}
						/>
					))
				: null}
			{sun ? (
				theme === 'night' ? (
					<g>
						<circle cx={820} cy={300} r={170} fill="rgba(255,255,230,0.14)" />
						<circle cx={820} cy={300} r={78} fill="#fdf6d8" />
						<circle cx={795} cy={285} r={14} fill="#e5dcb5" />
						<circle cx={845} cy={320} r={10} fill="#e5dcb5" />
					</g>
				) : (
					<g>
						<circle cx={820} cy={330} r={260} fill="rgba(255,255,255,0.45)" opacity={0.6} />
						<circle cx={820} cy={330} r={110} fill="#fffbe6" opacity={0.95} />
					</g>
				)
			) : null}
		</g>
	);
};

const cloudColor = (theme: ThemeName) =>
	theme === 'day' ? '#ffffff' : theme === 'sunset' ? '#ffd2a6' : '#4a5a98';

const Clouds: React.FC<{ctx: WorldCtx; n?: number; y0?: number}> = ({
	ctx,
	n = 6,
	y0 = 150,
}) => (
	<g opacity={0.95}>
		{new Array(n).fill(0).map((_, i) => (
			<Cloud
				key={i}
				x={lap(rand(i + 1) * 1680, i % 2 === 0 ? 1 : 2, 1680, ctx.progress) - 300}
				y={y0 + rand(i + 9) * 430}
				s={0.7 + rand(i + 20) * 0.9}
				c={cloudColor(ctx.theme)}
			/>
		))}
	</g>
);

const Flock: React.FC<{ctx: WorldCtx; n: number; y: number; c?: string}> = ({
	ctx,
	n,
	y,
	c = '#2a3342',
}) => (
	<g>
		{new Array(n).fill(0).map((_, i) => (
			<Bird
				key={i}
				x={lap(rand(i + 400) * 1500, 1, 1500, ctx.progress) - 200}
				y={y + rand(i + 440) * 260 + wave(ctx.progress, 2, i) * 12}
				s={0.7 + rand(i + 470) * 0.7}
				flap={wave(ctx.progress, 40, i * 1.3)}
				c={c}
			/>
		))}
	</g>
);

const Particles: React.FC<{
	ctx: WorldCtx;
	n: number;
	color: string;
	r: number;
	y0: number;
	y1: number;
	drift?: number;
	glow?: boolean;
}> = ({ctx, n, color, r, y0, y1, drift = 1, glow}) => (
	<g>
		{new Array(n).fill(0).map((_, i) => {
			const x =
				lap(rand(i + 600) * 1600, drift, 1600, ctx.progress) - 260 + wave(ctx.progress, 3, i) * 18;
			const y = y0 + rand(i + 640) * (y1 - y0) + wave(ctx.progress, 2 + (i % 3), i) * 22;
			const tw = glow ? 0.35 + 0.65 * Math.abs(wave(ctx.progress, 6 + (i % 4), i)) : 0.85;
			return (
				<circle
					key={i}
					cx={x}
					cy={y}
					r={r * (0.6 + rand(i + 680))}
					fill={color}
					opacity={tw}
				/>
			);
		})}
	</g>
);

const Tuft: React.FC<{x: number; y: number; h: number; c: string; sway: number}> = ({
	x,
	y,
	h,
	c,
	sway,
}) => (
	<g stroke={c} strokeWidth={5} strokeLinecap="round" fill="none">
		{[-14, -6, 0, 7, 15].map((dx, i) => (
			<path
				key={i}
				d={`M ${x + dx} ${y} Q ${x + dx + sway * 0.3} ${y - h * 0.6} ${x + dx * 1.8 + sway} ${y - h * (0.8 + (i % 2) * 0.2)}`}
			/>
		))}
	</g>
);

/** ------------------------------ SAWAH ------------------------------ */

const Palm: React.FC<{
	x: number;
	base: number;
	h: number;
	phase: number;
	progress: number;
	frond: string;
}> = ({x, base, h, phase, progress, frond}) => {
	const sway = wave(progress, 2, phase) * 5;
	const topX = x + sway * 1.6;
	const topY = base - h;
	return (
		<g>
			<path
				d={`M ${x - h * 0.02} ${base} Q ${x + sway * 0.4} ${base - h * 0.5} ${topX} ${topY}`}
				stroke="#8a6b4d"
				strokeWidth={h * 0.035}
				strokeLinecap="round"
				fill="none"
			/>
			{new Array(9).fill(0).map((_, i) => {
				const a = (i / 9) * TAU + phase;
				const len = h * 0.42;
				const ex = topX + Math.cos(a) * len;
				const ey = topY + Math.sin(a) * len * 0.35 + len * 0.55 * (Math.sin(a) > 0 ? 0.5 : 0.9);
				const cx = topX + Math.cos(a) * len * 0.55;
				const cy = topY - len * 0.28 + Math.sin(a) * len * 0.1;
				return (
					<path
						key={i}
						d={`M ${topX} ${topY} Q ${cx} ${cy} ${ex} ${ey}`}
						stroke={frond}
						strokeWidth={h * 0.028}
						strokeLinecap="round"
						fill="none"
					/>
				);
			})}
		</g>
	);
};

const Papaya: React.FC<{x: number; base: number; h: number; progress: number; phase: number}> = ({
	x,
	base,
	h,
	progress,
	phase,
}) => {
	const sway = wave(progress, 3, phase) * 3;
	const topX = x + sway;
	const topY = base - h;
	return (
		<g>
			<path d={`M ${x} ${base} L ${topX} ${topY}`} stroke="#a9aa8a" strokeWidth={h * 0.06} strokeLinecap="round" />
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
				<ellipse key={i} cx={topX + k * h} cy={topY + h * (0.08 + i * 0.03)} rx={h * 0.03} ry={h * 0.05} fill="#f0a22e" />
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
		<polygon points={`${x - w * 0.1},${base - w * 0.5} ${x + w * 0.5},${base - w * 0.9} ${x + w * 1.1},${base - w * 0.5}`} fill={roof} />
		<rect x={x + w * 0.4} y={base - w * 0.25} width={w * 0.2} height={w * 0.5} fill="rgba(0,0,0,0.35)" />
	</g>
);

const Scarecrow: React.FC<{x: number; y: number; progress: number}> = ({x, y, progress}) => (
	<g transform={`translate(${x} ${y}) rotate(${wave(progress, 3) * 3} 0 0)`}>
		<rect x={-4} y={-200} width={8} height={200} fill="#7a5a36" />
		<rect x={-70} y={-150} width={140} height={8} fill="#7a5a36" />
		<circle cx={0} cy={-220} r={28} fill="#e6c78f" stroke="#3a2a14" strokeWidth={3} />
		<path d="M -40 -238 L 40 -238 L 22 -270 L -22 -270 Z" fill="#8a4a20" />
		<path d="M -60 -148 L -40 -90 L -20 -148 Z M 20 -148 L 40 -90 L 60 -148 Z" fill="#c4452a" />
	</g>
);

const sawah: WorldDef = {
	layers: (ctx) => {
		const green = ctx.theme === 'night' ? '#2a5a2c' : '#4f9030';
		return [
			{depth: 0, node: <Sky theme={ctx.theme} />},
			{depth: 0.08, node: <Clouds ctx={ctx} />},
			{depth: 0.12, node: <Flock ctx={ctx} n={5} y={260} />},
			{
				depth: 0.28,
				blur: 1.6,
				node: (
					<g>
						<Palm x={120} base={1010} h={520} phase={0.3} progress={ctx.progress} frond="#2f6f4b" />
						<Palm x={930} base={1010} h={640} phase={1.7} progress={ctx.progress} frond="#2a6544" />
						<Palm x={560} base={1010} h={380} phase={2.6} progress={ctx.progress} frond="#357a52" />
						<House x={250} base={1010} w={190} roof="#d8602b" wall="#6b5a4c" />
						<House x={700} base={1010} w={150} roof="#d8602b" wall="#6b5a4c" />
						{/* gunung jauh */}
						<path d="M -300 1010 L 100 760 L 420 1010 Z M 500 1010 L 860 720 L 1300 1010 Z" fill="#6f8fb0" opacity={0.45} />
					</g>
				),
			},
			{
				depth: 0.55,
				node: (
					<g>
						<rect x={-800} y={960} width={2700} height={1700} fill={green} />
						{new Array(26).fill(0).map((_, i) => (
							<rect
								key={i}
								x={-800}
								y={970 + i * 14 + i * i * 0.9}
								width={2700}
								height={4 + i * 0.5}
								fill="#3f7d28"
								opacity={0.4}
							/>
						))}
						<Papaya x={160} base={1120} h={300} progress={ctx.progress} phase={0.5} />
						<Papaya x={900} base={1140} h={340} progress={ctx.progress} phase={2.1} />
						<Scarecrow x={520} y={1150} progress={ctx.progress} />
						{/* lumbung / gubuk */}
						<g transform="translate(40 1130)">
							<rect x={0} y={-80} width={110} height={80} fill="#8b6b45" />
							<polygon points="-14,-80 55,-130 124,-80" fill="#c9a24a" />
							<rect x={40} y={-50} width={30} height={50} fill="rgba(0,0,0,0.4)" />
						</g>
						{/* tumpukan jerami */}
						{[700, 780].map((x, i) => (
							<ellipse key={i} cx={x} cy={1175} rx={50} ry={36 - i * 6} fill="#d9b85a" stroke="#a88a38" strokeWidth={3} />
						))}
					</g>
				),
			},
			{
				depth: 0.75,
				node: (
					<g>
						{/* pagar bambu */}
						{new Array(12).fill(0).map((_, i) => (
							<rect key={i} x={-120 + i * 120} y={1195} width={10} height={80} fill="#b89a5e" />
						))}
						<rect x={-200} y={1215} width={1700} height={8} fill="#a88a4e" />
						<rect x={-200} y={1245} width={1700} height={8} fill="#a88a4e" />
					</g>
				),
			},
			{
				depth: 1,
				node: (
					<g>
						<rect x={-800} y={1270} width={2700} height={1100} fill="#b98c5a" />
						{new Array(40).fill(0).map((_, i) => (
							<ellipse key={i} cx={-200 + rand(i + 400) * 1500} cy={1300 + rand(i + 440) * 250} rx={6 + rand(i + 470) * 10} ry={3 + rand(i + 500) * 4} fill="rgba(0,0,0,0.14)" />
						))}
						{new Array(10).fill(0).map((_, i) => (
							<Tuft key={i} x={-100 + i * 130 + rand(i) * 40} y={1300 + rand(i + 5) * 120} h={50} c="#5fa23a" sway={wave(ctx.progress, 3, i) * 8} />
						))}
					</g>
				),
			},
			{
				depth: 0.9,
				node: (
					<g>
						{/* kupu-kupu */}
						{new Array(7).fill(0).map((_, i) => {
							const x = lap(rand(i + 800) * 1500, 1, 1500, ctx.progress) - 200;
							const y = 1100 + rand(i + 840) * 250 + wave(ctx.progress, 4, i) * 40;
							const fl = Math.abs(wave(ctx.progress, 50, i));
							const c = ['#ffb13b', '#ff7aa8', '#7ac8ff'][i % 3];
							return (
								<g key={i} transform={`translate(${x} ${y})`}>
									<ellipse cx={-10} cy={0} rx={12 * fl + 3} ry={9} fill={c} />
									<ellipse cx={10} cy={0} rx={12 * fl + 3} ry={9} fill={c} />
								</g>
							);
						})}
					</g>
				),
			},
		];
	},
	foreground: (ctx) => (
		<g>
			<rect x={-800} y={1900} width={2700} height={900} fill="#3f7d28" />
			{new Array(70).fill(0).map((_, i) => {
				const x = -250 + rand(i + 700) * 1580;
				const h = 260 + rand(i + 740) * 300;
				const lean = (rand(i + 780) - 0.5) * 120;
				const w = 14 + rand(i + 820) * 22;
				const k = 2 + (i % 3);
				const sway = wave(ctx.progress, k, rand(i + 860) * TAU) * 22;
				const baseY = 1960;
				return (
					<path
						key={i}
						d={`M ${x - w} ${baseY} Q ${x + sway * 0.3} ${baseY - h * 0.55} ${x + lean + sway} ${baseY - h} Q ${x + w * 0.4 + sway * 0.3} ${baseY - h * 0.5} ${x + w} ${baseY} Z`}
						fill={rand(i + 900) > 0.5 ? '#3f7d28' : '#5fa23a'}
					/>
				);
			})}
		</g>
	),
};

/** ------------------------------ KOTA ------------------------------ */

const Building: React.FC<{
	x: number;
	base: number;
	w: number;
	h: number;
	body: string;
	lit: boolean;
	seed: number;
}> = ({x, base, w, h, body, lit, seed}) => {
	const cols = Math.max(2, Math.floor(w / 38));
	const rows = Math.max(3, Math.floor(h / 52));
	return (
		<g>
			<rect x={x} y={base - h} width={w} height={h} fill={body} />
			<rect x={x} y={base - h} width={w} height={10} fill="rgba(0,0,0,0.25)" />
			{new Array(rows).fill(0).map((_, r) =>
				new Array(cols).fill(0).map((__, c) => {
					const on = rand(seed + r * 13 + c * 7) > 0.45;
					return (
						<rect
							key={`${r}-${c}`}
							x={x + 12 + c * ((w - 24) / cols)}
							y={base - h + 26 + r * 52}
							width={(w - 24) / cols - 12}
							height={32}
							fill={lit && on ? '#ffe9a0' : 'rgba(180,215,245,0.55)'}
						/>
					);
				}),
			)}
		</g>
	);
};

const Car: React.FC<{x: number; y: number; c: string; s?: number}> = ({x, y, c, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<rect x={-80} y={-48} width={160} height={36} rx={12} fill={c} />
		<path d="M -48 -48 L -30 -80 L 34 -80 L 56 -48 Z" fill={c} />
		<path d="M -38 -50 L -26 -74 L 0 -74 L 0 -50 Z M 6 -50 L 6 -74 L 30 -74 L 46 -50 Z" fill="rgba(200,230,255,0.85)" />
		<circle cx={-48} cy={-10} r={18} fill="#14141a" />
		<circle cx={48} cy={-10} r={18} fill="#14141a" />
		<circle cx={-48} cy={-10} r={7} fill="#9aa" />
		<circle cx={48} cy={-10} r={7} fill="#9aa" />
		<rect x={70} y={-40} width={12} height={9} fill="#fff6b0" />
	</g>
);

const kota: WorldDef = {
	layers: (ctx) => {
		const night = ctx.theme === 'night';
		const lit = ctx.theme !== 'day';
		return [
			{depth: 0, node: <Sky theme={ctx.theme} sun={ctx.theme !== 'day' || true} />},
			{depth: 0.08, node: <Clouds ctx={ctx} n={4} y0={120} />},
			{depth: 0.1, node: <Flock ctx={ctx} n={4} y={240} />},
			{
				depth: 0.2,
				blur: 1.6,
				node: (
					<g>
						{new Array(14).fill(0).map((_, i) => (
							<Building key={i} x={-260 + i * 140} base={1060} w={110 + rand(i + 2) * 40} h={260 + rand(i + 9) * 380} body={night ? '#1d2748' : '#8fa6c6'} lit={lit} seed={i * 31} />
						))}
					</g>
				),
			},
			{
				depth: 0.38,
				node: (
					<g>
						{[-200, 150, 520, 880].map((x, i) => (
							<Building key={i} x={x} base={1130} w={250 + (i % 2) * 40} h={420 + rand(i + 50) * 260} body={['#c76f5d', '#6f8ec7', '#d3b072', '#7fb29a'][i]} lit={lit} seed={i * 71 + 5} />
						))}
						{/* papan reklame */}
						<g transform="translate(330 760)">
							<rect x={0} y={0} width={220} height={110} rx={8} fill="#222a3d" stroke="#fff" strokeWidth={4} />
							<text x={110} y={68} textAnchor="middle" fontSize={44} fontWeight={800} fill={wave(ctx.progress, 8) > 0 ? '#ffd23f' : '#ff5a8a'} fontFamily="system-ui, sans-serif">
								BUKA 24 JAM
							</text>
						</g>
					</g>
				),
			},
			{
				depth: 0.6,
				node: (
					<g>
						<rect x={-800} y={1130} width={2700} height={1500} fill="#4a4f5c" />
						{new Array(16).fill(0).map((_, i) => (
							<rect key={i} x={-160 + i * 150} y={1205} width={80} height={9} fill="#f1e6a8" />
						))}
						<rect x={-800} y={1130} width={2700} height={14} fill="#c2c6d0" />
					</g>
				),
			},
			{
				depth: 0.72,
				node: (
					<g>
						<Car x={lap(0, 1, 1700, ctx.progress) - 300} y={1215} c="#e0533d" />
						<Car x={lap(700, 2, 1700, ctx.progress) - 300} y={1235} c="#3d7ae0" s={0.9} />
						<Car x={lap(1200, 1, 1700, ctx.progress) - 300} y={1225} c="#f0c13a" s={1.05} />
					</g>
				),
			},
			{
				depth: 0.9,
				node: (
					<g>
						{/* tiang lampu & lampu lalu lintas */}
						{[120, 960].map((x, i) => (
							<g key={i}>
								<rect x={x - 6} y={850} width={12} height={430} fill="#2d3340" />
								<path d={`M ${x} 860 Q ${x + 60} 840 ${x + 110} 870`} stroke="#2d3340" strokeWidth={10} fill="none" />
								<circle cx={x + 112} cy={880} r={18} fill={lit ? '#fff2a8' : '#e8e8e0'} />
								{lit ? <circle cx={x + 112} cy={880} r={60} fill="rgba(255,240,150,0.22)" /> : null}
							</g>
						))}
						<g transform="translate(520 900)">
							<rect x={-6} y={0} width={12} height={380} fill="#2d3340" />
							<rect x={-24} y={-20} width={48} height={110} rx={10} fill="#1a1d26" />
							{['#e43b3b', '#f3c333', '#3bd16a'].map((c, i) => (
								<circle key={i} cx={0} cy={10 + i * 32} r={11} fill={c} opacity={Math.floor(ctx.progress * 6) % 3 === i ? 1 : 0.25} />
							))}
						</g>
					</g>
				),
			},
			{
				depth: 1,
				node: (
					<g>
						<rect x={-800} y={1270} width={2700} height={1100} fill="#a3a8b3" />
						{new Array(18).fill(0).map((_, i) => (
							<rect key={i} x={-300 + i * 120} y={1270} width={3} height={1100} fill="rgba(0,0,0,0.12)" />
						))}
						{new Array(5).fill(0).map((_, i) => (
							<rect key={i} x={-800} y={1270 + i * 70} width={2700} height={3} fill="rgba(0,0,0,0.1)" />
						))}
						<rect x={-800} y={1262} width={2700} height={14} fill="#d9dce3" />
						{/* bangku, tempat sampah, tanaman */}
						<g transform="translate(60 1290)">
							<rect x={0} y={-50} width={150} height={10} fill="#7a5a36" />
							<rect x={0} y={-90} width={150} height={10} fill="#7a5a36" />
							<rect x={12} y={-40} width={8} height={40} fill="#333" />
							<rect x={130} y={-40} width={8} height={40} fill="#333" />
						</g>
						<g transform="translate(900 1300)">
							<rect x={-26} y={-70} width={52} height={70} rx={8} fill="#3a8a58" />
							<rect x={-30} y={-78} width={60} height={12} rx={5} fill="#2a6a42" />
						</g>
					</g>
				),
			},
		];
	},
	foreground: (ctx) => (
		<g>
			<rect x={-800} y={1900} width={2700} height={900} fill="#2c3340" />
			{new Array(26).fill(0).map((_, i) => {
				const x = -150 + rand(i + 700) * 1400;
				const sway = wave(ctx.progress, 2 + (i % 3), i) * 18;
				return (
					<ellipse
						key={i}
						cx={x + sway}
						cy={1930 - rand(i + 740) * 160}
						rx={30 + rand(i + 780) * 40}
						ry={90 + rand(i + 820) * 80}
						fill={i % 2 ? '#2f7a4d' : '#3f9a60'}
						transform={`rotate(${(rand(i + 860) - 0.5) * 60 + sway} ${x} 1960)`}
					/>
				);
			})}
		</g>
	),
};

/** ------------------------------ PANTAI ------------------------------ */

const pantai: WorldDef = {
	layers: (ctx) => [
		{depth: 0, node: <Sky theme={ctx.theme} />},
		{depth: 0.08, node: <Clouds ctx={ctx} n={5} />},
		{depth: 0.12, node: <Flock ctx={ctx} n={7} y={300} c="#ffffff" />},
		{
			depth: 0.2,
			node: (
				<g>
					<rect x={-800} y={980} width={2700} height={1700} fill="#2a9bb8" />
					{/* mercusuar */}
					<g transform="translate(200 990)">
						<path d="M -50 0 L -26 -250 L 26 -250 L 50 0 Z" fill="#f4f4f4" />
						<rect x={-34} y={-130} width={68} height={40} fill="#d63b3b" />
						<rect x={-34} y={-210} width={68} height={30} fill="#d63b3b" />
						<rect x={-30} y={-290} width={60} height={42} fill="#333" />
						<polygon points="-38,-290 0,-330 38,-290" fill="#d63b3b" />
						<circle cx={0} cy={-270} r={9} fill={ctx.theme === 'day' ? '#ffeaa0' : '#fff8c0'} />
						<ellipse cx={0} cy={4} rx={200} ry={26} fill="#7a6a58" />
					</g>
					{/* perahu layar */}
					{[0, 1, 2].map((i) => {
						const x = lap(rand(i + 3) * 1500, 1, 1500, ctx.progress) - 200;
						const y = 1030 + i * 24 + wave(ctx.progress, 4, i) * 5;
						return (
							<g key={i} transform={`translate(${x} ${y}) scale(${0.8 + i * 0.12})`}>
								<polygon points="-4,-120 -4,-10 70,-10" fill="#fff" />
								<polygon points="-12,-100 -12,-10 -60,-10" fill="#ffd23f" />
								<path d="M -80 -6 L 90 -6 L 60 22 L -52 22 Z" fill="#8a4a20" />
							</g>
						);
					})}
				</g>
			),
		},
		{
			depth: 0.45,
			node: (
				<g>
					<rect x={-800} y={1100} width={2700} height={1500} fill="#1f87a6" />
					{new Array(9).fill(0).map((_, i) => (
						<path
							key={i}
							d={`M -200 ${1130 + i * 34 + wave(ctx.progress, 2, i) * 6} ${new Array(8).fill(0).map((__, j) => `Q ${-100 + j * 200 + wave(ctx.progress, 3, i + j) * 20} ${1112 + i * 34} ${j * 200 + 0} ${1130 + i * 34}`).join(' ')}`}
							stroke="rgba(255,255,255,0.55)"
							strokeWidth={4}
							fill="none"
						/>
					))}
				</g>
			),
		},
		{
			depth: 0.7,
			node: (
				<g>
					<path
						d={`M -400 1215 ${new Array(12).fill(0).map((_, j) => `Q ${-300 + j * 200 + wave(ctx.progress, 2, j) * 30} ${1180 + wave(ctx.progress, 3, j) * 12} ${-200 + j * 200} 1215`).join(' ')} L 2000 1500 L -400 1500 Z`}
						fill="rgba(255,255,255,0.85)"
					/>
					<rect x={-800} y={1230} width={2700} height={1400} fill="#e9d29c" />
				</g>
			),
		},
		{
			depth: 1,
			node: (
				<g>
					<rect x={-800} y={1270} width={2700} height={1100} fill="#ecd7a3" />
					{new Array(50).fill(0).map((_, i) => (
						<ellipse key={i} cx={-200 + rand(i + 400) * 1500} cy={1295 + rand(i + 440) * 260} rx={4 + rand(i + 470) * 8} ry={2 + rand(i + 500) * 3} fill="rgba(120,90,40,0.25)" />
					))}
					{/* payung & kursi pantai */}
					<g transform="translate(900 1300)">
						<rect x={-4} y={-250} width={8} height={250} fill="#6a4a2a" />
						<path d="M -160 -250 Q 0 -360 160 -250 Z" fill="#e8453c" />
						<path d="M -80 -250 Q -30 -330 0 -304 Q 30 -330 80 -250 Z" fill="#fff" opacity={0.85} />
					</g>
					{/* bintang laut & kerang */}
					<g transform="translate(40 1400)">
						<polygon points="0,-26 8,-8 28,-8 12,4 18,24 0,12 -18,24 -12,4 -28,-8 -8,-8" fill="#ff8a3d" />
					</g>
					<ellipse cx={420} cy={1480} rx={22} ry={16} fill="#f6c6d0" stroke="#d88aa0" strokeWidth={3} />
					{/* kepiting berjalan */}
					<g transform={`translate(${lap(100, 1, 1500, ctx.progress) - 200} 1520)`}>
						<ellipse cx={0} cy={0} rx={26} ry={16} fill="#e0452f" />
						<circle cx={-10} cy={-16} r={5} fill="#fff" />
						<circle cx={10} cy={-16} r={5} fill="#fff" />
						<path d="M -26 -4 L -44 -16 M 26 -4 L 44 -16" stroke="#e0452f" strokeWidth={6} strokeLinecap="round" />
					</g>
				</g>
			),
		},
	],
	foreground: (ctx) => (
		<g>
			<rect x={-800} y={1920} width={2700} height={900} fill="#e0c88a" />
			{[0, 1, 2, 3, 4, 5].map((i) => {
				const x = -100 + i * 220;
				const sway = wave(ctx.progress, 2, i) * 14;
				return (
					<path
						key={i}
						d={`M ${x} 1980 Q ${x + 40 + sway} 1700 ${x + 140 + sway * 2} 1560 Q ${x + 60 + sway} 1760 ${x + 60} 1980 Z`}
						fill={i % 2 ? '#2f8a4d' : '#3fa65f'}
					/>
				);
			})}
		</g>
	),
};

/** ------------------------------ HUTAN ------------------------------ */

const Pine: React.FC<{x: number; base: number; h: number; c: string}> = ({x, base, h, c}) => (
	<g>
		<rect x={x - h * 0.03} y={base - h * 0.2} width={h * 0.06} height={h * 0.2} fill="#5a3f28" />
		{[0, 1, 2, 3].map((i) => (
			<polygon
				key={i}
				points={`${x - h * (0.26 - i * 0.045)},${base - h * (0.16 + i * 0.2)} ${x},${base - h * (0.5 + i * 0.2)} ${x + h * (0.26 - i * 0.045)},${base - h * (0.16 + i * 0.2)}`}
				fill={c}
			/>
		))}
	</g>
);

const hutan: WorldDef = {
	layers: (ctx) => {
		const dark = ctx.theme === 'night';
		return [
			{depth: 0, node: <Sky theme={ctx.theme} sun={false} />},
			{depth: 0.06, node: <Clouds ctx={ctx} n={3} y0={80} />},
			{
				depth: 0.15,
				blur: 2,
				node: (
					<g>
						<rect x={-800} y={1000} width={2700} height={1500} fill={dark ? '#0f2a1f' : '#4f8a6a'} />
						{new Array(16).fill(0).map((_, i) => (
							<Pine key={i} x={-200 + i * 120 + rand(i) * 40} base={1020} h={420 + rand(i + 4) * 300} c={dark ? '#133a28' : '#5c9a78'} />
						))}
					</g>
				),
			},
			{
				depth: 0.3,
				node: (
					<g>
						<rect x={-800} y={1050} width={2700} height={1500} fill={dark ? '#0d2a1a' : '#2f6f48'} />
						{new Array(12).fill(0).map((_, i) => (
							<Pine key={i} x={-150 + i * 150 + rand(i + 20) * 50} base={1080} h={560 + rand(i + 24) * 380} c={dark ? '#0f3322' : '#2f7a4f'} />
						))}
						{/* sinar matahari menembus pohon */}
						{[200, 520, 840].map((x, i) => (
							<polygon key={i} points={`${x},-100 ${x + 60},-100 ${x + 260 + wave(ctx.progress, 1, i) * 20},1300 ${x + 90},1300`} fill="rgba(255,244,190,0.16)" />
						))}
					</g>
				),
			},
			{
				depth: 0.5,
				node: (
					<g>
						{/* kabut */}
						{[0, 1, 2].map((i) => (
							<ellipse key={i} cx={lap(rand(i + 7) * 1700, 1, 1700, ctx.progress) - 300} cy={1120 + i * 60} rx={420} ry={50} fill="rgba(235,245,240,0.28)" />
						))}
						{[-40, 360, 760, 1100].map((x, i) => (
							<g key={i}>
								<rect x={x} y={-200} width={90 + (i % 2) * 40} height={1500} fill={dark ? '#2a1e14' : '#6a4a30'} />
								<rect x={x} y={-200} width={20} height={1500} fill="rgba(255,255,255,0.08)" />
								{[300, 600, 900].map((y, j) => (
									<ellipse key={j} cx={x + 30 + j * 10} cy={y} rx={14} ry={22} fill="rgba(0,0,0,0.2)" />
								))}
							</g>
						))}
					</g>
				),
			},
			{
				depth: 1,
				node: (
					<g>
						<rect x={-800} y={1270} width={2700} height={1100} fill={dark ? '#1e2a18' : '#5a7a3a'} />
						{new Array(40).fill(0).map((_, i) => (
							<ellipse key={i} cx={-200 + rand(i + 400) * 1500} cy={1295 + rand(i + 440) * 260} rx={10 + rand(i + 470) * 22} ry={4 + rand(i + 500) * 6} fill="rgba(30,60,20,0.35)" />
						))}
						{/* batang pohon tumbang */}
						<g transform="translate(820 1380)">
							<rect x={-140} y={-34} width={300} height={56} rx={26} fill="#6a4a30" />
							<ellipse cx={-140} cy={-6} rx={22} ry={28} fill="#c9a06a" />
							<ellipse cx={-140} cy={-6} rx={12} ry={16} fill="#a07a48" />
						</g>
						{/* jamur */}
						{[100, 410, 960].map((x, i) => (
							<g key={i} transform={`translate(${x} ${1420 + i * 18})`}>
								<rect x={-6} y={-24} width={12} height={26} fill="#f2ead0" />
								<path d="M -26 -22 Q 0 -66 26 -22 Z" fill={i % 2 ? '#e8453c' : '#e0a030'} />
								<circle cx={-8} cy={-34} r={4} fill="#fff" />
								<circle cx={8} cy={-30} r={3.4} fill="#fff" />
							</g>
						))}
						{/* batu */}
						<ellipse cx={600} cy={1330} rx={46} ry={26} fill="#7a8088" />
						<ellipse cx={30} cy={1500} rx={34} ry={20} fill="#6a7078" />
						{new Array(8).fill(0).map((_, i) => (
							<Tuft key={i} x={-80 + i * 150 + rand(i + 3) * 30} y={1310 + rand(i + 5) * 140} h={70} c="#3f8a3a" sway={wave(ctx.progress, 3, i) * 8} />
						))}
					</g>
				),
			},
			{
				depth: 0.95,
				node: (
					<Particles ctx={ctx} n={36} color={dark ? '#e8ff90' : '#fff6b0'} r={5} y0={900} y1={1500} drift={1} glow />
				),
			},
		];
	},
	foreground: (ctx) => (
		<g>
			<rect x={-800} y={1920} width={2700} height={900} fill="#1f3a22" />
			{new Array(16).fill(0).map((_, i) => {
				const x = -150 + rand(i + 700) * 1400;
				const sway = wave(ctx.progress, 2 + (i % 3), i) * 20;
				return (
					<ellipse
						key={i}
						cx={x + sway}
						cy={1900 - rand(i + 740) * 160}
						rx={50 + rand(i + 780) * 60}
						ry={140 + rand(i + 820) * 120}
						fill={i % 2 ? '#2e7a3c' : '#43a04e'}
						transform={`rotate(${(rand(i + 860) - 0.5) * 80 + sway} ${x} 1980)`}
					/>
				);
			})}
		</g>
	),
};

/** ------------------------------ RUMAH ------------------------------ */

const rumah: WorldDef = {
	layers: (ctx) => {
		const night = ctx.theme === 'night';
		const minute = ctx.progress * 360 * 2;
		const hour = ctx.progress * 360 * 0.2;
		return [
			{
				depth: 0,
				node: (
					<g>
						<rect x={-800} y={-1200} width={2700} height={3400} fill={night ? '#2b2a4a' : '#f0d9b5'} />
					</g>
				),
			},
			{
				depth: 0.3,
				node: (
					<g>
						{/* wallpaper bergaris */}
						{new Array(26).fill(0).map((_, i) => (
							<rect key={i} x={-300 + i * 80} y={-200} width={36} height={1500} fill={night ? 'rgba(255,255,255,0.04)' : 'rgba(180,130,80,0.12)'} />
						))}
						<rect x={-800} y={1010} width={2700} height={40} fill={night ? '#3a3560' : '#c79b6a'} />
						{/* jendela */}
						<g transform="translate(110 380)">
							<rect x={0} y={0} width={340} height={430} fill={night ? '#0e1640' : '#9fd6f5'} stroke="#8a5a30" strokeWidth={14} />
							<rect x={163} y={0} width={14} height={430} fill="#8a5a30" />
							<rect x={0} y={208} width={340} height={14} fill="#8a5a30" />
							{night ? (
								<g fill="#fff">
									<circle cx={80} cy={90} r={3} />
									<circle cx={250} cy={60} r={2.4} />
									<circle cx={260} cy={300} r={3} />
									<circle cx={220} cy={130} r={30} fill="#fdf6d8" />
								</g>
							) : (
								<g>
									<Cloud x={90 + lap(0, 1, 400, ctx.progress) - 80} y={100} s={0.35} c="#fff" />
									<circle cx={270} cy={80} r={30} fill="#fff6b0" />
								</g>
							)}
							<path d="M -30 -20 Q 40 200 20 450 L -30 450 Z" fill="#d9534f" opacity={0.92} transform={`skewX(${wave(ctx.progress, 2) * 1.2})`} />
							<path d="M 370 -20 Q 300 200 320 450 L 370 450 Z" fill="#d9534f" opacity={0.92} transform={`skewX(${wave(ctx.progress, 2, 1) * -1.2})`} />
						</g>
						{/* bingkai foto */}
						{[
							[560, 360, 150, 190, '#d4a05a'],
							[740, 430, 130, 130, '#4a6a9a'],
							[600, 600, 220, 150, '#9a4a5a'],
						].map(([x, y, w, h, c], i) => (
							<g key={i}>
								<rect x={x as number} y={y as number} width={w as number} height={h as number} fill="#6a4a2a" />
								<rect x={(x as number) + 10} y={(y as number) + 10} width={(w as number) - 20} height={(h as number) - 20} fill={c as string} opacity={0.7} />
								<circle cx={(x as number) + (w as number) / 2} cy={(y as number) + (h as number) / 2} r={Math.min(w as number, h as number) / 5} fill="rgba(255,255,255,0.7)" />
							</g>
						))}
						{/* jam dinding */}
						<g transform="translate(900 300)">
							<circle r={70} fill="#fff" stroke="#6a4a2a" strokeWidth={10} />
							{new Array(12).fill(0).map((_, i) => (
								<rect key={i} x={-2} y={-62} width={4} height={i % 3 === 0 ? 14 : 8} fill="#333" transform={`rotate(${i * 30})`} />
							))}
							<rect x={-3} y={-44} width={6} height={44} fill="#222" transform={`rotate(${hour})`} />
							<rect x={-2} y={-58} width={4} height={58} fill="#c33" transform={`rotate(${minute})`} />
						</g>
						{/* rak buku */}
						<g transform="translate(640 780)">
							<rect x={0} y={0} width={380} height={230} fill="#7a5230" />
							<rect x={10} y={10} width={360} height={100} fill="#4a3220" />
							<rect x={10} y={120} width={360} height={100} fill="#4a3220" />
							{new Array(14).fill(0).map((_, i) => (
								<rect key={i} x={18 + i * 24} y={110 - 60 - (i % 3) * 10} width={18} height={60 + (i % 3) * 10} fill={['#d9534f', '#f0ad4e', '#5bc0de', '#5cb85c', '#8a6ad6'][i % 5]} />
							))}
							<rect x={30} y={150} width={46} height={68} fill="#d9a04a" />
							<circle cx={250} cy={172} r={30} fill="#fff" stroke="#333" strokeWidth={4} />
							<path d="M 320 220 Q 310 170 340 150 Q 350 190 330 220 Z" fill="#3a9a52" />
						</g>
					</g>
				),
			},
			{
				depth: 0.65,
				node: (
					<g>
						{/* sofa */}
						<g transform="translate(260 1250)">
							<rect x={0} y={-220} width={420} height={120} rx={36} fill="#c2576a" />
							<rect x={-30} y={-150} width={480} height={120} rx={36} fill="#d96c80" />
							<rect x={-30} y={-40} width={480} height={40} rx={14} fill="#9a3f50" />
							<circle cx={60} cy={-160} r={34} fill="#f3d36a" />
						</g>
						{/* lampu berdiri */}
						<g transform="translate(80 1250)">
							<rect x={-5} y={-380} width={10} height={380} fill="#3a3a40" />
							<path d="M -60 -380 L 60 -380 L 38 -460 L -38 -460 Z" fill="#fff0a8" />
							<ellipse cx={0} cy={-380} rx={60} ry={8} fill="rgba(255,240,160,0.65)" />
							{night ? <ellipse cx={0} cy={-300} rx={200} ry={240} fill="rgba(255,235,150,0.18)" /> : null}
						</g>
						{/* TV */}
						<g transform="translate(800 1250)">
							<rect x={-90} y={-210} width={300} height={170} rx={10} fill="#16161c" />
							<rect x={-80} y={-200} width={280} height={150} fill={['#3b82f6', '#f97316', '#22c55e'][Math.floor(ctx.progress * 9) % 3]} opacity={0.75} />
							<rect x={-100} y={-40} width={320} height={40} fill="#6a4a2a" />
						</g>
					</g>
				),
			},
			{
				depth: 1,
				node: (
					<g>
						<rect x={-800} y={1270} width={2700} height={1100} fill={night ? '#3a2a22' : '#b9814a'} />
						{new Array(10).fill(0).map((_, i) => (
							<rect key={i} x={-800} y={1270 + i * 46 + i * i * 2} width={2700} height={3} fill="rgba(0,0,0,0.2)" />
						))}
						{/* karpet */}
						<ellipse cx={540} cy={1420} rx={460} ry={90} fill="#5a7aa8" opacity={0.85} />
						<ellipse cx={540} cy={1420} rx={380} ry={68} fill="none" stroke="#f1e4c2" strokeWidth={6} />
						{/* kucing */}
						<g transform={`translate(${900 + wave(ctx.progress, 1) * 20} 1480)`}>
							<ellipse cx={0} cy={0} rx={50} ry={30} fill="#f0953a" />
							<circle cx={-40} cy={-16} r={24} fill="#f0953a" />
							<polygon points="-58,-34 -52,-56 -42,-36" fill="#f0953a" />
							<polygon points="-36,-38 -28,-58 -22,-34" fill="#f0953a" />
							<path d={`M 48 0 Q 90 ${-20 + wave(ctx.progress, 4) * 18} 80 -50`} stroke="#f0953a" strokeWidth={12} fill="none" strokeLinecap="round" />
						</g>
					</g>
				),
			},
			{
				depth: 0.9,
				node: <Particles ctx={ctx} n={30} color="rgba(255,255,230,0.8)" r={3} y0={500} y1={1300} drift={1} />,
			},
		];
	},
	foreground: (ctx) => (
		<g>
			<rect x={-800} y={1920} width={2700} height={900} fill="#6a4a2a" />
			{/* daun tanaman pot di depan */}
			{new Array(9).fill(0).map((_, i) => {
				const x = -120 + i * 80;
				const sway = wave(ctx.progress, 2, i) * 10;
				return (
					<ellipse
						key={i}
						cx={x + sway}
						cy={1900 - rand(i + 700) * 120}
						rx={40 + rand(i + 740) * 30}
						ry={160 + rand(i + 780) * 80}
						fill={i % 2 ? '#2e7a3c' : '#43a04e'}
						transform={`rotate(${(rand(i + 820) - 0.5) * 70 + sway} ${x} 1980)`}
					/>
				);
			})}
		</g>
	),
};

/** ------------------------------ ANGKASA ------------------------------ */

const angkasa: WorldDef = {
	layers: (ctx) => [
		{
			depth: 0,
			node: (
				<g>
					<rect x={-800} y={-1200} width={2700} height={3400} fill="#05061a" />
					<rect x={-800} y={200} width={2700} height={900} fill="#201650" opacity={0.7} />
					<ellipse cx={300} cy={420} rx={420} ry={200} fill="rgba(180,80,220,0.22)" />
					<ellipse cx={820} cy={720} rx={360} ry={170} fill="rgba(60,140,240,0.2)" />
					{new Array(110).fill(0).map((_, i) => (
						<circle key={i} cx={-100 + rand(i + 3) * 1280} cy={-200 + rand(i + 33) * 1300} r={1 + rand(i + 63) * 3} fill="#fff" opacity={0.3 + 0.7 * Math.abs(wave(ctx.progress, 3 + (i % 5), i))} />
					))}
				</g>
			),
		},
		{
			depth: 0.1,
			node: (
				<g>
					{/* planet bercincin */}
					<g transform={`translate(240 400) rotate(-18)`}>
						<circle r={120} fill="#e0a85a" />
						<path d="M -120 -20 Q 0 40 120 -20" stroke="#c4843a" strokeWidth={14} fill="none" />
						<ellipse rx={220} ry={46} fill="none" stroke="#f3d79a" strokeWidth={14} opacity={0.9} />
						<path d="M -120 0 A 120 120 0 0 0 120 0" fill="none" />
					</g>
					<circle cx={880} cy={260} r={64} fill="#5aa3e8" />
					<circle cx={860} cy={240} r={22} fill="#7ec0f5" />
					<circle cx={900} cy={290} r={14} fill="#3f86c8" />
				</g>
			),
		},
		{
			depth: 0.3,
			node: (
				<g>
					{new Array(14).fill(0).map((_, i) => {
						const x = lap(rand(i + 9) * 1700, i % 2 ? 1 : 2, 1700, ctx.progress) - 300;
						const y = 500 + rand(i + 29) * 450;
						return (
							<g key={i} transform={`translate(${x} ${y}) rotate(${ctx.progress * 360 * (1 + (i % 3))})`}>
								<polygon points="-24,-8 -8,-26 18,-18 28,6 6,24 -18,16" fill="#7a7a88" />
								<circle cx={-4} cy={-2} r={6} fill="#5a5a68" />
							</g>
						);
					})}
					{/* roket kecil melintas */}
					<g transform={`translate(${lap(100, 1, 1700, ctx.progress) - 300} 380) rotate(75)`}>
						<ellipse cx={0} cy={0} rx={20} ry={56} fill="#f2f2f6" />
						<polygon points="-20,20 -40,56 -14,40" fill="#e8453c" />
						<polygon points="20,20 40,56 14,40" fill="#e8453c" />
						<circle cx={0} cy={-10} r={9} fill="#5aa3e8" />
						<ellipse cx={0} cy={68} rx={10} ry={20 + wave(ctx.progress, 30) * 6} fill="#ffb13b" />
					</g>
				</g>
			),
		},
		{
			depth: 0.7,
			node: (
				<g>
					<path d="M -400 1130 Q 300 1040 1000 1110 Q 1500 1150 2000 1090 L 2000 2400 L -400 2400 Z" fill="#6a6a78" />
					{/* bendera */}
					<g transform="translate(140 1130)">
						<rect x={-3} y={-210} width={6} height={210} fill="#ddd" />
						<path d={`M 3 -210 Q ${40 + wave(ctx.progress, 2) * 6} -200 80 -205 L 80 -160 Q 40 -165 3 -160 Z`} fill="#e8453c" />
					</g>
					{/* stasiun kecil / antena */}
					<g transform="translate(860 1140)">
						<path d="M -90 0 Q 0 -110 90 0 Z" fill="#d6d6e0" />
						<rect x={-3} y={-170} width={6} height={80} fill="#aaa" />
						<circle cx={0} cy={-176} r={10} fill={wave(ctx.progress, 8) > 0 ? '#ff4b4b' : '#6a1a1a'} />
					</g>
				</g>
			),
		},
		{
			depth: 1,
			node: (
				<g>
					<rect x={-800} y={1270} width={2700} height={1100} fill="#8a8a98" />
					{[
						[120, 1330, 70, 22],
						[470, 1400, 100, 28],
						[820, 1360, 60, 18],
						[300, 1500, 90, 24],
						[960, 1490, 76, 22],
					].map(([x, y, rx, ry], i) => (
						<g key={i}>
							<ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#6a6a78" />
							<ellipse cx={x} cy={(y as number) + 4} rx={(rx as number) * 0.82} ry={(ry as number) * 0.7} fill="#7a7a88" />
						</g>
					))}
					{/* kristal */}
					{[620, 60].map((x, i) => (
						<g key={i} transform={`translate(${x} ${1320 + i * 150})`}>
							<polygon points="-12,0 0,-60 12,0" fill="#7ee8ff" />
							<polygon points="8,0 22,-40 32,0" fill="#4fc3f0" />
						</g>
					))}
				</g>
			),
		},
	],
	foreground: (ctx) => (
		<g>
			<rect x={-800} y={1920} width={2700} height={900} fill="#5a5a68" />
			{[0, 1, 2, 3, 4].map((i) => (
				<polygon
					key={i}
					points={`${-120 + i * 280},1990 ${-60 + i * 280 + wave(ctx.progress, 1, i) * 6},${1720 - (i % 2) * 70} ${60 + i * 280},1990`}
					fill={i % 2 ? '#4a4a58' : '#6a6a78'}
				/>
			))}
		</g>
	),
};

export const worlds: Record<WorldName, WorldDef> = {
	sawah,
	kota,
	pantai,
	hutan,
	rumah,
	angkasa,
};

export const worldNames = Object.keys(worlds) as WorldName[];

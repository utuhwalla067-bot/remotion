import React from 'react';
import {Easing, interpolate, spring, useVideoConfig} from 'remotion';

/**
 * Inset = gelembung "kaca pembesar" di atas adegan untuk menunjukkan objek
 * yang sedang dibahas. Digambar di luar kamera (tidak ikut zoom / miring)
 * dan di bawah caption. Semua animasi memakai frame lokal scene.
 */

const BUBBLE = 520;
const INK = '#2a170f';

const rand = (seed: number) => {
	const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};

const ZombieAnt: React.FC<{frame: number}> = ({frame}) => {
	// Batang jamur tumbuh perlahan, spora mulai keluar setelah ujungnya jadi.
	const grow = interpolate(frame, [70, 150], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.out(Easing.cubic),
	});
	const stalkLen = 20 + 150 * grow;
	const tw = (i: number, amp: number) => Math.sin(frame * 0.85 + i * 1.7) * amp;

	// Kepala semut di (196, 262); batang tumbuh dari belakang kepala
	const sx = 212;
	const sy = 244;
	const tipX = sx + 30 + Math.sin(frame * 0.05) * 3;
	const tipY = sy - stalkLen;

	const legs = [
		[236, 18],
		[252, 10],
		[270, 2],
	];

	return (
		<g>
			{/* latar hutan blur */}
			<rect width={BUBBLE} height={BUBBLE} fill="url(#inset-forest)" />
			{new Array(14).fill(0).map((_, i) => (
				<circle
					key={i}
					cx={rand(i + 1) * BUBBLE}
					cy={rand(i + 21) * BUBBLE * 0.7}
					r={14 + rand(i + 41) * 34}
					fill={i % 3 ? 'rgba(180,230,120,0.18)' : 'rgba(255,240,170,0.16)'}
				/>
			))}

			{/* daun */}
			<g transform="rotate(-5 260 340)">
				<ellipse cx={270} cy={345} rx={290} ry={64} fill="#3f9a4a" />
				<ellipse cx={270} cy={338} rx={270} ry={50} fill="#58b85c" />
				<path d="M -10 340 Q 270 326 540 336" stroke="#2f7a3a" strokeWidth={7} fill="none" />
				{[60, 150, 240, 330, 420].map((x, i) => (
					<path key={i} d={`M ${x} 335 L ${x + 40} ${300 - (i % 2) * 6}`} stroke="#2f7a3a" strokeWidth={3} fill="none" />
				))}
			</g>

			{/* batang jamur */}
			<path
				d={`M ${sx} ${sy} Q ${sx - 14} ${sy - stalkLen * 0.5} ${tipX} ${tipY}`}
				stroke="#efe2c8"
				strokeWidth={9}
				strokeLinecap="round"
				fill="none"
			/>
			<path
				d={`M ${sx} ${sy} Q ${sx - 14} ${sy - stalkLen * 0.5} ${tipX} ${tipY}`}
				stroke="#a05a2a"
				strokeWidth={3}
				strokeLinecap="round"
				fill="none"
				opacity={0.6}
			/>
			{grow > 0.5 ? (
				<ellipse
					cx={tipX}
					cy={tipY - 6}
					rx={14 * Math.min(1, (grow - 0.5) * 2.4)}
					ry={24 * Math.min(1, (grow - 0.5) * 2.4)}
					fill="#c8742f"
					stroke="#7a3f14"
					strokeWidth={3}
				/>
			) : null}

			{/* spora melayang */}
			{grow > 0.8
				? new Array(18).fill(0).map((_, i) => {
						const t = ((frame * 1.4 + i * 17) % 120) / 120;
						return (
							<circle
								key={i}
								cx={tipX + (rand(i + 5) - 0.5) * 60 + Math.sin(t * 6 + i) * 18}
								cy={tipY + t * 150}
								r={2.6 + rand(i + 9) * 2.6}
								fill="#ffd98a"
								opacity={(1 - t) * 0.9}
							/>
						);
					})
				: null}

			{/* semut zombie */}
			<g transform={`translate(${Math.sin(frame * 0.9) * 1.2} ${Math.cos(frame * 1.1) * 1.2})`}>
				{/* kaki mencengkeram daun */}
				{legs.map(([x, dy], i) => (
					<g key={i} stroke={INK} strokeWidth={6} strokeLinecap="round" fill="none">
						<path d={`M ${x} 286 Q ${x - 26 + tw(i, 5)} ${300 + tw(i + 3, 3)} ${x - 32 + tw(i, 6)} ${334 - dy * 0.1}`} />
						<path d={`M ${x + 8} 286 Q ${x + 34 + tw(i + 1, 5)} ${300 + tw(i + 2, 3)} ${x + 44 + tw(i + 1, 6)} ${338 - dy * 0.1}`} />
					</g>
				))}
				{/* perut */}
				<ellipse cx={352} cy={272} rx={58} ry={38} fill="#3b2416" stroke={INK} strokeWidth={4} />
				<ellipse cx={340} cy={258} rx={30} ry={11} fill="rgba(255,255,255,0.14)" />
				{/* ruas pinggang */}
				<ellipse cx={298} cy={274} rx={14} ry={12} fill="#4a2e1c" stroke={INK} strokeWidth={3} />
				{/* dada */}
				<ellipse cx={256} cy={268} rx={32} ry={24} fill="#4a2e1c" stroke={INK} strokeWidth={4} />
				{/* kepala */}
				<ellipse cx={196} cy={264} rx={30} ry={25} fill="#4a2e1c" stroke={INK} strokeWidth={4} />
				<circle cx={186} cy={256} r={6} fill="#fff" />
				<circle cx={187} cy={257} r={3} fill="#111" />
				{/* rahang menggigit daun */}
				<path d="M 172 276 Q 164 292 182 304 M 190 282 Q 188 298 200 306" stroke={INK} strokeWidth={5} strokeLinecap="round" fill="none" />
				{/* antena bergetar */}
				<path d={`M 180 246 Q ${160 + tw(0, 6)} ${214 + tw(2, 4)} ${142 + tw(1, 6)} ${208 + tw(3, 4)}`} stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" />
				<path d={`M 194 242 Q ${190 + tw(2, 6)} ${208 + tw(1, 4)} ${176 + tw(3, 6)} ${192 + tw(0, 4)}`} stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" />
			</g>
		</g>
	);
};

export const ZombieAntInset: React.FC<{frame: number; top: number}> = ({
	frame,
	top,
}) => {
	const {fps} = useVideoConfig();
	const appear = spring({
		frame: frame - 44,
		fps,
		config: {damping: 13, stiffness: 150, mass: 0.8},
		durationInFrames: 26,
	});
	if (appear <= 0.001) {
		return null;
	}

	const size = 440;
	const glow = 0.5 + 0.5 * Math.sin(frame * 0.18);
	return (
		<div
			style={{
				position: 'absolute',
				left: (1080 - size) / 2,
				top,
				width: size,
				height: size,
				transform: `scale(${appear})`,
				opacity: Math.min(1, appear * 1.5),
				pointerEvents: 'none',
			}}
		>
			<svg width={size} height={size} viewBox={`0 0 ${BUBBLE} ${BUBBLE}`}>
				<defs>
					<clipPath id="inset-clip">
						<circle cx={BUBBLE / 2} cy={BUBBLE / 2} r={BUBBLE / 2 - 8} />
					</clipPath>
					<radialGradient id="inset-forest" cx="0.5" cy="0.35" r="0.8">
						<stop offset="0" stopColor="#7fbf6a" />
						<stop offset="0.6" stopColor="#2f6a3e" />
						<stop offset="1" stopColor="#10301c" />
					</radialGradient>
				</defs>
				<circle
					cx={BUBBLE / 2}
					cy={BUBBLE / 2}
					r={BUBBLE / 2 - 2}
					fill="none"
					stroke={`rgba(255,200,90,${0.35 + glow * 0.35})`}
					strokeWidth={16}
				/>
				<g clipPath="url(#inset-clip)">
					<ZombieAnt frame={frame} />
					<rect width={BUBBLE} height={BUBBLE} fill={`rgba(220,60,40,${0.05 + glow * 0.07})`} />
				</g>
				<circle
					cx={BUBBLE / 2}
					cy={BUBBLE / 2}
					r={BUBBLE / 2 - 8}
					fill="none"
					stroke="#fdf3d8"
					strokeWidth={9}
				/>
				{/* label */}
				<g transform={`translate(${BUBBLE / 2} ${BUBBLE - 36})`}>
					<rect x={-130} y={-24} width={260} height={44} rx={22} fill="#0d0d12" opacity={0.85} />
					<text
						x={0}
						y={7}
						textAnchor="middle"
						fontSize={25}
						fontWeight={800}
						fill="#ffd98a"
						fontFamily="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif"
					>
						Ophiocordyceps
					</text>
				</g>
			</svg>
		</div>
	);
};

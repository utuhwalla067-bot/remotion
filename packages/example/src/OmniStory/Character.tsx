import React from 'react';
import type {z} from 'zod';
import type {characterSchema, expressionSchema} from './schema';

export type Expression = z.infer<typeof expressionSchema>;
export type CharacterLook = z.infer<typeof characterSchema>;

const INK = '#0d0d12';

const Face: React.FC<{
	expression: Expression;
	speaking: boolean;
	t: number;
}> = ({expression, speaking, t}) => {
	// kedip tiap ~3 detik, selama 4 frame
	const blinking = t % 96 > 92;
	const talk = speaking ? (Math.sin(t * 0.75) * 0.5 + 0.5) * (0.55 + 0.45 * Math.sin(t * 0.23) ** 2) : 0;

	const eyeY = -6;
	const closedEye = (cx: number) => (
		<path
			d={`M ${cx - 14} ${eyeY} Q ${cx} ${eyeY - 14} ${cx + 14} ${eyeY}`}
			stroke={INK}
			strokeWidth={6}
			strokeLinecap="round"
			fill="none"
		/>
	);
	const dotEye = (cx: number, ry = 11) => (
		<ellipse cx={cx} cy={eyeY} rx={7.5} ry={blinking ? 1.5 : ry} fill={INK} />
	);
	const bigEye = (cx: number) => (
		<g>
			<circle cx={cx} cy={eyeY} r={19} fill="#fff" stroke={INK} strokeWidth={5} />
			<circle cx={cx} cy={eyeY} r={5.5} fill={INK} />
		</g>
	);
	const halfEye = (cx: number) => (
		<g>
			<ellipse cx={cx} cy={eyeY + 3} rx={9} ry={blinking ? 1.5 : 6} fill={INK} />
			<path
				d={`M ${cx - 14} ${eyeY - 2} L ${cx + 14} ${eyeY - 2}`}
				stroke={INK}
				strokeWidth={6}
				strokeLinecap="round"
			/>
		</g>
	);

	const brow = (cx: number, tilt: number, lift: number) => (
		<path
			d={`M ${cx - 16} ${-34 - lift + tilt} L ${cx + 16} ${-34 - lift - tilt}`}
			stroke={INK}
			strokeWidth={6}
			strokeLinecap="round"
		/>
	);

	let eyes: React.ReactNode;
	let brows: React.ReactNode = null;
	let mouth: React.ReactNode;

	switch (expression) {
		case 'shock':
			eyes = (
				<>
					{bigEye(-34)}
					{bigEye(34)}
				</>
			);
			brows = (
				<>
					{brow(-34, 0, 16)}
					{brow(34, 0, 16)}
				</>
			);
			mouth = (
				<ellipse cx={0} cy={52} rx={20} ry={26 + talk * 8} fill="#5a0f14" stroke={INK} strokeWidth={5} />
			);
			break;
		case 'smug':
			eyes = (
				<>
					{halfEye(-34)}
					{halfEye(34)}
				</>
			);
			brows = (
				<>
					{brow(-34, 4, 2)}
					{brow(34, 0, 12)}
				</>
			);
			mouth = (
				<path
					d="M -34 46 Q 4 58 40 36"
					stroke={INK}
					strokeWidth={6}
					strokeLinecap="round"
					fill="none"
				/>
			);
			break;
		case 'laugh':
			eyes = (
				<>
					{closedEye(-34)}
					{closedEye(34)}
				</>
			);
			mouth = (
				<g>
					<path
						d="M -44 28 Q 0 100 44 28 Z"
						fill="#5a0f14"
						stroke={INK}
						strokeWidth={5}
						strokeLinejoin="round"
					/>
					<path d="M -36 30 L 36 30 L 30 42 L -30 42 Z" fill="#fff" />
				</g>
			);
			break;
		case 'grumpy':
			eyes = (
				<>
					{dotEye(-34, 8)}
					{dotEye(34, 8)}
				</>
			);
			brows = (
				<>
					{brow(-34, -9, 0)}
					{brow(34, 9, 0)}
				</>
			);
			mouth = (
				<path
					d="M -26 60 Q 0 40 26 60"
					stroke={INK}
					strokeWidth={6}
					strokeLinecap="round"
					fill="none"
				/>
			);
			break;
		case 'happy':
			eyes = (
				<>
					{dotEye(-34)}
					{dotEye(34)}
				</>
			);
			brows = (
				<>
					{brow(-34, 0, 8)}
					{brow(34, 0, 8)}
				</>
			);
			mouth = (
				<path
					d="M -36 36 Q 0 82 36 36"
					stroke={INK}
					strokeWidth={6}
					strokeLinecap="round"
					fill="none"
				/>
			);
			break;
		default:
			eyes = (
				<>
					{dotEye(-34)}
					{dotEye(34)}
				</>
			);
			mouth = (
				<path
					d="M -20 50 L 20 50"
					stroke={INK}
					strokeWidth={6}
					strokeLinecap="round"
				/>
			);
	}

	// Saat bicara, mulut diganti dengan mulut terbuka yang bergerak,
	// kecuali ekspresi yang memang sudah membuka mulut.
	if (speaking && expression !== 'shock' && expression !== 'laugh') {
		mouth = (
			<ellipse
				cx={0}
				cy={50}
				rx={16 + talk * 4}
				ry={5 + talk * 18}
				fill="#5a0f14"
				stroke={INK}
				strokeWidth={5}
			/>
		);
	}

	return (
		<g>
			{eyes}
			{brows}
			{mouth}
		</g>
	);
};

export const Character: React.FC<{
	look: CharacterLook;
	/** Posisi kaki (px, ruang dunia 1080x1920) */
	x: number;
	feetY: number;
	/** 1 = menghadap kanan, -1 = menghadap kiri */
	facing: 1 | -1;
	expression: Expression;
	speaking: boolean;
	/** Waktu dunia dalam frame, untuk gerakan idle */
	t: number;
	/** 0..1 animasi muncul. 1 = sudah tampil penuh */
	enter: number;
	phase: number;
}> = ({look, x, feetY, facing, expression, speaking, t, enter, phase}) => {
	const f = facing;
	const idle = Math.sin(t * 0.09 + phase);
	const bob = idle * 4 + (speaking ? Math.abs(Math.sin(t * 0.3)) * -6 : 0);
	const squash = 1 + Math.sin(t * 0.09 + phase + 1) * 0.012;
	const tilt =
		Math.sin(t * 0.06 + phase) * 2 +
		(speaking ? Math.sin(t * 0.27) * 3.5 : 0) +
		(expression === 'grumpy' ? -f * 4 : 0) +
		(expression === 'smug' ? f * 5 : 0) +
		(expression === 'laugh' ? Math.sin(t * 0.8) * 5 : 0);

	// Target tangan (relatif bahu)
	const swing = Math.sin(t * 0.09 + phase) * 10;
	const handNear = (() => {
		if (expression === 'shock') {
			return {x: f * 70, y: -150 + Math.sin(t * 0.5) * 6};
		}

		if (expression === 'laugh') {
			return {x: f * 30, y: 20 + Math.sin(t * 0.8) * 8};
		}

		if (speaking) {
			return {x: f * 100, y: -30 + Math.sin(t * 0.32) * 34};
		}

		return {x: f * 22 + swing, y: 140};
	})();
	const handFar =
		expression === 'shock'
			? {x: -f * 70, y: -150 + Math.cos(t * 0.5) * 6}
			: expression === 'smug'
				? {x: -f * 28, y: 60}
				: {x: -f * 22 - swing, y: 140};

	const shoulderY = -272;
	const arm = (sx: number, hand: {x: number; y: number}) => (
		<path
			d={`M ${sx} ${shoulderY} Q ${sx + hand.x * 0.35 + (sx > 0 ? 18 : -18)} ${shoulderY + hand.y * 0.7} ${sx + hand.x} ${shoulderY + hand.y}`}
			stroke={INK}
			strokeWidth={9}
			strokeLinecap="round"
			fill="none"
		/>
	);

	const leg = (hx: number, fx: number) => (
		<g>
			<path
				d={`M ${hx} -170 Q ${hx + (fx - hx) * 0.2 + f * 6} -90 ${fx} -8`}
				stroke={INK}
				strokeWidth={9}
				strokeLinecap="round"
				fill="none"
			/>
			<ellipse cx={fx + f * 8} cy={-3} rx={19} ry={8} fill={INK} />
		</g>
	);

	const dome = look.cap ? (
		<g>
			<path
				d="M -104 -12 A 104 104 0 0 1 104 -12 Q 0 -34 -104 -12 Z"
				fill={look.hair}
				stroke={INK}
				strokeWidth={5}
				strokeLinejoin="round"
			/>
			<path
				d={`M ${f * 40} -16 Q ${f * 100} -4 ${f * 148} -12 Q ${f * 150} -22 ${f * 140} -26 Q ${f * 90} -26 ${f * 50} -30 Z`}
				fill="#f08a2c"
				stroke={INK}
				strokeWidth={5}
				strokeLinejoin="round"
			/>
			<rect x={-14} y={-84} width={28} height={30} rx={4} fill="#fff" stroke={INK} strokeWidth={3} />
			<circle cx={0} cy={-69} r={7} fill="#f08a2c" />
		</g>
	) : (
		<g>
			<path
				d="M -100 -10 Q -98 -104 0 -106 Q 98 -104 100 -10 Q 70 -52 0 -50 Q -70 -52 -100 -10 Z"
				fill={look.hair}
				stroke={INK}
				strokeWidth={5}
				strokeLinejoin="round"
			/>
			<ellipse cx={-30} cy={-84} rx={34} ry={9} fill="rgba(255,255,255,0.22)" />
		</g>
	);

	return (
		<g
			transform={`translate(${x} ${feetY + (1 - enter) * 70}) scale(${0.9 + 0.1 * enter})`}
			opacity={Math.min(1, enter * 2.5)}
		>
			{/* bayangan */}
			<ellipse cx={0} cy={4} rx={90} ry={16} fill="rgba(0,0,0,0.22)" />
			<g transform={`translate(0 ${bob}) scale(1 ${squash})`}>
				{leg(-20, -30)}
				{leg(20, 30)}
				{arm(-f * 38, handFar)}
				{/* badan */}
				<rect
					x={-50}
					y={-300}
					width={100}
					height={140}
					rx={34}
					fill={look.shirt}
					stroke={INK}
					strokeWidth={5}
				/>
				<path
					d="M -34 -250 L -14 -230 M 0 -262 L 0 -226 M 34 -250 L 14 -230"
					stroke="rgba(255,255,255,0.28)"
					strokeWidth={6}
					strokeLinecap="round"
				/>
				{arm(f * 38, handNear)}
				{/* kepala */}
				<g transform={`translate(0 -392) rotate(${tilt} 0 100)`}>
					<defs>
						<radialGradient id={`omni-head-${phase}`} cx="0.35" cy="0.3" r="0.85">
							<stop offset="0" stopColor="#ffffff" />
							<stop offset="0.7" stopColor="#e7e9f0" />
							<stop offset="1" stopColor="#b9bfce" />
						</radialGradient>
					</defs>
					<circle r={100} fill={`url(#omni-head-${phase})`} stroke={INK} strokeWidth={6} />
					<g transform={`translate(${f * 16} 8)`}>
						<Face expression={expression} speaking={speaking} t={t} />
					</g>
					{dome}
				</g>
			</g>
		</g>
	);
};

/** Zombie 2D: gaya sama dengan dua tokoh utama (kepala bulat, badan kotak, kaki dan tangan garis). */
export const ZombieCharacter: React.FC<{
	x: number;
	feetY: number;
	scale: number;
	facing: 1 | -1;
	t: number;
	phase: number;
}> = ({x, feetY, scale, facing, t, phase}) => {
	const f = facing;
	const step = Math.sin(t * 0.14 + phase);
	const bob = Math.abs(step) * -8;
	const tilt = Math.sin(t * 0.07 + phase) * 6 + f * 8;
	const armLift = Math.sin(t * 0.1 + phase * 2) * 8;
	const shoulderY = -272;
	const arm = (sx: number, dy: number) => (
		<path
			d={`M ${sx} ${shoulderY} L ${sx + f * 120} ${shoulderY + 28 + dy}`}
			stroke={INK}
			strokeWidth={9}
			strokeLinecap="round"
			fill="none"
		/>
	);
	const leg = (hx: number, fx: number) => (
		<g>
			<path
				d={`M ${hx} -170 Q ${hx + (fx - hx) * 0.2} -90 ${fx} -8`}
				stroke={INK}
				strokeWidth={9}
				strokeLinecap="round"
				fill="none"
			/>
			<ellipse cx={fx + f * 8} cy={-3} rx={19} ry={8} fill={INK} />
		</g>
	);

	return (
		<g transform={`translate(${x} ${feetY}) scale(${scale})`}>
			<ellipse cx={0} cy={4} rx={90} ry={16} fill="rgba(0,0,0,0.25)" />
			<g transform={`translate(0 ${bob})`}>
				{leg(-20, -30 + step * 14)}
				{leg(20, 30 - step * 14)}
				{arm(-f * 38, armLift)}
				<path
					d="M -50 -270 Q -50 -300 -16 -300 L 16 -300 Q 50 -300 50 -270 L 50 -178 L 34 -160 L 18 -176 L 2 -158 L -14 -176 L -30 -160 L -50 -178 Z"
					fill="#6b5a3e"
					stroke={INK}
					strokeWidth={5}
					strokeLinejoin="round"
				/>
				<path
					d="M -30 -250 L -6 -226 M 30 -240 L 10 -214"
					stroke="rgba(0,0,0,0.35)"
					strokeWidth={6}
					strokeLinecap="round"
				/>
				{arm(f * 38, -armLift)}
				<g transform={`translate(0 -392) rotate(${tilt} 0 100)`}>
					<defs>
						<radialGradient id={`zombie-head-${phase}`} cx="0.35" cy="0.3" r="0.85">
							<stop offset="0" stopColor="#d4eaa8" />
							<stop offset="0.7" stopColor="#9ec27a" />
							<stop offset="1" stopColor="#6c9156" />
						</radialGradient>
					</defs>
					<circle r={100} fill={`url(#zombie-head-${phase})`} stroke={INK} strokeWidth={6} />
					<g transform={`translate(${f * 16} 8)`}>
						{/* mata X dan mata lebar */}
						<path
							d="M -48 -22 L -20 6 M -20 -22 L -48 6"
							stroke={INK}
							strokeWidth={7}
							strokeLinecap="round"
						/>
						<circle cx={32} cy={-6} r={19} fill="#f4f1c8" stroke={INK} strokeWidth={5} />
						<circle cx={34 + f * 3} cy={-4} r={5} fill="#a21f1f" />
						<path d="M -54 -42 L -14 -34 M 14 -44 L 52 -36" stroke={INK} strokeWidth={6} strokeLinecap="round" />
						{/* mulut menganga bergigi */}
						<path d="M -28 44 Q 0 74 28 44 Q 0 52 -28 44 Z" fill="#5a0f14" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
						<path d="M -16 48 L -10 58 L -4 50 M 6 50 L 12 60 L 18 48" stroke="#fff" strokeWidth={4} fill="none" strokeLinejoin="round" />
					</g>
					{/* rambut acak-acakan */}
					<path
						d="M -86 -50 L -70 -112 L -42 -78 L -22 -126 L 4 -84 L 30 -122 L 46 -80 L 78 -110 L 88 -50 Q 0 -80 -86 -50 Z"
						fill="#3b4a2a"
						stroke={INK}
						strokeWidth={5}
						strokeLinejoin="round"
					/>
				</g>
			</g>
		</g>
	);
};

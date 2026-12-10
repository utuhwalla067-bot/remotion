import {noise2D} from '@remotion/noise';
import React from 'react';
import {random, useCurrentFrame, useVideoConfig} from 'remotion';
import {LiminalVhsHorror, type LiminalVhsHorrorProps} from './LiminalVhsHorror';

// Window geometry (1080x1920 canvas)
const WIN_X = 355;
const WIN_Y = 560;
const WIN_W = 370;
const WIN_H = 660;
const SILL_Y = WIN_Y + WIN_H;

// Frames where the figure appears in the window
const isFigureVisible = (frame: number) =>
	(frame >= 196 && frame < 204) || (frame >= 207 && frame < 210);

export const kolmanskopDefaultProps: LiminalVhsHorrorProps = {
	time: 'AM 05:47',
	date: 'NOV.18.1998',
	location: 'KOLMANSKOP · NAMIBIA',
	counterStart: 12,
	glitches: [
		{from: 96, to: 100},
		{from: 194, to: 212},
	],
};

export const Kolmanskop: React.FC<LiminalVhsHorrorProps> = (props) => {
	const frame = useCurrentFrame();
	const {width, height} = useVideoConfig();

	const dust = new Array(40).fill(true).map((_, i) => {
		const baseX = 300 + random(`dx${i}`) * 520;
		const baseY = 900 + random(`dy${i}`) * 900;
		const x = baseX + noise2D(`dnx${i}`, frame / 120, i) * 60;
		const y = baseY - ((frame * (0.2 + random(`ds${i}`) * 0.5)) % 300);
		const r = 1.5 + random(`dr${i}`) * 3;
		const o = 0.25 + Math.abs(noise2D(`dno${i}`, frame / 30, i)) * 0.6;
		return <circle key={i} cx={x} cy={y} r={r} fill="#fff2c0" opacity={o} />;
	});

	return (
		<LiminalVhsHorror {...props}>
			<svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
				<defs>
					<linearGradient id="lh-sky" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#f4f1dc" />
						<stop offset="0.55" stopColor="#e6e4c0" />
						<stop offset="0.7" stopColor="#c3cc7e" />
						<stop offset="1" stopColor="#d8b45c" />
					</linearGradient>
					<linearGradient id="lh-shaft" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#d9a64a" stopOpacity="0.95" />
						<stop offset="0.5" stopColor="#8a6424" stopOpacity="0.75" />
						<stop offset="1" stopColor="#4a3412" stopOpacity="0.55" />
					</linearGradient>
					<radialGradient id="lh-glow" cx="0.5" cy="0.45" r="0.55">
						<stop offset="0" stopColor="#d9a64a" stopOpacity="0.55" />
						<stop offset="0.6" stopColor="#6b4a1a" stopOpacity="0.2" />
						<stop offset="1" stopColor="#000" stopOpacity="0" />
					</radialGradient>
					<radialGradient id="lh-sand" cx="0.5" cy="0.2" r="0.8">
						<stop offset="0" stopColor="#e0b664" />
						<stop offset="1" stopColor="#8a6022" />
					</radialGradient>
					<linearGradient id="lh-wall" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#120c06" />
						<stop offset="0.6" stopColor="#24180b" />
						<stop offset="1" stopColor="#1a1108" />
					</linearGradient>
				</defs>

				{/* Back wall */}
				<rect width={width} height={height} fill="url(#lh-wall)" />
				<ellipse
					cx={WIN_X + WIN_W / 2}
					cy={WIN_Y + WIN_H / 2}
					rx={520}
					ry={760}
					fill="url(#lh-glow)"
				/>

				{/* Light shaft spilling across the floor */}
				<polygon
					points={`${WIN_X - 40},${SILL_Y + 20} ${WIN_X + WIN_W + 60},${SILL_Y + 20} ${width - 140},${height} 120,${height}`}
					fill="url(#lh-shaft)"
				/>

				{/* Window recess with lit edges */}
				<rect
					x={WIN_X - 34}
					y={WIN_Y - 40}
					width={WIN_W + 68}
					height={WIN_H + 70}
					fill="#c99a48"
					opacity={0.85}
				/>
				<rect
					x={WIN_X - 16}
					y={WIN_Y - 20}
					width={WIN_W + 32}
					height={WIN_H + 34}
					fill="#3a2810"
				/>

				{/* Outside: sky, horizon, desert */}
				<rect
					x={WIN_X}
					y={WIN_Y}
					width={WIN_W}
					height={WIN_H}
					fill="url(#lh-sky)"
				/>
				<path
					d={`M ${WIN_X} ${WIN_Y + WIN_H * 0.82} Q ${WIN_X + WIN_W * 0.4} ${WIN_Y + WIN_H * 0.74} ${WIN_X + WIN_W} ${WIN_Y + WIN_H * 0.8} L ${WIN_X + WIN_W} ${SILL_Y} L ${WIN_X} ${SILL_Y} Z`}
					fill="#d7b25e"
				/>

				{/* The figure standing out on the dunes */}
				{isFigureVisible(frame) ? (
					<g
						opacity={0.85}
						transform={`translate(${WIN_X + WIN_W * 0.66}, ${WIN_Y + WIN_H * 0.58})`}
					>
						<ellipse cx={0} cy={0} rx={13} ry={16} fill="#1a120a" />
						<path
							d="M -20 14 Q 0 6 20 14 L 16 120 L 6 120 L 3 72 L -3 72 L -6 120 L -16 120 Z"
							fill="#1a120a"
						/>
						<path
							d="M -20 16 L -28 92 L -22 92 Z M 20 16 L 28 92 L 22 92 Z"
							fill="#1a120a"
						/>
					</g>
				) : null}

				{/* Window frame and mullions */}
				<g fill="#1b1208">
					<rect x={WIN_X} y={WIN_Y} width={WIN_W} height={22} />
					<rect x={WIN_X} y={WIN_Y} width={22} height={WIN_H} />
					<rect x={WIN_X + WIN_W - 22} y={WIN_Y} width={22} height={WIN_H} />
					<rect x={WIN_X + WIN_W / 2 - 9} y={WIN_Y} width={18} height={WIN_H} />
					<rect x={WIN_X} y={WIN_Y + WIN_H * 0.4} width={WIN_W} height={18} />
				</g>
				{/* Open casement swung inward on the left */}
				<polygon
					points={`${WIN_X - 10},${WIN_Y + 10} ${WIN_X - 50},${WIN_Y + 40} ${WIN_X - 50},${SILL_Y - 40} ${WIN_X - 10},${SILL_Y - 20}`}
					fill="#140d06"
				/>

				{/* Sand drifted in over the sill and onto the floor */}
				<path
					d={`M ${WIN_X - 60} ${SILL_Y + 40} Q ${WIN_X + 40} ${SILL_Y - 70} ${WIN_X + WIN_W / 2} ${SILL_Y - 60} Q ${WIN_X + WIN_W - 30} ${SILL_Y - 55} ${WIN_X + WIN_W + 80} ${SILL_Y + 50} Z`}
					fill="url(#lh-sand)"
				/>
				<ellipse
					cx={WIN_X + WIN_W / 2}
					cy={SILL_Y + 60}
					rx={WIN_W * 0.75}
					ry={40}
					fill="#a87a34"
					opacity={0.6}
				/>

				{/* Overexposed bloom around the window */}
				<rect
					x={WIN_X - 30}
					y={WIN_Y - 30}
					width={WIN_W + 60}
					height={WIN_H + 60}
					fill="#ffe9a8"
					opacity={0.35}
					style={{filter: 'blur(40px)', mixBlendMode: 'screen'}}
				/>

				{dust}
			</svg>
		</LiminalVhsHorror>
	);
};

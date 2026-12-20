import React from 'react';

const ICON = 46;

const Instagram: React.FC = () => (
	<svg width={ICON} height={ICON} viewBox="0 0 48 48">
		<defs>
			<linearGradient id="omni-ig" x1="0" y1="1" x2="1" y2="0">
				<stop offset="0" stopColor="#fdc468" />
				<stop offset="0.45" stopColor="#e1306c" />
				<stop offset="1" stopColor="#833ab4" />
			</linearGradient>
		</defs>
		<rect x={4} y={4} width={40} height={40} rx={12} fill="url(#omni-ig)" />
		<rect x={12} y={12} width={24} height={24} rx={8} fill="none" stroke="#fff" strokeWidth={3.4} />
		<circle cx={24} cy={24} r={5.6} fill="none" stroke="#fff" strokeWidth={3.4} />
		<circle cx={31.5} cy={16.5} r={2} fill="#fff" />
	</svg>
);

const TikTokPath =
	'M26 6h6c.4 4 3.5 7 8 7.5v6c-3 0-5.8-1-8-2.7V30a9.5 9.5 0 1 1-9.5-9.5v6.2a3.5 3.5 0 1 0 3.5 3.3V6z';

const TikTok: React.FC = () => (
	<svg width={ICON} height={ICON} viewBox="0 0 48 48">
		<rect x={4} y={4} width={40} height={40} rx={12} fill="#0b0b10" />
		<g transform="translate(4 4) scale(0.83)">
			<path d={TikTokPath} fill="#25f4ee" transform="translate(-1.6 -1.6)" />
			<path d={TikTokPath} fill="#fe2c55" transform="translate(1.6 1.6)" />
			<path d={TikTokPath} fill="#ffffff" />
		</g>
	</svg>
);

const Facebook: React.FC = () => (
	<svg width={ICON} height={ICON} viewBox="0 0 48 48">
		<rect x={4} y={4} width={40} height={40} rx={12} fill="#1877f2" />
		<path
			d="M26.5 43V27.5h5.2l.9-6.2h-6.1v-3.9c0-1.8.8-3.2 3.3-3.2h3V8.8c-.6-.1-2.4-.3-4.4-.3-4.5 0-7.2 2.7-7.2 7.6v5.2H16v6.2h5.2V43z"
			fill="#fff"
		/>
	</svg>
);

const YouTube: React.FC = () => (
	<svg width={ICON} height={ICON} viewBox="0 0 48 48">
		<rect x={3} y={9} width={42} height={30} rx={9} fill="#ff0000" />
		<path d="M20 17.5v13l11-6.5z" fill="#fff" />
	</svg>
);

/**
 * Bar identitas channel. Selalu tampil dari frame pertama sampai terakhir.
 * Dibuat kecil, setengah transparan, dan berada di atas tokoh,
 * supaya tidak menutupi adegan.
 */
export const SocialBar: React.FC<{channel: string; topOffset: number}> = ({
	channel,
	topOffset,
}) => {
	return (
		<div
			style={{
				position: 'absolute',
				top: topOffset,
				left: 0,
				right: 0,
				display: 'flex',
				justifyContent: 'center',
				pointerEvents: 'none',
			}}
		>
			<div
				style={{
					display: 'flex',
					alignItems: 'center',
					gap: 14,
					padding: '10px 26px 10px 18px',
					borderRadius: 999,
					background: 'rgba(8, 10, 18, 0.58)',
					border: '2px solid rgba(255,255,255,0.22)',
					boxShadow: '0 6px 24px rgba(0,0,0,0.28)',
				}}
			>
				<Instagram />
				<TikTok />
				<Facebook />
				<YouTube />
				<div
					style={{
						marginLeft: 8,
						color: '#fff',
						fontFamily:
							'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
						fontWeight: 800,
						fontSize: 36,
						letterSpacing: 0.3,
						textShadow: '0 2px 6px rgba(0,0,0,0.5)',
						whiteSpace: 'nowrap',
					}}
				>
					{channel}
				</div>
			</div>
		</div>
	);
};

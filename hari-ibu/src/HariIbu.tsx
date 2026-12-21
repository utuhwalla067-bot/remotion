import React from 'react';
import {
	AbsoluteFill,
	Easing,
	Img,
	delayRender,
	continueRender,
	interpolate,
	random,
	staticFile,
	useCurrentFrame,
} from 'remotion';
import '@fontsource/cinzel/700.css';
import '@fontsource/cinzel/900.css';
import '@fontsource/great-vibes/400.css';
import '@fontsource/montserrat/600.css';
import '@fontsource/montserrat/800.css';
import '@fontsource/playfair-display/600-italic.css';
import '@fontsource/playfair-display/700-italic.css';
import '@fontsource/playfair-display/700.css';

export const W = 1080;
export const H = 1350;
export const FPS = 30;
export const DURATION = 750; // 25 detik

const s = (sec: number) => Math.round(sec * FPS);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const prog = (f: number, a: number, b: number, e: (t: number) => number = Easing.out(Easing.cubic)) =>
	e(clamp01((f - a) / (b - a)));
const backOut = Easing.out(Easing.back(1.6));
const outExpo = Easing.out(Easing.exp);

const RED = '#c4001d';
const DARK = '#6e000f';
const GOLD = '#f2c14e';

const FONT_CINZEL = 'Cinzel, serif';
const FONT_SCRIPT = '"Great Vibes", cursive';
const FONT_SANS = 'Montserrat, sans-serif';
const FONT_SERIF = '"Playfair Display", serif';

/* ------------------------------------------------------------------ */
/* Background: sunburst + corner ribbons + dust + light               */
/* ------------------------------------------------------------------ */
const Background: React.FC<{frame: number}> = ({frame}) => {
	const rot = (6 * frame) / DURATION; // 1 periode garis = seamless loop
	const pulse = 0.5 + 0.5 * Math.sin((2 * Math.PI * frame) / DURATION * 5);
	return (
		<AbsoluteFill style={{background: '#fbf7f6'}}>
			<div
				style={{
					position: 'absolute',
					left: -900,
					top: -600,
					width: W + 1800,
					height: H + 1200,
					background: `repeating-conic-gradient(from ${rot}deg at 50% 50%, #ffffff 0deg 3deg, #ebe6e6 3deg 6deg)`,
					transform: 'translate(0px, -10px)',
				}}
			/>
			<AbsoluteFill
				style={{
					background: `radial-gradient(ellipse 60% 42% at 50% 40%, rgba(255,255,255,${0.9 + pulse * 0.1}) 0%, rgba(255,255,255,0.0) 70%)`,
				}}
			/>
			<AbsoluteFill
				style={{
					background:
						'radial-gradient(ellipse 85% 75% at 50% 50%, rgba(0,0,0,0) 55%, rgba(120,0,20,0.20) 100%)',
				}}
			/>
		</AbsoluteFill>
	);
};

const Ribbons: React.FC<{frame: number}> = ({frame}) => {
	const inP = prog(frame, 0, s(1.6), Easing.out(Easing.exp));
	const outP = prog(frame, s(23.6), s(24.8), Easing.in(Easing.cubic));
	const p = inP * (1 - outP);
	const sway = Math.sin((2 * Math.PI * frame) / DURATION * 2);
	const sway2 = Math.cos((2 * Math.PI * frame) / DURATION * 3);
	return (
		<>
			<div
				style={{
					position: 'absolute',
					right: 0,
					top: 0,
					width: 470,
					transformOrigin: '100% 0%',
					transform: `translate(${(1 - p) * 640}px, ${(1 - p) * -420}px) rotate(${sway * 1.4}deg) scale(${1 + (1 - p) * 0.9 + sway2 * 0.015})`,
					filter: 'drop-shadow(0 14px 18px rgba(80,0,10,0.35))',
				}}
			>
				<Img src={staticFile('ribbon_tr.png')} style={{width: '100%', display: 'block'}} />
			</div>
			<div
				style={{
					position: 'absolute',
					left: 0,
					bottom: 0,
					width: 470,
					transformOrigin: '0% 100%',
					transform: `translate(${(1 - p) * -640}px, ${(1 - p) * 420}px) rotate(${sway2 * 1.4}deg) scale(${1 + (1 - p) * 0.9 + sway * 0.015})`,
					filter: 'drop-shadow(0 -14px 18px rgba(80,0,10,0.35))',
				}}
			>
				<Img src={staticFile('ribbon_bl.png')} style={{width: '100%', display: 'block'}} />
			</div>
		</>
	);
};

const Dust: React.FC<{frame: number}> = ({frame}) => {
	const items = React.useMemo(
		() =>
			new Array(46).fill(0).map((_, i) => {
				const r = (k: string) => random(`dust-${i}-${k}`);
				return {
					x: r('x') * W,
					y0: r('y') * (H + 200),
					size: 6 + r('s') * 20,
					speed: 1 + Math.floor(r('v') * 2), // siklus bulat -> loop mulus
					phase: r('p') * Math.PI * 2,
					hue: r('h'),
					drift: 10 + r('d') * 40,
				};
			}),
		[],
	);
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{items.map((it, i) => {
				const y = (((it.y0 - (frame / DURATION) * (H + 200) * it.speed) % (H + 200)) + (H + 200)) % (H + 200) - 100;
				const x = it.x + Math.sin((2 * Math.PI * frame) / DURATION * it.speed + it.phase) * it.drift;
				const tw = 0.5 + 0.5 * Math.sin((2 * Math.PI * frame * 3) / DURATION + it.phase);
				const col = it.hue < 0.55 ? '255,205,100' : it.hue < 0.8 ? '255,70,80' : '255,255,255';
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: x,
							top: y,
							width: it.size,
							height: it.size,
							borderRadius: '50%',
							background: `radial-gradient(circle, rgba(${col},${0.55 + tw * 0.45}) 0%, rgba(${col},0) 70%)`,
							filter: it.size > 14 ? 'blur(2px)' : undefined,
						}}
					/>
				);
			})}
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ */
/* Text helpers                                                        */
/* ------------------------------------------------------------------ */
const redFill = 'linear-gradient(180deg,#ff5a5a 0%,#e3132d 38%,#a1001a 52%,#d4182f 78%,#ff4d4d 100%)';

const Sparkle: React.FC<{x: number; y: number; size: number; t: number; delay: number}> = ({x, y, size, t, delay}) => {
	const k = Math.max(0, Math.sin(((t - delay) / 40) * Math.PI)) ** 2;
	return (
		<div
			style={{
				position: 'absolute',
				left: x - size / 2,
				top: y - size / 2,
				width: size,
				height: size,
				opacity: k,
				transform: `scale(${0.3 + k * 0.9}) rotate(${k * 45}deg)`,
				background:
					'conic-gradient(from 0deg, transparent 0 20deg, #fff 45deg, transparent 70deg 110deg, #fff 135deg, transparent 160deg 200deg, #fff 225deg, transparent 250deg 290deg, #fff 315deg, transparent 340deg)',
				WebkitMaskImage: 'radial-gradient(circle, #000 0%, rgba(0,0,0,0) 70%)',
				filter: `drop-shadow(0 0 ${size / 6}px ${GOLD})`,
			}}
		/>
	);
};

/* HARI IBU: tiga lapis (ekstrusi, outline emas, isi gradien) + animasi per huruf */
const BigTitle: React.FC<{text: string; lt: number; size: number}> = ({text, lt, size}) => {
	const chars = text.split('');
	const shine = prog(lt, 70, 110, Easing.inOut(Easing.cubic));
	const render = (layer: 'ext' | 'gold' | 'fill') => (
		<>
			{chars.map((c, i) => {
				const p = prog(lt, 22 + i * 3, 22 + i * 3 + 20, backOut);
				const op = prog(lt, 22 + i * 3, 22 + i * 3 + 8, Easing.linear);
				const base: React.CSSProperties = {
					display: 'inline-block',
					whiteSpace: 'pre',
					transform: `translateY(${(1 - p) * 140}px) scale(${1 + (1 - p) * 0.7}) rotateX(${(1 - p) * 50}deg)`,
					opacity: op,
					filter: `blur(${(1 - p) * 16}px)`,
				};
				if (layer === 'ext') {
					const shadows: string[] = [];
					for (let d = 1; d <= 16; d++) {
						const t = d / 16;
						const r = Math.round(150 - 100 * t);
						shadows.push(`0 ${d}px 0 rgb(${r},0,${Math.round(18 - 8 * t)})`);
					}
					shadows.push('0 36px 40px rgba(60,0,10,0.45)');
					return (
						<span key={i} style={{...base, color: '#7a0014', textShadow: shadows.join(',')}}>
							{c}
						</span>
					);
				}
				if (layer === 'gold') {
					return (
						<span
							key={i}
							style={{...base, color: GOLD, WebkitTextStroke: '9px #f6cf6a'}}
						>
							{c}
						</span>
					);
				}
				return (
					<span
						key={i}
						style={{
							...base,
							color: 'transparent',
							backgroundImage: `linear-gradient(105deg, rgba(255,255,255,0) ${shine * 140 - 40}%, rgba(255,255,255,0.95) ${shine * 140 - 25}%, rgba(255,255,255,0) ${shine * 140 - 10}%), ${redFill}`,
							backgroundSize: `${text.length * 100}% 100%, 100% 100%`,
							backgroundPosition: `${-i * 100}% 0, 0 0`,
							WebkitBackgroundClip: 'text',
							backgroundClip: 'text',
						}}
					>
						{c}
					</span>
				);
			})}
		</>
	);
	const style: React.CSSProperties = {
		fontFamily: FONT_CINZEL,
		fontWeight: 900,
		fontSize: size,
		lineHeight: 1,
		letterSpacing: 6,
		whiteSpace: 'pre',
		perspective: 800,
	};
	return (
		<div style={{position: 'relative', ...style}}>
			<div style={{position: 'absolute', left: 0, top: 0}}>{render('ext')}</div>
			<div style={{position: 'absolute', left: 0, top: 0}}>{render('gold')}</div>
			<div style={{position: 'relative'}}>{render('fill')}</div>
		</div>
	);
};

/* ------------------------------------------------------------------ */
/* Hero lockup: Mengucapkan / Selamat / HARI IBU / ke [98] / tanggal   */
/* ------------------------------------------------------------------ */
const Hero: React.FC<{lt: number; opacity: number; exit: number; dy: number}> = ({lt, opacity, exit, dy}) => {
	const mengP = prog(lt, 0, 22);
	const selP = prog(lt, 14, 52, Easing.inOut(Easing.cubic));
	const keP = prog(lt, 62, 84, backOut);
	const logoP = prog(lt, 58, 92, Easing.out(Easing.back(2.2)));
	const dateP = prog(lt, 78, 104, outExpo);
	const slam = Math.max(0, 1 - Math.abs(lt - 46) / 8);
	const raysRot = lt * 0.6;
	return (
		<AbsoluteFill
			style={{
				opacity,
				transform: `translate(${Math.sin(lt * 3.1) * slam * 6}px, ${dy + Math.cos(lt * 4.3) * slam * 8}px) scale(${1 + exit * 0.35})`,
				transformOrigin: '50% 45%',
				filter: exit > 0 ? `blur(${exit * 18}px)` : undefined,
			}}
		>
			{/* anamorphic flare saat judul menghantam */}
			<div
				style={{
					position: 'absolute',
					left: 0,
					top: 425,
					width: W,
					height: 8,
					opacity: Math.max(0, 1 - Math.abs(lt - 48) / 22) * 0.9,
					transform: `scaleX(${0.2 + prog(lt, 40, 70) * 1.2})`,
					background:
						'linear-gradient(90deg, rgba(255,190,80,0) 0%, rgba(255,205,110,0.95) 50%, rgba(255,190,80,0) 100%)',
					filter: 'blur(4px)',
				}}
			/>
			{/* Mengucapkan */}
			<div
				style={{
					position: 'absolute',
					top: 142,
					left: 0,
					width: W,
					textAlign: 'center',
					fontFamily: FONT_SERIF,
					fontStyle: 'italic',
					fontWeight: 600,
					fontSize: 40,
					letterSpacing: 7,
					color: DARK,
					opacity: mengP,
					transform: `translateY(${(1 - mengP) * 20}px)`,
					display: 'flex',
					justifyContent: 'center',
					alignItems: 'center',
					gap: 22,
				}}
			>
				<span style={{width: 150 * mengP, height: 3, background: `linear-gradient(90deg, transparent, ${GOLD})`}} />
				Mengucapkan
				<span style={{width: 150 * mengP, height: 3, background: `linear-gradient(270deg, transparent, ${GOLD})`}} />
			</div>

			{/* Selamat */}
			<div
				style={{
					position: 'absolute',
					top: 196,
					left: 0,
					width: W,
					textAlign: 'center',
					fontFamily: FONT_SCRIPT,
					fontSize: 160,
					lineHeight: 1.1,
					color: RED,
					WebkitTextStroke: '2px #fff',
					textShadow: `0 6px 0 ${DARK}, 0 14px 24px rgba(90,0,15,0.35)`,
					WebkitMaskImage: `linear-gradient(90deg, #000 ${selP * 130 - 30}%, rgba(0,0,0,0) ${selP * 130}%)`,
					maskImage: `linear-gradient(90deg, #000 ${selP * 130 - 30}%, rgba(0,0,0,0) ${selP * 130}%)`,
				}}
			>
				Selamat
			</div>

			{/* HARI IBU */}
			<div
				style={{
					position: 'absolute',
					top: 340,
					left: 0,
					width: W,
					display: 'flex',
					justifyContent: 'center',
				}}
			>
				<BigTitle text="HARI IBU" lt={lt} size={170} />
			</div>
			{[
				[110, 390, 46, 70],
				[975, 420, 38, 82],
				[840, 350, 30, 96],
				[200, 520, 34, 60],
			].map(([x, y, sz, d], i) => (
				<Sparkle key={i} x={x} y={y} size={sz} t={lt} delay={d} />
			))}

			{/* ke 98 + tanggal */}
			<div
				style={{
					position: 'absolute',
					left: 185,
					top: 590,
					fontFamily: FONT_SCRIPT,
					fontSize: 120,
					color: RED,
					textShadow: `0 4px 0 ${DARK}`,
					opacity: keP,
					transform: `scale(${keP}) rotate(${(1 - keP) * -20}deg)`,
				}}
			>
				ke
			</div>
			<div
				style={{
					position: 'absolute',
					left: 540 - 131,
					top: 515,
					width: 262,
					height: 280,
					opacity: clamp01(logoP * 2),
					transform: `scale(${0.2 + logoP * 0.8}) rotate(${(1 - logoP) * -14}deg)`,
				}}
			>
				<div
					style={{
						position: 'absolute',
						left: -110,
						top: -80,
						width: 482,
						height: 440,
						borderRadius: '50%',
						background: `repeating-conic-gradient(from ${raysRot}deg, rgba(255,214,120,0.55) 0deg 4deg, rgba(255,255,255,0) 4deg 12deg)`,
						WebkitMaskImage: 'radial-gradient(circle, #000 15%, rgba(0,0,0,0) 68%)',
						opacity: 0.8,
					}}
				/>
				<Img
					src={staticFile('logo98c.png')}
					style={{
						position: 'relative',
						width: 262,
						height: 280,
						filter: 'drop-shadow(0 10px 14px rgba(80,0,10,0.25))',
					}}
				/>
			</div>
			<div
				style={{
					position: 'absolute',
					left: 728,
					top: 548,
					width: 300,
					opacity: dateP,
					transform: `translateX(${(1 - dateP) * 90}px)`,
					textAlign: 'left',
					borderLeft: `4px solid ${GOLD}`,
					paddingLeft: 26,
				}}
			>
				<div
					style={{
						fontFamily: FONT_CINZEL,
						fontWeight: 900,
						fontSize: 120,
						lineHeight: 1,
						backgroundImage: redFill,
						WebkitBackgroundClip: 'text',
						backgroundClip: 'text',
						color: 'transparent',
						filter: `drop-shadow(0 5px 0 ${DARK})`,
					}}
				>
					21
				</div>
				<div
					style={{
						fontFamily: FONT_SANS,
						fontWeight: 800,
						fontSize: 37,
						letterSpacing: 5,
						color: DARK,
						marginTop: 4,
					}}
				>
					DESEMBER
				</div>
				<div
					style={{
						fontFamily: FONT_SANS,
						fontWeight: 800,
						fontSize: 37,
						letterSpacing: 10,
						color: RED,
					}}
				>
					2026
				</div>
			</div>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ */
/* Panel sinematik (Act 2)                                             */
/* ------------------------------------------------------------------ */
type PanelDef = {
	start: number;
	end: number;
	kind: 'photo' | 'cutout';
	src: string;
	caption: string;
	sub: string;
	bg: string;
	imgW?: number;
	aspect?: number;
};

const PANELS: PanelDef[] = [
	{
		start: s(5.4),
		end: s(9.0),
		kind: 'photo',
		src: 'kartini.jpg',
		aspect: 1080 / 602,
		caption: 'Semangat Perjuangan Perempuan Indonesia',
		sub: 'Warisan yang terus menyala',
		bg: '#3a1f12',
	},
	{
		start: s(8.6),
		end: s(12.2),
		kind: 'photo',
		src: 'mars.jpg',
		aspect: 1080 / 596,
		caption: 'Kasih Ibu Sepanjang Masa',
		sub: 'Rumah pertama tempat kita belajar mencinta',
		bg: '#2f5a24',
	},
	{
		start: s(11.8),
		end: s(15.4),
		kind: 'cutout',
		src: 'family.png',
		caption: 'Ibu, Pelita Keluarga',
		sub: 'Cinta pertama dan terbaik',
		bg: 'linear-gradient(135deg,#ffe3ea 0%,#ffc2d1 55%,#ff9fb8 100%)',
		imgW: 760,
	},
	{
		start: s(15.0),
		end: s(18.4),
		kind: 'cutout',
		src: 'belanegara.png',
		caption: 'Bersama Merajut Indonesia',
		sub: 'Perempuan hebat, bangsa yang kuat',
		bg: 'linear-gradient(135deg,#fff6ec 0%,#ffe0cc 55%,#ffb9a3 100%)',
		imgW: 680,
	},
];

const PANEL = {x: 70, y: 285, w: 940, h: 800};

const Panel: React.FC<{def: PanelDef; frame: number; index: number}> = ({def, frame, index}) => {
	const lt = frame - def.start;
	if (frame < def.start - 1 || frame > def.end + 1) return null;
	const dur = def.end - def.start;
	const enter = prog(frame, def.start, def.start + 16, Easing.inOut(Easing.cubic));
	const exit = prog(frame, def.end - 14, def.end, Easing.in(Easing.cubic));
	const kb = clamp01(lt / dur);
	const dir = index % 2 === 0 ? 1 : -1;
	const tx = dir * (-14 + 28 * kb);
	const capP = prog(lt, 18, 40, outExpo);
	const subP = prog(lt, 28, 50, outExpo);
	const wipe = enter * 135;
	return (
		<div
			style={{
				position: 'absolute',
				left: PANEL.x,
				top: PANEL.y,
				width: PANEL.w,
				height: PANEL.h,
				opacity: 1 - exit,
				transform: `scale(${1 + exit * 0.06})`,
				filter: exit > 0 ? `blur(${exit * 8}px)` : undefined,
			}}
		>
			<div
				style={{
					position: 'absolute',
					inset: 0,
					borderRadius: 22,
					overflow: 'hidden',
					background: def.bg,
					clipPath: `polygon(0 0, ${wipe}% 0, ${wipe - 25}% 100%, 0 100%)`,
					boxShadow: '0 30px 60px rgba(60,0,10,0.45)',
				}}
			>
				{def.kind === 'photo' ? (
					<Img
						src={staticFile(def.src)}
						style={{
							position: 'absolute',
							left: 0,
							top: 0,
							height: PANEL.h,
							width: PANEL.h * (def.aspect ?? 1.8),
							maxWidth: 'none',
							transformOrigin: '30% 40%',
							transform: `translateX(${-(PANEL.h * (def.aspect ?? 1.8) - PANEL.w) * 0.62 * Easing.inOut(Easing.quad)(kb)}px) scale(${1.07 - 0.07 * kb})`,
						}}
					/>
				) : (
					<div
						style={{
							position: 'absolute',
							inset: 0,
							display: 'flex',
							justifyContent: 'center',
							alignItems: 'center',
							transform: `translateX(${tx * 0.5}px) scale(${1.1 - 0.1 * kb})`,
						}}
					>
						<Img
							src={staticFile(def.src)}
							style={{width: def.imgW, marginTop: -90, filter: 'drop-shadow(0 12px 16px rgba(90,0,20,0.25))'}}
						/>
					</div>
				)}
				<AbsoluteFill
					style={{
						background:
							'linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(40,0,8,0.82) 100%), radial-gradient(ellipse 90% 90% at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.35) 100%)',
					}}
				/>
				{/* lower third */}
				<div style={{position: 'absolute', left: 44, bottom: 40, right: 44}}>
					<div
						style={{
							height: 4,
							width: 140 * capP,
							background: `linear-gradient(90deg, ${GOLD}, rgba(242,193,78,0))`,
							marginBottom: 14,
						}}
					/>
					<div
						style={{
							fontFamily: FONT_SERIF,
							fontStyle: 'italic',
							fontWeight: 700,
							fontSize: 46,
							color: '#fff',
							textShadow: '0 3px 14px rgba(0,0,0,0.6)',
							opacity: capP,
							transform: `translateY(${(1 - capP) * 30}px)`,
						}}
					>
						{def.caption}
					</div>
					<div
						style={{
							fontFamily: FONT_SANS,
							fontWeight: 600,
							fontSize: 22,
							letterSpacing: 4,
							textTransform: 'uppercase',
							color: GOLD,
							marginTop: 8,
							opacity: subP,
							transform: `translateY(${(1 - subP) * 20}px)`,
						}}
					>
						{def.sub}
					</div>
				</div>
			</div>
			{/* garis tepi emas */}
			<div
				style={{
					position: 'absolute',
					inset: -6,
					border: `3px solid ${GOLD}`,
					borderRadius: 28,
					opacity: enter * (1 - exit),
					boxShadow: `0 0 30px rgba(242,193,78,0.6), inset 0 0 20px rgba(242,193,78,0.35)`,
				}}
			/>
			{/* streak anamorphic saat transisi */}
			<div
				style={{
					position: 'absolute',
					left: -200,
					right: -200,
					top: PANEL.h * 0.5 - 3,
					height: 6,
					opacity: Math.max(0, 1 - Math.abs(lt - 8) / 10),
					background:
						'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,230,170,0.95) 50%, rgba(255,255,255,0) 100%)',
					filter: 'blur(3px)',
					mixBlendMode: 'screen',
				}}
			/>
		</div>
	);
};

const Act2: React.FC<{frame: number}> = ({frame}) => {
	const a = prog(frame, s(5.5), s(6.3), Easing.out(Easing.cubic)) * (1 - prog(frame, s(17.9), s(18.5), Easing.in(Easing.cubic)));
	const lineW = 130 * a;
	return (
		<>
			<div
				style={{
					position: 'absolute',
					top: 222,
					left: 0,
					width: W,
					display: 'flex',
					justifyContent: 'center',
					alignItems: 'center',
					gap: 20,
					opacity: a,
					transform: `translateY(${(1 - a) * -20}px)`,
				}}
			>
				<span style={{width: lineW, height: 3, background: `linear-gradient(90deg, transparent, ${GOLD})`}} />
				<span
					style={{
						fontFamily: FONT_CINZEL,
						fontWeight: 900,
						fontSize: 40,
						letterSpacing: 8,
						color: RED,
						textShadow: `0 3px 0 ${DARK}`,
					}}
				>
					HARI IBU KE-98
				</span>
				<span style={{width: lineW, height: 3, background: `linear-gradient(270deg, transparent, ${GOLD})`}} />
			</div>
			{PANELS.map((d, i) => (
				<Panel key={i} def={d} frame={frame} index={i} />
			))}
		</>
	);
};

/* ------------------------------------------------------------------ */
/* Act 3: tagline + pejabat                                            */
/* ------------------------------------------------------------------ */
const Official: React.FC<{
	side: 'left' | 'right';
	src: string;
	name: string;
	title: string;
	lt: number;
	exit: number;
	pos: string;
}> = ({side, src, name, title, lt, exit, pos}) => {
	const p = prog(lt, 0, 34, Easing.out(Easing.back(1.3)));
	const nameP = prog(lt, 18, 40, outExpo);
	const dir = side === 'left' ? -1 : 1;
	const shine = prog(lt, 40, 90, Easing.inOut(Easing.cubic));
	return (
		<div
			style={{
				position: 'absolute',
				top: 896,
				[side]: 40,
				width: 340,
				opacity: clamp01(p * 1.5) * (1 - exit),
				transform: `translate(${dir * (1 - p) * 360 + dir * exit * 360}px, ${(1 - p) * 120}px)`,
			}}
		>
			<div
				style={{
					position: 'relative',
					width: 340,
					height: 300,
					borderRadius: '22px 22px 0 0',
					overflow: 'hidden',
					background: '#000',
					border: `4px solid ${GOLD}`,
					borderBottom: 'none',
					boxShadow: `0 18px 40px rgba(60,0,10,0.5), 0 0 24px rgba(242,193,78,0.55)`,
				}}
			>
				<Img
					src={staticFile(src)}
					style={{
						width: '100%',
						height: '100%',
						objectFit: 'cover',
						objectPosition: pos,
						transform: `scale(${1.06 - 0.06 * p})`,
					}}
				/>
				<div
					style={{
						position: 'absolute',
						inset: 0,
						background: `linear-gradient(105deg, rgba(255,255,255,0) ${shine * 150 - 50}%, rgba(255,255,255,0.35) ${shine * 150 - 30}%, rgba(255,255,255,0) ${shine * 150 - 10}%)`,
					}}
				/>
			</div>
			<div
				style={{
					width: 340,
					boxSizing: 'border-box',
					padding: '10px 8px 12px',
					textAlign: 'center',
					background: `linear-gradient(180deg, ${RED}, #8e0016)`,
					border: `4px solid ${GOLD}`,
					borderTop: `3px solid ${GOLD}`,
					borderRadius: '0 0 22px 22px',
					boxShadow: '0 18px 30px rgba(60,0,10,0.4)',
					opacity: nameP,
				}}
			>
				<div
					style={{
						fontFamily: FONT_SANS,
						fontWeight: 800,
						fontSize: 21,
						letterSpacing: 0.5,
						color: '#fff',
						whiteSpace: 'nowrap',
					}}
				>
					{name}
				</div>
				<div
					style={{
						fontFamily: FONT_SANS,
						fontWeight: 600,
						fontSize: 13.5,
						letterSpacing: 1,
						color: GOLD,
						marginTop: 4,
						whiteSpace: 'nowrap',
					}}
				>
					{title}
				</div>
			</div>
		</div>
	);
};

const Act3: React.FC<{frame: number}> = ({frame}) => {
	const t0 = s(17.9);
	const lt = frame - t0;
	if (lt < -2) return null;
	const exit = prog(frame, s(23.3), s(24.4), Easing.in(Easing.cubic));
	const words = ['Perempuan', 'Berdaya,', 'Indonesia', 'Berjaya;', 'Menyongsong', 'Indonesia', 'Emas', '2045'];
	const boxP = prog(lt, 30, 56, outExpo);
	const famP = prog(lt, 48, 80, Easing.out(Easing.back(1.8)));
	return (
		<>
			{/* tagline */}
			<div
				style={{
					position: 'absolute',
					left: 60,
					top: 790,
					width: 960,
					height: 96,
					boxSizing: 'border-box',
					borderRadius: 50,
					background: 'rgba(255,255,255,0.88)',
					border: `3px solid ${GOLD}`,
					boxShadow: '0 12px 30px rgba(90,0,15,0.25), inset 0 0 0 4px rgba(255,255,255,0.6)',
					opacity: boxP * (1 - exit),
					transform: `scaleX(${0.6 + 0.4 * boxP}) translateY(${exit * 40}px)`,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					textAlign: 'center',
				}}
			>
				<div
					style={{
						fontFamily: FONT_SERIF,
						fontStyle: 'italic',
						fontWeight: 700,
						fontSize: 37,
						lineHeight: 1.22,
						color: DARK,
						width: 880,
					}}
				>
					{words.map((w, i) => {
						const p = prog(lt, 44 + i * 5, 44 + i * 5 + 16, outExpo);
						const isGold = i >= 6;
						return (
							<React.Fragment key={i}>
								{i === 4 ? <br /> : null}
								<span
									style={{
										display: 'inline-block',
										opacity: p,
										transform: `translateY(${(1 - p) * 24}px)`,
										filter: `blur(${(1 - p) * 6}px)`,
										marginRight: 10,
										color: isGold ? RED : DARK,
									}}
								>
									{i === 0 ? '“' : ''}
									{w}
									{i === words.length - 1 ? '”' : ''}
								</span>
							</React.Fragment>
						);
					})}
				</div>
			</div>

			{/* ilustrasi keluarga di antara kedua pejabat */}
			<div
				style={{
					position: 'absolute',
					left: 400,
					top: 925,
					width: 280,
					opacity: famP * (1 - exit),
					transform: `scale(${0.4 + famP * 0.6}) translateY(${exit * 80}px)`,
				}}
			>
				<Img src={staticFile('family.png')} style={{width: 280, filter: 'drop-shadow(0 8px 10px rgba(90,0,20,0.25))'}} />
			</div>

			<Official
				side="left"
				src="bupati.jpg"
				name="H. HALIKINNOR, SH, MM"
				title="BUPATI KOTAWARINGIN TIMUR"
				lt={lt - 6}
				exit={exit}
				pos="50% 0%"
			/>
			<Official
				side="right"
				src="wabup.jpg"
				name="IRAWATI, S.Pd., M.A.P"
				title="WAKIL BUPATI KOTAWARINGIN TIMUR"
				lt={lt - 14}
				exit={exit}
				pos="50% 0%"
			/>
		</>
	);
};

/* ------------------------------------------------------------------ */
/* Header + footer (selalu ada)                                        */
/* ------------------------------------------------------------------ */
const Header: React.FC<{frame: number}> = ({frame}) => {
	const inP = prog(frame, s(0.4), s(1.4), outExpo);
	const outP = prog(frame, s(24.0), s(24.7), Easing.in(Easing.cubic));
	const o = inP * (1 - outP);
	const t1 = prog(frame, s(0.7), s(1.7), outExpo);
	const glint = prog(frame, s(1.2), s(2.4), Easing.inOut(Easing.cubic));
	return (
		<div style={{position: 'absolute', left: 34, top: 30, opacity: o, display: 'flex', alignItems: 'center', gap: 18}}>
			<div style={{position: 'relative', width: 88, height: 107, transform: `scale(${0.5 + 0.5 * inP})`}}>
				<Img
					src={staticFile('logokab_c.png')}
					style={{width: 88, height: 107, filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.35))'}}
				/>
				<div
					style={{
						position: 'absolute',
						inset: 0,
						background: `linear-gradient(105deg, rgba(255,255,255,0) ${glint * 150 - 40}%, rgba(255,255,255,0.7) ${glint * 150 - 25}%, rgba(255,255,255,0) ${glint * 150 - 10}%)`,
						WebkitMaskImage: `url(${staticFile('logokab_c.png')})`,
						WebkitMaskSize: '100% 100%',
					}}
				/>
			</div>
			<div
				style={{
					fontFamily: FONT_SANS,
					fontWeight: 800,
					fontSize: 29,
					lineHeight: 1.2,
					letterSpacing: 2.5,
					color: DARK,
					transform: `translateX(${(1 - t1) * -30}px)`,
					opacity: t1,
					textShadow: '0 2px 0 rgba(255,255,255,0.9)',
				}}
			>
				PEMERINTAH KABUPATEN
				<br />
				<span style={{color: RED}}>KOTAWARINGIN TIMUR</span>
			</div>
		</div>
	);
};

const Footer: React.FC<{frame: number}> = ({frame}) => {
	const inP = prog(frame, s(1.2), s(2.4), Easing.out(Easing.cubic));
	const outP = prog(frame, s(23.6), s(24.5), Easing.in(Easing.cubic));
	const y = (1 - inP + outP) * 90;
	const shine = prog(frame, s(2.4), s(4.4), Easing.inOut(Easing.cubic));
	return (
		<div
			style={{
				position: 'absolute',
				left: 0,
				bottom: 0,
				width: W,
				height: 72,
				transform: `translateY(${y}px)`,
				background: `linear-gradient(180deg, #b0001a, #6a000d)`,
				borderTop: `4px solid ${GOLD}`,
				boxSizing: 'border-box',
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'center',
				alignItems: 'center',
				overflow: 'hidden',
			}}
		>
			<div
				style={{
					position: 'absolute',
					inset: 0,
					background: `linear-gradient(105deg, rgba(255,255,255,0) ${shine * 160 - 50}%, rgba(255,255,255,0.28) ${shine * 160 - 30}%, rgba(255,255,255,0) ${shine * 160 - 10}%)`,
				}}
			/>
			<div
				style={{
					fontFamily: FONT_SANS,
					fontWeight: 800,
					fontSize: 18,
					letterSpacing: 2.2,
					color: '#fff',
					lineHeight: 1.45,
					textAlign: 'center',
				}}
			>
				BAGIAN PROTOKOL DAN KOMUNIKASI PIMPINAN
				<br />
				SEKRETARIAT DAERAH KABUPATEN KOTAWARINGIN TIMUR
			</div>
		</div>
	);
};

/* ------------------------------------------------------------------ */
/* Root composition                                                    */
/* ------------------------------------------------------------------ */
export const HariIbu: React.FC = () => {
	const frame = useCurrentFrame();
	const [handle] = React.useState(() => delayRender('fonts'));
	React.useEffect(() => {
		Promise.all([
			document.fonts.load('900 100px Cinzel'),
			document.fonts.load('700 100px Cinzel'),
			document.fonts.load('100px "Great Vibes"'),
			document.fonts.load('800 20px Montserrat'),
			document.fonts.load('600 20px Montserrat'),
			document.fonts.load('italic 700 20px "Playfair Display"'),
			document.fonts.load('italic 600 20px "Playfair Display"'),
		]).then(() => continueRender(handle));
	}, [handle]);

	// kamera: dorongan halus periodik (mulus saat loop)
	const cam = 1 + 0.02 * (1 - Math.cos((2 * Math.PI * frame) / DURATION)) / 2;
	const camX = Math.sin((2 * Math.PI * frame) / DURATION) * 6;

	// Hero (Act 1 lambat, Act 3 cepat)
	const h1 = frame - s(1.3);
	const h1Out = prog(frame, s(5.0), s(5.8), Easing.in(Easing.cubic));
	const h1Op = frame < s(1.3) ? 0 : 1 - h1Out;
	const h3t = (frame - s(17.7)) * 1.5;
	const h3In = prog(frame, s(17.7), s(17.9), Easing.linear);
	const h3Exit = prog(frame, s(23.3), s(24.4), Easing.in(Easing.cubic));

	// kilatan putih saat judul menghantam & saat final
	const flash =
		Math.max(0, 1 - Math.abs(frame - (s(1.3) + 46)) / 6) * 0.55 +
		Math.max(0, 1 - Math.abs(frame - (s(17.7) + 46 / 1.5)) / 6) * 0.4;

	const noiseOffset = `${Math.floor(random(`n${frame}`) * 256)}px ${Math.floor(random(`m${frame}`) * 256)}px`;

	return (
		<AbsoluteFill style={{background: '#fff', overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `scale(${cam}) translateX(${camX}px)`, transformOrigin: '50% 45%'}}>
				<Background frame={frame} />
				<Ribbons frame={frame} />
				<Dust frame={frame} />

				<Hero lt={h1} opacity={h1Op} exit={h1Out} dy={175} />
				<Act2 frame={frame} />
				{frame >= s(17.7) ? (
					<Hero lt={h3t} opacity={h3In * (1 - h3Exit)} exit={h3Exit} dy={0} />
				) : null}
				<Act3 frame={frame} />
			</AbsoluteFill>
			<Header frame={frame} />
			<Footer frame={frame} />

			{/* flash */}
			<AbsoluteFill style={{background: '#fff', opacity: flash, mixBlendMode: 'screen'}} />
			{/* grain + vignette sinematik */}
			<AbsoluteFill
				style={{
					backgroundImage: `url(${staticFile('noise.png')})`,
					backgroundPosition: noiseOffset,
					opacity: 0.07,
					mixBlendMode: 'multiply',
				}}
			/>
			<AbsoluteFill
				style={{
					background:
						'radial-gradient(ellipse 80% 70% at 50% 50%, rgba(0,0,0,0) 60%, rgba(60,0,10,0.28) 100%)',
				}}
			/>
		</AbsoluteFill>
	);
};

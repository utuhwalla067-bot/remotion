import React from 'react';
import {AbsoluteFill, Composition, Img, registerRoot, staticFile} from 'remotion';
import {siInstagram, siTiktok, siFacebook, siYoutube} from 'simple-icons';

// 1280x720 YouTube thumbnail built from the video's baked art.
const Thumb = () => (
  <AbsoluteFill style={{background: 'radial-gradient(circle at 72% 45%, #c98a4a 0%, #5a2a1c 40%, #0d0608 85%)', overflow: 'hidden'}}>
    <Img src={staticFile('book/bg-day.webp')} style={{position: 'absolute', width: 1280, height: 720}} />
    {/* the predator, cut out of paper */}
    <Img src={staticFile('book/predator-0.webp')} style={{position: 'absolute', width: 1800, maxWidth: 'none', left: 130, top: -130, clipPath: 'inset(0 45% 0 0)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(8,3,4,0.95) 0%, rgba(8,3,4,0.8) 42%, rgba(8,3,4,0) 66%)'}} />
    <Img src={staticFile('paper.png')} style={{position: 'absolute', width: 1280, height: 720, opacity: 0.8}} />
    <div style={{position: 'absolute', left: 54, top: 100, fontFamily: "'DejaVu Sans', sans-serif", fontWeight: 900, lineHeight: 1.02, color: '#fff', textShadow: '0 6px 18px #000'}}>
      <div style={{fontSize: 112}}>MEREKA</div>
      <div style={{fontSize: 112}}>DULU</div>
      <div style={{fontSize: 100, color: '#141008', background: '#ffd21f', textShadow: 'none', padding: '6px 20px', marginTop: 14, display: 'inline-block', transform: 'rotate(-2deg)'}}>MANUSIA</div>
      <div style={{fontSize: 36, marginTop: 38, color: '#ffcf8a', letterSpacing: 3}}>KISAH ALL TOMORROWS</div>
    </div>
    <div style={{position: 'absolute', right: 34, top: 28, display: 'flex', gap: 10, alignItems: 'center', opacity: 0.75, fontFamily: "'DejaVu Sans', sans-serif", fontSize: 24, fontWeight: 700, color: '#fff'}}>
      {[siInstagram, siTiktok, siFacebook, siYoutube].map((i) => <svg key={i.slug} width={24} height={24} viewBox="0 0 24 24" fill="#fff"><path d={i.path} /></svg>)}
      OmniSpotClips
    </div>
    <div style={{position: 'absolute', right: 34, bottom: 18, fontFamily: "'DejaVu Sans', sans-serif", fontSize: 18, color: '#fff', opacity: 0.7}}>Ilustrasi: C.M. Kosemen</div>
  </AbsoluteFill>
);
registerRoot(() => <Composition id="Thumb" component={Thumb} width={1280} height={720} fps={24} durationInFrames={1} />);

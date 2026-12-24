/** One function per @scene in script.txt, except @penutup, whose card lives in Short.tsx. t = seconds in the scene, p = 0..1 progress.
 *  Tie every event to the spoken word with said('scene', 'word'). Replace these examples. */
import React from 'react';
import {Mood} from './fx';
import {Dino, ip, P, Print, Rhyncho, Rock} from './lib';
import {pop} from './sets';
import {Dry, GY, Lush, said, Storm, Top, Txt} from './tempat';

const pembuka = (q: P) => (<><Storm {...q}><Dino x={560} y={GY + 40} s={1.05} t={q.t} walk={1} look={1} /></Storm><Top><Txt x={540} y={560} size={150} c="#fff" k={pop(q.t, 0.15)}>HAL PALING</Txt><Txt x={540} y={760} size={190} c="#ffd22e" k={pop(q.t, said('pembuka', 'aneh'))}>ANEH</Txt></Top></>);
const bukti = (q: P) => (<Storm {...q} n={150}><path d="M-60 2000 L60 620 Q540 470 1020 620 L1140 2000Z" fill="#7b6a5c" /><Print x={540} y={1080} s={ip(q.t, [0, 0.35], [3.9, 3])} r={12} /></Storm>);
const tokoh = (q: P) => (<Dry {...q}><Rhyncho x={ip(q.t, [0, 2.4], [-300, 560])} y={GY + 40} s={1.3} t={q.t} walk={q.t < 2.4 ? 1 : 0} look={1} /></Dry>);
const balik = (q: P) => { const w = said('balik', 'berubah'); return (<Lush {...q}><Dino x={ip(q.t, [w - 0.6, w + 0.8], [330, 700])} y={GY + 40} s={1.3} t={q.t} walk={q.t > w - 0.6 ? 1 : 0} look={1} /><Rock x={250} y={GY + 50} s={2.4} c="#7a7466" /></Lush>); };

export const SCENES: Record<string, [(q: P) => React.ReactNode, Mood]> = {pembuka: [pembuka, 'sea'], bukti: [bukti, 'sea'], tokoh: [tokoh, 'land'], balik: [balik, 'land']};
/** The closing card. thumb: a file in public/ with the thumbnail of the full video, or null when there is none; length: its running time. */
export const CLOSING: {line: [string, string]; thumb: string | null; length: string} = {line: ['Mau tahu cerita', 'lengkapnya?'], thumb: null, length: '12:00'};
/** what is seen behind the closing card */
export const BACK = (q: P) => <Storm {...q} n={140} />;

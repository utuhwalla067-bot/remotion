/** One function per @scene in script.txt. t = seconds in the scene, p = 0..1 progress, d = length in seconds.
 *  Tie every event to p at the moment the word is spoken. Replace these four examples. */
import React from 'react';
import {Mood} from './fx';
import {ip, P, Water, Rock, Rhyncho, Dino, Txt} from './lib';
import {Desert, Wet, Green, Board, Big, pop} from './sets';

const pembuka = (q: P) => (<><Wet {...q} dark rain={280}><Water y={930} c="#2b5f74" t={q.t} /></Wet><Big t={q.t} lines={[['JUDUL', 0.9, 90], ['HAL PALING ANEH?', 2.2, 150]]} /></>);
const tokoh = (q: P) => (<Desert {...q} dusk><Rhyncho x={ip(q.p, [0, 0.45], [-300, 900])} y={920} s={1.5} t={q.t} walk={q.p < 0.45 ? 1 : 0} look={1} /><Rock x={1500} y={915} s={1.2} c="#7d3b24" /></Desert>);
const angka = (q: P) => (<Board {...q}><Txt x={960} y={600} size={260 * pop(q.t, q.d * 0.3)} c="#ffd35e">90%</Txt></Board>);
const penutup = (q: P) => (<Green {...q} dawn><Dino x={ip(q.p, [0, 1], [300, 1100])} y={925} s={1} t={q.t} walk={1} /></Green>);

export const SCENES: Record<string, [(q: P) => React.ReactNode, Mood]> = {
  pembuka: [pembuka, 'sea'], tokoh: [tokoh, 'land'], angka: [angka, 'dark'], penutup: [penutup, 'land'],
};

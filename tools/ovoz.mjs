// GPS ovozini yozish: node ovoz.mjs <model papkasi> <chiqish papkasi> [bo'lak] [bo'laklar soni]
// Model: Gapiring by Gapi (https://gapi.uz), Kyutai Pocket TTS asosida, CC BY 4.0. npm i gapiring@0.2
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const [, , MODEL, OUT, P = 0, N = 1] = process.argv, here = path.dirname(fileURLToPath(import.meta.url)), M = JSON.parse(fs.readFileSync(path.join(here, 'ovoz-matn.json'), 'utf8'));
const { Gapiring, wav } = await import(process.env.GAPIRING ? pathToFileURL(process.env.GAPIRING).href : 'gapiring'), tts = await Gapiring.load({ model: 'large', base: MODEL + '/', threads: +process.env.TH || 2 }); fs.mkdirSync(OUT, { recursive: true });
const A = [], G = { voice: 'f1', role: 'assistant_formal', manner: 'neutral' };
for (const [k, t] of Object.entries(M.gps)) A.push([k, t, G]);
for (const [k, t] of Object.entries(M.poyga)) A.push([k, t, { voice: 'f1', role: 'assistant', manner: 'cheerful' }]);
for (const [k, t] of Object.entries(M.manzil)) A.push(['m:' + k, 'Manzil, ' + t + '.', G]);
for (const k of M.kocha) A.push(['k:' + k, k.replace('A. ', '').replace(/[‘’]/g, "'") + '.', G]);
for (const [k, t] of Object.entries(M.yolovchi)) for (const [p, v] of [['a', 'f1'], ['e', 'm1']]) A.push([p + k, t, { voice: v, role: 'emotional', manner: k === 'rahmat' ? 'grateful' : 'friendly' }]);
for (const [k, [t, v, m]] of Object.entries(M.hayot)) A.push([k, t, m ? { voice: v, role: 'emotional', manner: m } : G]);
// har ibora bir necha marta aytiladi, eng yaxshisi keyin tanlanadi (ovoz-yig.py)
const ONLY = process.env.ONLY && process.env.ONLY.split(',').map(Number), R = []; for (const seed of (process.env.SEEDS || '1,2,3').split(',')) A.forEach(([id, text, o], i) => (!ONLY || ONLY.includes(i)) && R.push([id, i, text, { ...o, seed: +seed }]));
if (+P === 0) fs.writeFileSync(path.join(OUT, 'royxat.json'), JSON.stringify(A.map(([id, t], i) => ({ i, id, t })), null, 1));
const end = Date.now() + (+process.env.SEC || 1e9) * 1000;
for (const [, i, text, o] of R.filter((_, k) => k % +N === +P)) { if (Date.now() > end) break; const f = path.join(OUT, `${i}_${o.seed}.wav`); if (fs.existsSync(f)) continue; const t0 = Date.now(), a = await tts.speak(text, o); fs.writeFileSync(f, wav(a)); console.log(i, o.seed, text, (a.length / 24000).toFixed(2) + 's', Date.now() - t0 + 'ms'); }

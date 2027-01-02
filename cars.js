// Mashina modellari. Old tomoni +z.
// Har bir model haqiqiy uzunligi, eni, balandligi va g'ildirak bazasidan quriladi (metr)
const car = o => {
  if (o.nb) { o.L -= .13; o.fo -= .07; }
  const l = o.L / 2, wf = l - o.fo, wr = wf - o.wb, ar = o.r + .05, { cowl, wt, rt, deck, hood, nose, tail, H } = o, dl = l - cowl, k = o.hatch ? 0 : 1, te = tail - .1 * k - (o.hatch ? .03 : 0), b = o.b === undefined ? -.3 : o.b;
  return Object.assign({ wf, wr, tum: .2, bow: .2, end: [.8, .84], bx: 0, sy: (H - 1.47) * .85, sz: cowl - 1.02, py: o.hatch ? .8 : .66, lx: .44, lw: .34, lk: .45, tx: .4, tw: .3, tk: .2,
    top: [[-l, te], [-l + .15, tail - .03 * k], [deck, tail], [deck + .55, Math.max(tail - .03, hood)], [cowl, hood], [cowl + dl * .42, hood - (hood - nose) * .2], [cowl + dl * .78, hood - (hood - nose) * .52], [l - .12, nose + .07], [l, nose]],
    sh: [[-l, te - .05], [-l + .15, tail - .09], [deck, tail - .07], [b, hood - .075], [cowl, hood - .08], [cowl + dl * .42, hood - .08 - (hood - nose) * .16], [cowl + dl * .78, hood - .06 - (hood - nose) * .52], [l - .12, nose + .03], [l, nose - .04]],
    roof: [[deck, tail - .01], [lerp(deck, rt, .42), lerp(tail, H, o.hatch ? .62 : .47)], [rt, H - (o.hatch ? .1 : .085)], [lerp(rt, wt, .4), H - .012], [lerp(rt, wt, .75), H], [wt, H - .035], [lerp(wt, cowl, .48), lerp(H, hood, .47)], [cowl, hood - .015]],
    pil: o.hatch ? [b, wr + .12] : [b], zA: cowl - .27, zC: o.hatch ? rt - .02 : lerp(rt, deck, .42), lamp: [nose - .16, nose - .03], tl: [te - .26, te - .08], gr: [.38, nose - .19, nose - .075], low: [.31, .44], gap: [Math.min(wf - ar - .2, cowl - .16), b] }, o);
};
const SPEC = {
  gentra: car({ nb: .16, face: 'gentra', tn: 3, L: 4.52, W: 1.725, H: 1.445, r: .315, fo: .9, wb: 2.6, cowl: .98, wt: .14, rt: -.92, deck: -1.6, hood: .99, nose: .82, tail: 1.05, tl: [.76, .96], tx: .5, tw: .28, th: 1, end: [.84, .86], fpl: .5, wh: 'ten' }),
  cobalt: car({ nb: .15, face: 'cobalt', sk: 0, tn: 3.6, L: 4.48, W: 1.735, H: 1.515, r: .315, fo: .86, wb: 2.62, cowl: 1.0, wt: .2, rt: -.86, deck: -1.52, hood: 1.04, nose: .89, tail: 1.14, tl: [.72, 1.02], tx: .62, tw: .2, bx: .25, end: [.85, .88], fpl: .468, wh: 'ten' }),
  nexia: car({ nb: .14, face: 'nexia', tn: 6, mold: .03, L: 4.48, W: 1.66, H: 1.393, r: .295, fo: .88, wb: 2.52, cowl: .86, wt: .12, rt: -.84, deck: -1.42, hood: .96, nose: .82, tail: 1.0, tl: [.66, .86], tx: .34, tw: .16, tk: .05, bx: .5, bow: .12, end: [.88, .9], fpl: .51, wh: 'ten' }),
  onix: car({ nb: .17, face: 'onix', tn: 4, L: 4.47, W: 1.73, H: 1.471, r: .32, fo: .88, wb: 2.6, cowl: 1.0, wt: .12, rt: -1.0, deck: -1.74, hood: 1.01, nose: .87, tail: 1.11, tl: [.8, .97], tx: .4, tw: .34, end: [.84, .86], fpl: .5 }),
  malibu: car({ nb: .18, face: 'malibu', led: 1, dual: 1, tn: 3, L: 4.93, W: 1.855, H: 1.465, r: .35, fo: .97, wb: 2.83, cowl: 1.05, wt: .08, rt: -1.16, deck: -2.02, hood: 1.0, nose: .85, tail: 1.08, b: -.36, tl: [.76, .95], tx: .34, tw: .36, end: [.83, .85], fpl: .53 }),
  jiguli: car({ fpl: .475, fpz: .05, ln: 9, tn: 9, mold: .02, L: 4.15, W: 1.62, H: 1.44, r: .295, fo: .74, wb: 2.42, cowl: .8, wt: .22, rt: -.74, deck: -1.28, hood: .97, nose: .86, tail: .98, lamp: [.62, .78], lx: .52, lw: .03, lk: 0, tl: [.62, .82], tx: .5, tw: .04, tk: 0, gr: [.5, .6, .8], low: [.36, .4], bx: .9, tum: .15, bow: .06, end: [.95, .95], old: 1, b: -.24 }),
  spark: car({ nb: .15, face: 'spark', tn: 2.3, L: 3.64, W: 1.597, H: 1.522, r: .29, fo: .7, wb: 2.375, cowl: .92, wt: .26, rt: -1.32, deck: -1.7, hood: 1.05, nose: .87, tail: 1.08, hatch: 1, tl: [.84, 1.02], tx: .66, tw: .12, b: -.22, end: [.8, .86], fpl: .47, rail: 1, wh: 'ten' }),
  matiz: car({ nb: .13, face: 'matiz', tn: 2.4, oq: 1, L: 3.5, W: 1.495, H: 1.485, r: .265, fo: .64, wb: 2.34, cowl: .96, wt: .32, rt: -1.24, deck: -1.62, hood: 1.02, nose: .86, tail: 1.02, hatch: 1, tl: [.66, 1.0], tx: .7, tw: .1, b: -.18, end: [.8, .84], fpl: .49, bm: 1, wh: 'disk' }),
  nexia3: car({ nb: .15, face: 'nexia3', tn: 3, L: 4.33, W: 1.69, H: 1.505, r: .3, fo: .84, wb: 2.48, cowl: 1.0, wt: .2, rt: -.8, deck: -1.4, hood: 1.05, nose: .91, tail: 1.13, tl: [.76, 1.02], tx: .58, tw: .22, bx: .25, end: [.85, .87], fpl: .535, wh: 'ten' }),
  nexia1: car({ nb: .1, face: 'nexia1', tn: 8, mold: .045, my: .535, L: 4.48, W: 1.662, H: 1.393, r: .295, fo: .88, wb: 2.52, cowl: .86, wt: .12, rt: -.84, deck: -1.42, hood: .95, nose: .82, tail: .99, tl: [.68, .85], tx: .4, tw: .12, tk: 0, bx: .55, bow: .12, end: [.9, .9], fpl: .592, bm: 1, wh: 'disk' }),
  damas: car({ nb: .07, face: 'damas', tn: 7, L: 3.48, W: 1.4, H: 1.86, r: .262, fo: .78, wb: 1.84, cowl: 1.5, wt: 1.1, rt: -1.44, deck: -1.6, py: .6, hood: 1.12, nose: 1.0, tail: 1.12, hatch: 1, tl: [.62, .86], tx: .74, tw: .04, tk: 0, bx: .8, tum: .13, bow: .05, b: .28, end: [.92, .95], van: 1, fpl: .43, fpz: .04, zC: -1.34, pp: 1, bm: 1, wh: 'steel' }),
  granta: car({ nb: .15, face: 'granta', tn: 4, L: 4.27, W: 1.7, H: 1.5, r: .295, fo: .82, wb: 2.476, cowl: .9, wt: .14, rt: -.86, deck: -1.46, hood: 1.02, nose: .87, tail: 1.1, tl: [.72, 1.0], tx: .64, tw: .18, bx: .3, end: [.85, .88], fpl: .53 }),
  tracker: car({ nb: .15, face: 'tracker', clad: 1, tn: 3.4, L: 4.27, W: 1.791, H: 1.627, r: .345, fo: .88, wb: 2.57, cowl: .98, wt: .28, rt: -1.6, deck: -1.94, hood: 1.14, nose: 1.0, tail: 1.16, hatch: 1, tl: [.86, 1.06], tx: .56, tw: .3, suv: 1, bx: .25, end: [.86, .88], fpl: .575 }),
  captiva: car({ nb: .15, face: 'captiva', clad: 1, vent: 1, tn: 3, dual: 1, L: 4.67, W: 1.85, H: 1.755, r: .365, fo: .92, wb: 2.707, cowl: 1.06, wt: .36, rt: -1.84, deck: -2.14, hood: 1.19, nose: 1.03, tail: 1.2, hatch: 1, tl: [.84, 1.14], tx: .68, tw: .18, suv: 1, bx: .3, end: [.86, .88], fpl: .47 }),
  byd: car({ nb: .16, face: 'byd', clad: 1, noex: 1, tn: 5, L: 4.775, W: 1.89, H: 1.67, r: .365, fo: .94, wb: 2.765, cowl: 1.08, wt: .3, rt: -1.68, deck: -2.12, hood: 1.13, nose: 1.0, tail: 1.16, hatch: 1, tl: [.92, 1.02], tx: 0, tw: .34, tk: .1, suv: 1, end: [.85, .87], fpl: .53 }),
  sport: { k: 'sport', L: 4.55, W: 1.98, H: 1.2, r: .365, wf: 1.36, wr: -1.3, cowl: .86, wt: -.06, rt: -.7, deck: -1.75, tum: .25, bow: .26, end: [.74, .84], bx: 0, sy: -.17, sz: 0, py: .5, lx: .42, lw: .42, lk: .45, tx: .1, tw: .3, tk: .2,
    top: [[-2.27, .88], [-2.1, .93], [-1.6, .92], [-.8, .87], [.86, .82], [1.4, .77], [1.95, .65], [2.15, .58], [2.27, .52]], sh: [[-2.27, .84], [-2.1, .9], [-1.3, .92], [-.5, .84], [.5, .83], [1.32, .865], [1.8, .74], [2.1, .58], [2.27, .49]],
    roof: [[-1.75, .9], [-1.35, 1.01], [-.7, 1.165], [-.35, 1.2], [-.06, 1.19], [.3, 1.075], [.86, .815]], pil: [-.62], zA: .5, zC: -1.02, lamp: [.45, .55], tl: [.7, .79], gr: [.62, .26, .4], low: [.24, .36], gap: [.62, -.62] }
};
// Old ko'rinish: [d, y] nuqtalar, d - markazdan yuza bo'ylab masofa (burchakdan yonga aylanib o'tadi), y - balandlik.
// lamp: fara (P: linzalar [d, y, radius]), g: panjara va bamper bo'laklari (a..b oralig'ida lo va hi chiziqlar orasi), fog: tuman chiroqlari
const ring = (x, y, r, o) => Object.assign({ a: x - r, b: x + r, lo: d => y - Math.sqrt(Math.max(0, r * r - (d - x) * (d - x))), hi: d => y + Math.sqrt(Math.max(0, r * r - (d - x) * (d - x))) }, o);
const FACE = {
  cobalt: { lamp: { a: .43, b: 1.13, lo: [[.43, .665], [.56, .607], [.78, .607], [.96, .69], [1.13, .845]], hi: [[.43, .775], [.6, .835], [.85, .885], [1.13, .905]], P: [[.61, .715, .07], [.79, .755, .054]], am: [.66, .92, .625, .665] },
    g: [{ b: .4, lo: [[0, .775], [.4, .768]], hi: [[0, .808], [.36, .803], [.4, .785]], fr: .011 }, { b: .385, lo: [[0, .55], [.27, .556], [.35, .6], [.385, .69]], hi: [[0, .708], [.385, .7]], mesh: 1, fr: .009, dk: 1 }, { b: .46, lo: [[0, .318], [.4, .32], [.46, .345]], hi: [[0, .408], [.4, .404], [.46, .37]], sl: [3, .013, 1], sv: 5 }], fog: [[.67, .43, .04, .062]], badge: [.738, .075, .024, 1] },
  gentra: { lamp: { a: .43, b: 1.2, lo: [[.43, .6], [.55, .558], [.75, .565], [.98, .655], [1.2, .79]], hi: [[.43, .69], [.55, .755], [.8, .81], [1.2, .815]], P: [[.61, .655, .068], [.8, .69, .056]], am: [.93, 1.1, .73, .775] },
    g: [{ b: .41, lo: [[0, .618], [.3, .622], [.37, .65], [.41, .71]], hi: [[0, .748], [.3, .742], [.41, .72]], fr: .014, sl: [2, .022, 1] }, { b: .7, lo: [[0, .3], [.38, .305], [.55, .345], [.7, .4]], hi: [[0, .372], [.34, .375], [.42, .43], [.7, .432]], sl: [2, .008] }], badge: [.683, .075, .026, 1] },
  nexia: { lamp: { a: .375, b: 1.08, lo: [[.375, .675], [.45, .6], [.7, .588], [.92, .63], [1.08, .7]], hi: [[.375, .75], [.6, .775], [1.08, .775]], P: [[.53, .68, .06], [.69, .684, .058]], am: [.84, 1.02, .68, .75] },
    g: [{ b: .33, lo: [[0, .615], [.2, .62], [.28, .665], [.33, .755]], hi: [[0, .776], [.33, .768]], fr: .026, sl: [2, .013, 1] }, { b: .78, lo: [[0, .3], [.5, .305], [.78, .355]], hi: [[0, .36], [.36, .365], [.46, .435], [.64, .445], [.78, .39]], sl: [2, .008] }], badge: [.71, .042, .03, 2] },
  malibu: { lamp: { a: .53, b: 1.22, lo: [[.53, .715], [.68, .668], [.9, .69], [1.22, .79]], hi: [[.53, .752], [.8, .785], [1.22, .83]], P: [[.72, .725, .038], [.85, .738, .036]], am: [1.02, 1.16, .77, .795], led: 1 },
    g: [{ b: .53, lo: [[0, .705], [.4, .722], [.53, .738]], hi: [[0, .762], [.4, .765], [.53, .752]], fr: .01, sl: [1, .006] }, { b: .6, lo: [[0, .385], [.36, .39], [.48, .455], [.6, .64]], hi: [[0, .675], [.4, .694], [.55, .7], [.6, .675]], fr: .015, sl: [4, .011, 1] }, { b: .58, lo: .298, hi: [[0, .345], [.5, .345], [.58, .315]], sl: [1, .007] }, { a: .62, b: .98, lo: [[.62, .4], [.98, .47]], hi: [[.62, .5], [.8, .54], [.98, .545]], k: 0x15171a }, { a: .65, b: .95, lo: [[.65, .455], [.95, .505]], hi: [[.65, .478], [.95, .53]], m: 'g', k: 0xfff4d8, off: .012, fr: .009 }], badge: [.69, .085, .026, 1] },
  spark: { lamp: { a: .37, b: 1.24, lo: [[.37, .69], [.47, .615], [.62, .625], [.85, .735], [1.24, .925]], hi: [[.37, .755], [.55, .85], [.8, .925], [1.24, .95]], P: [[.55, .725, .07], [.72, .8, .05]], am: [.86, 1.04, .84, .885] },
    g: [{ b: .335, lo: [[0, .532], [.18, .54], [.28, .6], [.335, .705]], hi: [[0, .765], [.25, .757], [.335, .725]], fr: .02, sl: [4, .012] }, { b: .4, lo: [[0, .305], [.34, .31], [.4, .33]], hi: [[0, .392], [.32, .385], [.4, .35]], mesh: 1, dk: 1, fr: .007 }, { a: .47, b: .88, lo: [[.47, .355], [.6, .345], [.88, .4]], hi: [[.47, .43], [.56, .495], [.68, .505], [.88, .415]], k: 0x15171a, fr: .008 }], fog: [[.555, .425, .042, .054]], badge: [.665, .042, .03, 2] },
  granta: { lamp: { a: .47, b: 1.14, lo: [[.47, .7], [.62, .632], [.82, .65], [1.14, .81]], hi: [[.47, .775], [.7, .82], [.95, .86], [1.14, .872]], P: [[.68, .722, .06], [.84, .752, .046]], am: [.94, 1.07, .8, .84], dk: 1 },
    g: [{ b: .46, lo: [[0, .62], [.36, .624], [.46, .69]], hi: [[0, .772], [.46, .768]], sl: [3, .019] }, { a: .4, b: .74, lo: [[.4, .575], [.5, .515], [.62, .55], [.74, .605]], hi: [[.4, .612], [.5, .635], [.62, .622], [.74, .618]], m: 'c', k: 0xc9ced3, off: .014 }, { b: .84, lo: [[0, .3], [.5, .305], [.84, .37]], hi: [[0, .425], [.42, .43], [.56, .5], [.7, .5], [.84, .4]], sl: [3, .012] }], fog: [[.655, .425, .038, .052]], badge: [.7, .062, .036, 2] },
  matiz: { lamp: ring(.465, .705, .102, { P: [[.465, .705, .076]] }),
    g: [{ b: .17, lo: [[0, .752], [.17, .748]], hi: [[0, .776], [.17, .764]], fr: .007 }, { b: .31, lo: [[0, .322], [.25, .326], [.31, .35]], hi: [[0, .42], [.31, .412]], sl: [2, .011] }, { a: .39, b: .57, lo: [[.39, .35], [.57, .37]], hi: [[.39, .42], [.57, .415]] }, ring(.41, .553, .034, { m: 'c', k: 0xff8a00, off: .009 })], fog: [[.48, .388, .026, 0]], badge: [.765, .036, .017, 2] },
  nexia3: { lamp: { a: .41, b: 1.1, lo: [[.41, .7], [.53, .637], [.76, .64], [.94, .71], [1.1, .855]], hi: [[.41, .74], [.56, .835], [.82, .895], [1.1, .925]], P: [[.61, .725, .066], [.775, .768, .054]], am: [.93, 1.05, .82, .865] },
    g: [{ b: .385, lo: [[0, .728], [.3, .734], [.385, .782]], hi: [[0, .832], [.32, .826], [.385, .802]], mesh: 1, fr: .009 }, { b: .37, lo: [[0, .395], [.27, .4], [.33, .45], [.37, .565]], hi: [[0, .612], [.33, .61], [.37, .59]], mesh: 1, dk: 1, fr: .008 }, { a: .5, b: .86, lo: [[.5, .348], [.86, .385]], hi: [[.5, .43], [.78, .435], [.86, .4]] }, { a: .52, b: .82, lo: [[.52, .362], [.82, .39]], hi: [[.52, .418], [.76, .42], [.82, .402]], m: 'c', k: 0xdfe4e8, off: .011 }], badge: [.67, .078, .025, 1] },
  nexia1: { lamp: { a: .345, b: 1.0, lo: [[.345, .632], [.94, .636], [1.0, .65]], hi: [[.345, .742], [.9, .75], [1.0, .748]], P: [[.47, .688, .046], [.6, .688, .046]] },
    g: [{ b: .27, lo: [[0, .668], [.21, .67], [.27, .69]], hi: [[0, .748], [.27, .744]], sl: [1, .008] }, { a: 0, b: 1.12, lo: .487, hi: .53, off: .014, k: 0x1d1f22 }, { b: .36, lo: [[0, .33], [.36, .34]], hi: [[0, .412], [.36, .405]], sl: [2, .009] }, { a: .45, b: .63, lo: .352, hi: .418, m: 'c', k: 0xcfd5da, dk: 1, fr: .008 }], badge: [.708, .032, .022, 2] },
  onix: { lamp: { a: .5, b: 1.2, lo: [[.5, .702], [.66, .66], [.86, .69], [1.2, .815]], hi: [[.5, .742], [.76, .788], [1.2, .868]], P: [[.675, .722, .042], [.81, .74, .037]], am: [1.0, 1.13, .795, .825], led: 1 },
    g: [{ b: .5, lo: [[0, .718], [.5, .712]], hi: [[0, .778], [.36, .772], [.5, .745]], sl: [1, .008] }, { b: .57, lo: [[0, .36], [.35, .365], [.47, .43], [.57, .6]], hi: [[0, .69], [.45, .692], [.57, .655]], mesh: 1, dk: 1, fr: .01 }, { b: .53, lo: [[0, .693], [.53, .692]], hi: [[0, .714], [.53, .71]], m: 'c', k: 0xc9ced3, off: .013 }, { b: .5, lo: .296, hi: [[0, .334], [.42, .334], [.5, .31]] }, { a: .63, b: .97, lo: [[.63, .36], [.97, .41]], hi: [[.63, .455], [.8, .545], [.97, .53]], fr: .007, dk: 1 }], fog: [[.7, .418, .034, .045]], badge: [.706, .08, .025, 1] },
  tracker: { lamp: { a: .48, b: 1.18, lo: [[.48, .84], [.66, .797], [.9, .82], [1.18, .91]], hi: [[.48, .876], [.75, .91], [1.18, .975]], P: [[.68, .852, .042], [.82, .864, .037]], am: [1.0, 1.12, .9, .93], led: 1 },
    g: [{ b: 1.16, ark: 1, lo: .25, hi: [[0, .43], [.7, .43], [1.16, .41]], k: 0x202225, off: .005 }, { b: .47, lo: [[0, .848], [.47, .84]], hi: [[0, .912], [.36, .905], [.47, .872]], sl: [1, .008], fr: .009 }, { b: .59, lo: [[0, .455], [.4, .46], [.52, .55], [.59, .7]], hi: [[0, .805], [.5, .8], [.59, .755]], mesh: 1, off: .009, fr: .015 }, { b: .42, lo: .292, hi: [[0, .372], [.36, .372], [.42, .33]], m: 'c', k: 0xaeb4ba, off: .012 }, { a: .66, b: 1.0, lo: [[.66, .47], [1.0, .53]], hi: [[.66, .61], [.82, .69], [1.0, .66]] }, { a: .7, b: .95, lo: [[.7, .618], [.95, .628]], hi: [[.7, .634], [.95, .644]], m: 'g', k: 0xfff4d8, off: .012 }], fog: [[.765, .548, .037, .048]], badge: [.826, .085, .027, 1] },
  captiva: { lamp: { a: .47, b: 1.13, lo: [[.47, .785], [.6, .712], [.86, .735], [1.13, .885]], hi: [[.47, .88], [.7, .94], [1.13, 1.0]], P: [[.645, .81, .07], [.825, .848, .055]], am: [.96, 1.08, .905, .945] },
    g: [{ b: 1.16, ark: 1, lo: .25, hi: [[0, .42], [.7, .42], [1.16, .41]], k: 0x202225, off: .005 }, { b: .43, lo: [[0, .828], [.37, .832], [.43, .856]], hi: [[0, .918], [.37, .912], [.43, .895]], mesh: 1, fr: .012 }, { b: .43, lo: [[0, .54], [.3, .545], [.39, .61], [.43, .71]], hi: [[0, .758], [.43, .75]], mesh: 1, fr: .012 }, { b: .45, lo: .292, hi: [[0, .38], [.38, .38], [.45, .33]], m: 'c', k: 0xaeb4ba, off: .012 }, { a: .6, b: .9, lo: [[.6, .47], [.9, .49]], hi: [[.6, .6], [.9, .585]] }], fog: [[.72, .535, .046, .058]], badge: [.793, .092, .029, 1] },
  byd: { lamp: { a: .57, b: 1.28, lo: [[.57, .842], [.8, .82], [1.28, .895]], hi: [[.57, .874], [.86, .894], [1.28, .938]], P: [[.76, .857, .028], [.86, .862, .028], [.96, .868, .026]], led: 1 },
    g: [{ b: 1.16, ark: 1, lo: .25, hi: [[0, .35], [.8, .35], [1.16, .38]], k: 0x202225, off: .005 }, { b: .63, lo: [[0, .415], [.42, .42], [.55, .5], [.63, .67]], hi: [[0, .848], [.5, .848], [.58, .82], [.63, .73]], sl: [8, .011, 1], fr: .012 }, { b: .6, lo: [[0, .862], [.6, .85]], hi: [[0, .892], [.6, .874]], m: 'c', k: 0xc9ced3, off: .013 }, { a: .72, b: .99, lo: [[.72, .4], [.99, .46]], hi: [[.72, .6], [.84, .73], [.99, .64]], sl: [3, .01], fr: .009 }, { b: .55, lo: .285, hi: [[0, .325], [.5, .325], [.55, .3]], m: 'c', k: 0xaeb4ba, off: .012 }], badge: [.877, .05, .015, 2] },
  damas: { lamp: { o: .007, a: .37, b: .68, lo: [[.37, .655], [.4, .637], [.64, .637], [.68, .66]], hi: [[.37, .765], [.4, .785], [.64, .785], [.68, .765]], P: [[.46, .711, .056], [.585, .711, .05]] },
    g: [{ b: .8, lo: [[0, .625], [.3, .62], [.72, .608], [.8, .64]], hi: [[0, .765], [.3, .772], [.72, .812], [.8, .78]], k: 0x84898e, off: .004 }, { b: .32, lo: .675, hi: .7, off: .008 }, { b: 1.02, lo: .262, hi: [[0, .535], [1.02, .53]], k: 0x1d1f22, puff: .055 }, { a: .47, b: .63, lo: .4, hi: .445, m: 'c', k: 0xff8a00, off: .062 }], badge: [.735, .06, .02, 1] }
};
const K = { glass: col(0x141c24), tyre: col(0x26262a), rim: col(0xd3d8dd), trim: col(0x1b1c1f), chrome: col(0xc9ced3), head: col(0xfff4d8), tail: col(0xd3120c), amber: col(0xff8a00), white: col(0xf4f4f2), plate: col(0xf0b429) };

function wheelBag(b, r, w, x, z, lite) {
  const v0 = b.p.length / 3; if (lite) (b.wh || (b.wh = [])).push([r, z, v0, 0]);
  const rot = new T.Matrix4().makeRotationZ(Math.PI / 2), at = (g, k, dx = 0) => { const m = new T.Matrix4().makeTranslation(x + dx, r, z).multiply(rot); b.geo(g, k, m); };
  at(new T.CylinderGeometry(r, r, w, lite ? 12 : 22), K.tyre); at(new T.CylinderGeometry(r * .7, r * .7, w + .012, lite ? 10 : 18), lite ? K.rim : col(0x6d7278)); if (lite) { // beshta qora oraliq: g'ildirak aylangani shundan bilinadi
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const X = x + s * (w / 2 + .009), p = (q, d) => { const a = i / 5 * Math.PI * 2 + d; return [X, r + Math.cos(a) * r * q, z + Math.sin(a) * r * q]; }, A = p(.3, -.2), B = p(.62, -.33), C = p(.62, .33), D = p(.3, .2); if (s > 0) b.quad(A, B, C, D, K.trim); else b.quad(D, C, B, A, K.trim); }
    at(new T.CylinderGeometry(r * .2, r * .2, w + .03, 6), K.trim); b.wh[b.wh.length - 1][3] = b.p.length / 3; return;
  }
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; for (const s of [-1, 1]) b.bar([x + s * (w / 2 + .012), r + Math.cos(a) * r * .1, z + Math.sin(a) * r * .1], [x + s * (w / 2 + .012), r + Math.cos(a) * r * .66, z + Math.sin(a) * r * .68], .02, .1, K.rim); }
  at(new T.CylinderGeometry(r * .17, r * .17, w + .05, 8), K.rim);
}
function wheelGeo(r, st) { // tashqi yuzi +x ga qaragan batafsil g'ildirak
  const b = new Bag(), rot = new T.Matrix4().makeRotationZ(-Math.PI / 2), R = r * .72, RM = col(st === 'steel' ? 0x2c2f33 : 0x9a9fa5), lathe = (pts, k, n = 72) => { const g = new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), n); b.geo(g, k, rot); };
  const t = [[R, -.105], [R + .02, -.122], [r - .06, -.128], [r - .022, -.12], [r - .004, -.1]]; for (const g of [-.062, -.022, .022, .062]) t.push([r, g - .009], [r - .011, g - .006], [r - .011, g + .006], [r, g + .009]); t.push([r - .004, .1], [r - .022, .12], [r - .035, .1245], [r - .04, .13], [r - .06, .128], [R + .02, .122], [R, .105]); lathe(t, K.tyre);
  lathe([[R, .105], [R - .008, .117], [R - .022, .114], [R - .03, .09], [R - .04, -.1], [R, -.105]], RM);
  const s = new T.Shape(); s.absarc(0, 0, R - .012, 0, Math.PI * 2, false); const N = st === 'ten' ? 10 : st === 'steel' ? 8 : st === 'disk' ? 12 : 5; for (let i = 0; i < N; i++) for (const [o, w0, w1, r0] of st === 'ten' ? [[0, .235, .13, .4]] : st === 'steel' ? [[0, .2, .2, .62]] : st === 'disk' ? [[0, .13, .1, .7]] : [[0, .43, .3, .36], [.5, .1, .02, .56]]) { const a = (i + o) / N * 6.2832, h = new T.Path(), r1 = st === 'steel' ? R * .8 : st === 'disk' ? R * .88 : R - .04, r2 = R * r0; h.absarc(0, 0, r1, a - w0, a + w0, false); h.absarc(0, 0, r2, a + w1, a - w1, true); h.closePath(); s.holes.push(h); }
  const f = new T.ExtrudeGeometry(s, { depth: .02, bevelThickness: .009, bevelSize: .007, bevelSegments: 3, curveSegments: 22 }); f.rotateY(Math.PI / 2); const P = f.attributes.position; for (let i = 0; i < P.count; i++) { const q = Math.hypot(P.getY(i), P.getZ(i)) / R; P.setX(i, P.getX(i) + .058 + .03 * q * q); } f.computeVertexNormals(); b.geo(f, RM);
  lathe([[0, .112], [.028, .11], [.036, .1], [.038, .07]], K.trim, 32); for (let i = 0; i < 5; i++) { const a = (i + .5) / 5 * 6.2832; b.geo(new T.CylinderGeometry(.01, .01, .03, 6), K.chrome, new T.Matrix4().makeTranslation(.088, Math.cos(a) * .062, Math.sin(a) * .062).multiply(rot)); }
  lathe([[.05, .012], [R - .06, .012], [R - .055, 0], [R - .06, -.012], [.05, -.012]], col(0x2f3235), 48); return b.build();
}
const caliper = r => { const b = new Bag(), R = r * .72; b.geo(new T.TorusGeometry(R - .085, .034, 10, 18, 1.1), col(0xc01616), new T.Matrix4().makeRotationY(Math.PI / 2)); return b.build(); };

// silliq egri chiziq (monoton kub interpolyatsiya)
const curve = pts => { const n = pts.length, m = [], d = []; for (let i = 0; i < n - 1; i++) d.push((pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0])); for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  return x => { x = clamp(x, pts[0][0], pts[n - 1][0]); let i = 0; while (i < n - 2 && x > pts[i + 1][0]) i++; const h = pts[i + 1][0] - pts[i][0], t = (x - pts[i][0]) / h, a = t * t, b = a * t; return (2 * b - 3 * a + 1) * pts[i][1] + (b - 2 * a + t) * h * m[i] + (3 * a - 2 * b) * pts[i + 1][1] + (b - a) * h * m[i + 1]; }; };
const sstep = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

// Kuzov yuzasi: z bo'ylab kesimlar. Shu funksiyalardan ham batafsil, ham yengil model olinadi.
function carSurface(s) {
  const l = s.L / 2, hw = s.W / 2, ar = s.r + .05, top = curve(s.top), sh = curve(s.sh), roof = curve(s.roof), RC = .055;
  const rnd0 = z => { const e = clamp((Math.abs(z) - (l - .07)) / .07, 0, 1); return .055 * (1 - Math.sqrt(1 - e * e)); };
  const w = z => { const f = z > 0, a = (f ? .75 : .6), e = clamp((Math.abs(z) - (l - a)) / a, 0, 1); return hw * (1 - (1 - s.end[f ? 0 : 1]) * Math.pow(e, 2.3)) - rnd0(z); };
  const ys = z => sh(z) - rnd0(z), yt = z => top(z) - rnd0(z), arch = z => { for (const c of [s.wf, s.wr]) { const d = z - c; if (Math.abs(d) <= ar + 1e-6) return s.r + Math.sqrt(Math.max(0, ar * ar - d * d)); } return 0; };
  const y0 = z => Math.max(.235 + rnd0(z) + .05 * sstep(l - .5, l, Math.abs(z)), arch(z));
  const side = (z, y) => { const k = y - .56, W = w(z), cy = ys(z) - .15, fade = 1 - sstep(l - .8, l - .3, Math.abs(z)); let x = W * (1 - (1 - s.bx * .8) * (k > 0 ? .3 * k * k : .42 * k * k)) + fade * (.016 * Math.max(0, 1 - Math.abs(y - cy) / .1) - .014 * Math.exp(-Math.pow((y - .43) / .07, 2))); for (const c of [s.wf, s.wr]) { const d = Math.hypot(z - c, y - s.r) - ar; if (d > -.02) x += .034 * Math.exp(-Math.max(0, d) / .075) * (1 - sstep(l - .3, l, Math.abs(z))); } return x; };
  const topY = (z, x) => { const q = Math.abs(x) / w(z), a = ys(z), hood = sstep(s.cowl, s.cowl + .25, z) * (1 - sstep(l - .45, l - .1, z)); return a + (yt(z) - a) * (1 - q * q) + hood * .013 * Math.exp(-Math.pow((q - .52) / .07, 2)); };
  const cor = z => { const ye = ys(z) - RC, xe = side(z, ye), x2 = xe - .085; return { ye, xe, x2, y2: topY(z, x2) }; };
  const bez = (a, b, c, t) => [(1 - t) * (1 - t) * a[0] + 2 * t * (1 - t) * b[0] + t * t * c[0], (1 - t) * (1 - t) * a[1] + 2 * t * (1 - t) * b[1] + t * t * c[1]];
  const body0 = (z, zone, t) => { const c = cor(z); if (zone === 0) { const y = lerp(Math.min(y0(z), c.ye - .004), c.ye, t); return [side(z, y), y, z]; } if (zone === 1) { const p = bez([c.xe, c.ye], [c.xe - .002, c.y2], [c.x2, c.y2], t); return [p[0], p[1], z]; } const x = c.x2 * (1 - t); return [x, topY(z, x), z]; };
  const body = (z, zone, t) => { const p = body0(z, zone, t); p[2] += shf(z, p[0], p[1]); return p; };
  const cab = (z, zone, t) => { const c = cor(z), xb = c.x2, yb = c.y2 - .004, yr = Math.max(roof(z), yb + .004), h = yr - yb, rc = Math.min(.1, h * .42), k = rc / .1, ye = yr - rc, X = y => xb - s.tum * Math.pow(Math.max(0, y - yb) / (s.H - yb), 1.2); let x, y; const xp = X(ye) - .1 * k - .01, cr = .035 * k;
    if (zone === 0) { y = lerp(yb, ye, t); x = X(y) + .012 * Math.sin(t * Math.PI) * k; } else if (zone === 1) [x, y] = bez([X(ye), ye], [X(ye) - .02 * k, yr - cr], [xp, yr - cr], t); else { x = xp * (1 - t); y = yr - cr * (1 - t) * (1 - t); }
    const q = 1 - (x / xb) * (x / xb); return [x, y, z + (zone ? s.bow * q * (sstep(s.wt - .25, s.cowl, z) - .8 * sstep(-s.rt - .25, -s.deck, -z)) : 0)]; };
  const cap = (x, y, f) => [x, y, f * (l + bul(x, y, f))];
  const nb = s.nb || .085, ry = y => !s.nb ? 1 : y < .5 ? 1 - .12 * Math.pow((.5 - y) / .25, 2) : 1 - .55 * Math.pow(clamp((y - .5) / (s.nose - .5), 0, 1.1), 1.5), bul = (x, y, f) => { const yc = Math.min(y, ys(f * l) - .02), q = clamp(Math.abs(x) / side(f * (l - .001), yc), 0, 1); return (f > 0 ? nb * ry(y) : .06) * (1 - q * q); };
  const shf = (z, x, y) => { const f = z > 0 ? 1 : -1, k = sstep(f > 0 ? Math.max(l - .6, s.cowl) : Math.max(l - .4, -s.deck), l, Math.abs(z)); return k ? f * k * bul(x, y, f) : 0; };
  // oldi/orqadan yonga o'raladigan yo'l (faralar uchun)
  const wrap = (f, x0, ls) => (u, y, off = 0) => { const X = side(f * (l - .012), y) - .004, Lc = X - x0, d = u * (Lc + ls); if (d < Lc) { const p = cap(x0 + d, y, f); p[2] += f * off; return p; } const z = l - .012 - (d - Lc), e = sstep(0, .1, d - Lc); return [side(f * z, y) + off * (.4 + .6 * e), y, f * (z + off * (1 - e))]; };
  // old tomondagi istalgan nuqta: d markazdan masofa, y balandlik; yuqorida kapot egriligiga, chetda yonga o'tadi
  const Th = (z, x) => { const c = cor(z); if (x <= c.x2) return topY(z, x); if (x >= c.xe) return c.ye; const t = Math.sqrt((c.xe - x) / .085); return c.ye + (1 - (1 - t) * (1 - t)) * (c.y2 - c.ye); };
  const fp0 = (d, y) => { const yc = Math.min(y, cor(l - .012).ye), X = side(l - .012, yc) - .004; let z0 = l, x = d; if (d > X) { z0 = l - (d - X); x = side(z0, Math.min(y, cor(z0).ye)); } if (y > Th(z0, x - .004)) { let a = z0 - .75, b = z0; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; Th(m, x - .004) > y ? a = m : b = m; } z0 = b; } return [x, y, z0 + (z0 > l - 1e-6 ? bul(x, y, 1) : shf(z0, x, y))]; };
  const fp = (d, y, off = 0) => { const p = fp0(d, y), e = .012, a = fp0(d + e, y), b = d > e ? fp0(d - e, y) : p, c = fp0(d, y + e), g = fp0(d, y - e), u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], v = [c[0] - g[0], c[1] - g[1], c[2] - g[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], L = Math.hypot(...n) || 1, k = off / L; const r = [p[0] + n[0] * k, p[1] + n[1] * k, p[2] + n[2] * k]; r.n = [n[0] / L, n[1] / L, n[2] / L]; return r; };
  return { fp, shf, l, hw, ar, w, ys, y0, side, topY, cor, body, cab, cap, wrap, arch };
}

function carParts(s, o = {}) {
  const hi = !!o.hi, F = carSurface(s), { l, hw, ar } = F, W1 = col(0xffffff), paint = new Bag(), trim = new Bag(), glass = new Bag(), glow = new Bag(), drv = new Bag(), chrome = hi ? new Bag() : trim, black = col(0x0c0c0e);
  // nuqtalar to'ri -> silliq normalli yuza; sel(i,j) qaysi materialga tushishini aytadi
  const grid = (P, sel, m = {}) => {
    const nu = P.length, nv = P[0].length, N = P.map(r => r.map(() => [0, 0, 0])); let sg = 0;
    for (let i = 0; i < nu - 1; i++) for (let j = 0; j < nv - 1; j++) { const a = P[i][j], b = P[i + 1][j], c = P[i + 1][j + 1], d = P[i][j + 1], u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], v = [d[0] - b[0], d[1] - b[1], d[2] - b[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; sg += n[0] * a[0] + n[1] * (a[1] - .5) + n[2] * a[2]; for (const q of [N[i][j], N[i + 1][j], N[i + 1][j + 1], N[i][j + 1]]) { q[0] += n[0]; q[1] += n[1]; q[2] += n[2]; } }
    if (m.flip) sg = -sg; const S = sg < 0 ? -1 : 1; for (const r of N) r.forEach((q, j) => { if (m.center && j === nv - 1) q[0] = 0; const L = Math.hypot(...q) * S || 1; q[0] /= L; q[1] /= L; q[2] /= L; });
    for (const mir of m.single ? [1] : [1, -1]) for (let i = 0; i < nu - 1; i++) for (let j = 0; j < nv - 1; j++) { const B = sel(i, j); if (!B) continue; const Q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], ord = S * mir > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]; for (const k of ord) { const [a, b] = Q[k], p = P[a][b], n = N[a][b]; B[0].p.push(p[0] * mir, p[1], p[2]); B[0].n.push(n[0] * mir, n[1], n[2]); B[0].u.push(a / (nu - 1), b / (nv - 1)); B[0].c.push(B[1].r, B[1].g, B[1].b); } }
  };
  const patch = (bag, k, f, nu, nv, m) => { if (!hi) { nu = Math.max(2, Math.ceil(nu / 5)); nv = Math.max(1, Math.ceil(nv / 5)); } const P = []; for (let i = 0; i <= nu; i++) { const r = []; for (let j = 0; j <= nv; j++) r.push(f(i / nu, j / nv)); P.push(r); } grid(P, () => [bag, k], m); };
  const uniq = a => a.sort((p, q) => p - q).filter((v, i, A) => !i || v - A[i - 1] > 4e-4);
  const line = (bag, pts, w, k) => { for (const q of [1, -1]) for (let i = 1; i < pts.length; i++) bag.bar([pts[i - 1][0] * q, pts[i - 1][1], pts[i - 1][2]], [pts[i][0] * q, pts[i][1], pts[i][2]], w, w, k); };
  const seq = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

  // ---- kuzov ----
  const st = hi ? .04 : .42, zs = [], na = hi ? 34 : 8, ne = hi ? 8 : 2; for (let z = -l; z < l; z += st) if (![s.wf, s.wr].some(c => Math.abs(z - c) < ar + .01)) zs.push(z);
  for (const c of [s.wf, s.wr]) { for (let i = 0; i <= na; i++) zs.push(c - ar * Math.cos(i / na * Math.PI)); zs.push(c - ar - .001, c + ar + .001); } for (let i = 0; i <= ne; i++) { const e = l - .07 + .07 * Math.sin(i / ne * Math.PI / 2); zs.push(e, -e); } zs.push(s.cowl, s.deck);
  const Z = uniq(zs.filter(z => Math.abs(z) <= l)), ns = hi ? 26 : 4, nc = hi ? 8 : 2, nt = hi ? 20 : 2, rows = [...seq(ns, t => [0, t]), ...seq(nc, t => [1, t]).slice(1), ...seq(nt, t => [2, t]).slice(1)];
  const P = Z.map(z => rows.map(r => F.body(z, ...r))); grid(P, (i, j) => j >= ns + nc && Z[i] >= s.deck - 1e-6 && Z[i + 1] <= s.cowl + 1e-6 ? null : [paint, W1], { center: true });
  for (const f of [1, -1]) { const e = P[f > 0 ? Z.length - 1 : 0]; grid(e.map(p => seq(hi ? 18 : 3, t => { const c = F.cap(p[0] * (1 - t), p[1], f); return c; })), () => [paint, W1], { center: true }); }
  for (const flip of [false, true]) grid(P.map(r => [r[0], [r[0][0] - .09, r[0][1] + .004, r[0][2]]]), () => [trim, black], { flip }); // pastki labi, ikki tomonlama
  for (const c of [s.wf, s.wr]) { const n = hi ? 30 : 8; for (const q of [1, -1]) for (let i = 0; i < n; i++) { const a = i / n * Math.PI, b = (i + 1) / n * Math.PI, R = ar + .004, x0 = q * (hw - .05), x1 = q * (hw - .48), A = [s.r + Math.sin(a) * R, c + Math.cos(a) * R], B = [s.r + Math.sin(b) * R, c + Math.cos(b) * R]; const v = [[x0, ...A], [x1, ...A], [x1, ...B], [x0, ...B]]; q > 0 ? trim.quad(...v, black) : trim.quad(v[1], v[0], v[3], v[2], black); if (hi) q > 0 ? trim.quad(v[1], v[0], v[3], v[2], black) : trim.quad(...v, black); } for (const q of [-1, 1]) for (const e of [-1, 1]) trim.cbox(q * (hw - .25), .2, c + e * (ar + .012), .45, s.r - .19, .022, black); trim.cbox(0, .2, c, s.W - .94, s.k === 'sport' ? .36 : .52, ar * 2, black); }
  trim.cbox(0, .2, 0, s.W - .3, .12, s.wf - s.wr - ar * 2 - .04, black); trim.cbox(0, .24, (l + s.wf + ar) / 2 - .04, s.W * .74, .1, l - s.wf - ar - .1, black); trim.cbox(0, .24, -(l - s.wr + ar) / 2 + .04, s.W * .74, .1, l + s.wr - ar - .1, black);

  // ---- salon qismi: ustunlar, tom, oynalar ----
  const wsT = s.wt + .1, rwT = s.rt - .06, cz = [s.deck, s.cowl, s.zA, s.zC, wsT, wsT - .025, rwT, rwT + .025, s.cowl - .03, s.deck + .05]; for (const p of s.pil) { cz.push(p - .045, p + .045); if (s.pp) cz.push(p - .05, p + .05, p - .068, p + .068); } for (let z = s.deck; z < s.cowl; z += hi ? .035 : .4) cz.push(z); const C = uniq(cz);
  const sr = hi ? [0, .04, .075, ...seq(12, t => .12 + t * .76), .94, .97, 1] : [0, .07, .94, 1], tr = hi ? [.035, .06, ...seq(16, t => .1 + t * .9)] : [.06, 1], cc = hi ? 8 : 2, crow = [...sr.map(t => [0, t]), ...seq(cc, t => [1, t]).slice(1), ...tr.map(t => [2, t])], n0 = sr.length - 1, n1 = n0 + cc;
  const inP = z => s.pil.some(p => Math.abs(z - p) < (s.pp ? .068 : .045)), CP = C.map(z => crow.map(r => F.cab(z, ...r)));
  grid(CP, (i, j) => { const z = (C[i] + C[i + 1]) / 2; if (j < n0) { if (z > s.zC && z < s.zA) { const t = (sr[j] + sr[j + 1]) / 2; if (t < .05) return [chrome, K.chrome]; if (t < (hi ? .07 : 0) || t > .95) return [trim, black]; return inP(z) ? (s.pp && Math.min(...s.pil.map(p => Math.abs(z - p))) < .05 ? [paint, W1] : [trim, black]) : [glass, hi ? W1 : K.glass]; } return [paint, W1]; }
    if (j >= n1) { const t = tr[j - n1 - 1 + 0] === undefined ? 0 : tr[j - n1 - 1], ws = z > wsT, rw = z < rwT; if (ws || rw) return t < (hi ? .035 : 0) || z > s.cowl - .03 || z < s.deck + .05 ? [trim, black] : [glass, hi ? W1 : K.glass]; if ((z > wsT - .025 || z < rwT + .025) && hi) return [trim, black]; } return [paint, W1]; }, { center: true });

  // ---- faralar va orqa chiroqlar ----
  const [a0, a1] = s.lamp, [b0, b1] = s.tl, sport = s.k === 'sport', suv = s.suv, hd = F.wrap(1, hw * s.lx, s.lw), tl = F.wrap(-1, hw * s.tx, s.tw), slim = (u, v, y0, y1, k) => lerp(y0 + k * u * (y1 - y0), y1, v);
  // chiroq shakli: yumaloqlangan to'rtburchak yoki tuxumsimon (s.ln daraja: 2 oval, katta son to'rtburchak); sk: orqaga ko'tarilishi
  const sup = (F0, y0, y1, k, n, cu, cv, ru, rv, off, sk = 0) => (a, r) => { const t = a * 6.28319, c = Math.cos(t), q = Math.sin(t), U = clamp(cu + ru * r * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), .002, .998), V = cv + rv * r * Math.sign(q) * Math.pow(Math.abs(q), 2 / n) + sk * (U - .5); return F0(U, slim(U, clamp(V, -.4, 1.4), y0, y1, k), off); };
  const nL = s.ln || 3, nT = s.tn || 3, sk = s.sk || 0, pol = (bag, k, f) => patch(bag, k, f, 60, 8);
  const FC = FACE[s.face];
  if (!FC) {
  pol(trim, col(0x1b1d20), sup(hd, a0, a1, s.lk, nL, .5, .5, .498, .52, .004, sk)); pol(hi ? chrome : trim, hi ? col(0xc4ccd4) : col(0x9aa3ab), sup(hd, a0, a1, s.lk, nL, .5, .5, .47, .44, .009, sk));
  { const L = s.round ? [[.36, .5, 1]] : [[.23, .47, 1], [.5, .5, .86]], ha = a1 - a0; for (const [u, v, m] of L) { const y = slim(u, v + sk * (u - .5), a0, a1, s.lk), q = hd(u, y, 0), R = s.round || ha * .33 * m * (1 - s.lk * .25); if (L[0][0] === u) s.lp = Object.assign(s.lp || [], [q[0], y, q[2] + .03]); if (hi) for (const e of [1, -1]) { trim.geo(new T.CylinderGeometry(R, R, .012, 30).rotateX(Math.PI / 2), col(0x33383d), TR(q[0] * e, y, q[2] + .012)); chrome.geo(new T.TorusGeometry(R, .007, 8, 32), K.chrome, TR(q[0] * e, y, q[2] + .019)); glow.geo(new T.SphereGeometry(R * .7, 20, 12), K.head, new T.Matrix4().makeScale(1, 1, .28).setPosition(q[0] * e, y, q[2] + .018)); } else for (const e of [1, -1]) glow.cbox(q[0] * e, y - R * .6, q[2] + .012, R * 1.3, R * 1.2, .012, K.head); } }
  if (hi) pol(chrome, K.amber, sup(hd, a0, a1, s.lk, nL, s.round ? .8 : .82, .5, .12, .34, .012, sk)); if (s.led) patch(glow, K.head, (u, v) => hd(lerp(.05, .95, u), slim(u, lerp(.84, .95, v) + sk * (u - .5), a0, a1, s.lk), .012), 40, 2);
  }
  pol(trim, col(0x4a0806), sup(tl, b0, b1, s.tk, nT, .5, .5, .498, .51, .004)); if (s.oq) { for (const [v, c, m] of [[.76, K.tail, 1], [.36, col(0xb8400a), .8], [.08, col(0xd9d9d9), .55]]) { const u = .42, y = slim(u, v, b0, b1, s.tk), q = tl(u, y, .0), R = .052 * m; for (const e of [1, -1]) { (c === K.tail ? glow : hi ? chrome : trim).geo(new T.SphereGeometry(R, hi ? 20 : 8, hi ? 12 : 4), c, new T.Matrix4().makeScale(1, 1, .4).setPosition(q[0] * e, y, q[2] - .004)); if (hi) chrome.geo(new T.TorusGeometry(R, .005, 8, 26), K.chrome, TR(q[0] * e, y, q[2] - .008)); } } }
  else { pol(glow, col(0xb50f0a), sup(tl, b0, b1, s.tk, nT, .5, .7, .465, .24, .015)); if (hi) { pol(chrome, col(0xd4d6d8), sup(tl, b0, b1, s.tk, nT, .24, .25, .19, .15, .018)); pol(chrome, col(0xb8480c), sup(tl, b0, b1, s.tk, nT, .7, .25, .24, .15, .018)); } }
  // ---- panjara, bamper, raqam ----
  function face(C) {
    const fn = q => typeof q === 'function' ? q : typeof q === 'number' ? () => q : curve(q), dark = col(0x34373b), B = { t: trim, c: hi ? chrome : trim, g: glow };
    const reg = (bag, k, a, b, lo, up, off, nu, nv, puff) => patch(bag, k, (u, v) => { const d = lerp(a, b, u); return F.fp(d, lerp(lo(d), up(d), v), puff ? .004 + puff * Math.pow(Math.max(0, Math.sin(v * Math.PI)), .3) * (1 - Math.pow(u, 14)) : off); }, nu, nv);
    const path = (a, b, f, off, n = 30) => seq(n, t => { const d = lerp(a, b, t); return F.fp(d, f(d), off); });
    const disc = (d, y, r, r2, off, m) => { const p = F.fp(d, y, off), a = Math.atan2(p.n[0], p.n[2]); for (const e of [1, -1]) { const M = (dz, sz = 1) => new T.Matrix4().makeRotationY(e * a).multiply(new T.Matrix4().makeScale(1, 1, sz)).setPosition(e * (p[0] + p.n[0] * dz), p[1], p[2] + p.n[2] * dz); if (!hi) { glow.geo(new T.CircleGeometry(r * .9, 8), K.head, M(.004)); continue; } if (r2) { trim.geo(new T.CylinderGeometry(r2, r2, .01, 30).rotateX(Math.PI / 2), black, M(.002)); chrome.geo(new T.TorusGeometry(r2, .005, 8, 34), K.chrome, M(.006)); } trim.geo(new T.CylinderGeometry(r, r, .01, 30).rotateX(Math.PI / 2), col(0x2b3035), M(.005)); chrome.geo(new T.TorusGeometry(r, .006, 8, 34), K.chrome, M(.011)); chrome.geo(new T.TorusGeometry(r * .72, .004, 8, 30), K.chrome, M(.012)); glow.geo(new T.SphereGeometry(r * .64, 20, 12), K.head, M(.008, .32)); } };
    // fara
    { const q = C.lamp, lo = fn(q.lo), up = fn(q.hi), g = .011, O = q.o || 0, mid = d => (lo(d) + up(d)) / 2, li = d => Math.min(lo(d) + g, mid(d)), ui = d => Math.max(up(d) - g, mid(d)); reg(trim, col(0x17191c), q.a, q.b, lo, up, .004 + O, 60, 14);
      reg(B.c, col(q.dk ? 0x4a5056 : 0xa9b1b8), q.a + g, q.b - g * 1.6, li, ui, .008 + O, 56, 12); if (hi) for (const t of [.3, .62]) line(trim, path(q.a + .02, q.b - .05, d => lerp(li(d), ui(d), t), .009 + O), .004, col(0x59606a));
      { const [d, y] = q.P[0], p = F.fp(d, y, .03); s.lp = Object.assign(s.lp || [], [p[0], p[1], p[2]]); } for (const [d, y, r] of q.P) disc(d, y, r * (hi ? 1 : 1.2), 0, .006 + O); if (q.am && hi) { const [a, b, y0, y1] = q.am; reg(chrome, K.amber, a, b, d => Math.max(y0, li(d)), d => Math.max(Math.min(y1, ui(d)), li(d)), .012, 14, 4); }
      if (q.led) reg(glow, K.head, q.a + .03, q.b - .06, li, d => Math.min(li(d) + .012, ui(d)), .012, 40, 2); }
    // panjara va bamper
    for (const q of C.g) { const a = q.a || 0, b = q.ark ? F.side(l - .012, .34) + l - s.wf - ar - .006 : q.b, lo = fn(q.lo), up = fn(q.hi), off = q.off || .006; reg(B[q.m || 't'], q.k ? col(q.k) : black, a, b, lo, up, off, q.puff ? 60 : 44, q.puff ? 20 : 10, q.puff); if (!hi) continue;
      if (q.sl) { const [n, w, c] = q.sl; for (let i = 1; i <= n; i++) line(c ? chrome : trim, path(a, b - .012, d => lerp(lo(d), up(d), i / (n + 1)), off + .004), w, c ? K.chrome : dark); }
      if (q.sv) for (let i = 1; i < q.sv; i++) { const d = lerp(a, b, i / q.sv); line(chrome, [F.fp(d, lo(d), off + .003), F.fp(d, up(d), off + .003)], .009, K.chrome); }
      if (q.mesh) { const y0 = Math.min(lo(a), lo(b)), y1 = up(0), h = y1 - y0; for (let i = -4; i < b / .03 + 4; i++) for (const e of [1, -1]) { const P = seq(8, t => [i * .03 + e * (t - .5) * h * .7, y0 + h * t]).filter(([d, y]) => d >= a && d <= b && y >= lo(d) && y <= up(d)); if (P.length > 1) line(trim, P.map(([d, y]) => F.fp(d, y, off + .002)), .004, dark); } }
      if (q.fr) { const k = q.dk ? [trim, dark] : [chrome, K.chrome]; line(k[0], path(a, b, up, off + .003, 36), q.fr, k[1]); line(k[0], path(a, b, lo, off + .003, 36), q.fr, k[1]); const e = seq(5, t => F.fp(b, lerp(lo(b), up(b), t), off + .003)); line(k[0], e, q.fr, k[1]); if (a) line(k[0], seq(5, t => F.fp(a, lerp(lo(a), up(a), t), off + .003)), q.fr, k[1]); } }
    for (const [d, y, r, r2] of C.fog || []) disc(d, y, r, r2, .008);
    if (hi) { const [y, w, h, t] = C.badge, p = F.fp(0, y, .024), M = (sz, dz) => new T.Matrix4().makeRotationX(-Math.asin(clamp(p.n[1], -.9, .9))).multiply(new T.Matrix4().makeScale(w, h, sz)).setPosition(0, y, p[2] + dz); if (t === 1) chrome.geo(new T.SphereGeometry(1, 28, 14), col(0xc9a24a), M(.012, 0)); else { chrome.geo(new T.TorusGeometry(1, .16, 10, 40), K.chrome, M(.02, 0)); trim.geo(new T.CircleGeometry(1, 36), col(0x23262a), M(1, -.002)); chrome.geo(new T.SphereGeometry(.55, 20, 10), K.chrome, M(.008, 0)); } }
  }
  const [gx, g0, g1] = s.gr, fr = (f, X, y0, y1, off) => (u, v) => { const p = F.cap(lerp(-X, X, u) * (1 - .1 * v), lerp(y0, y1, v), f); p[2] += f * off; return p; }, one = { single: true };
  if (!FC) { patch(trim, black, fr(1, gx * hw * 1.05, g0, g1, .005), 36, 8, one); patch(trim, black, fr(1, hw * .62, s.low[0], s.low[1] - (sport ? 1e-3 : .02), .006), 36, 6, one); } patch(trim, black, fr(-1, hw * .72, .3, .42, .006), 30, 6, one);
  const strip0 = (...a) => strip(...a), strip = (bag, k, f, X, y, h, off, n = 24) => { if (!hi) n = 4; for (let i = 0; i < n; i++) { const p = F.cap(lerp(-X, X, i / n), y, f), q = F.cap(lerp(-X, X, (i + 1) / n), y, f); p[2] += f * off; q[2] += f * off; bag.bar(p, q, h, h, k); } };
  if (s.gu) { patch(trim, black, fr(1, s.gu[0] * hw, s.gu[1], s.gu[2], .006), 30, 4, one); strip0(chrome, K.chrome, 1, s.gu[0] * hw, s.gu[1] - .012, .012, .008); }
  const ng = FC ? 0 : hi ? (sport ? 5 : 7) : 2; for (let i = 0; i < ng; i++) strip(chrome, sport ? K.trim : K.chrome, 1, gx * hw * (1.02 - .1 * i / ng), lerp(g0 + .012, g1 - .012, i / (ng - 1)), i === 0 || i === ng - 1 ? .016 : .008, .009);
  if (hi) { if (!FC) for (let i = -9; i <= 9; i++) { const x = i / 9 * gx * hw * .95, p = F.cap(x, g0 + .01, 1), q = F.cap(x * .93, g1 - .01, 1); p[2] += .006; q[2] += .006; trim.bar(p, q, .006, .006, col(0x3a3d41)); } if (!FC) for (let i = 1; i < 4; i++) strip(trim, col(0x34373b), 1, hw * .6, lerp(s.low[0], s.low[1] - .02, i / 4), .007, .009); strip(chrome, K.chrome, -1, hw * .3, sport ? b0 - .05 : s.py + .2, .014, .016); if (s.old) for (const f of [1, -1]) { strip(chrome, K.chrome, f, hw * .97, .47, .07, .03); strip(trim, black, f, hw * .97, .47, .022, .062); } }
  if (FC) face(FC);
  const py = s.py; trim.cbox(0, py + .018, -l - .058, .53, .134, .014, black); if (!hi) trim.cbox(0, py + .03, -l - .067, .5, .11, .01, K.plate);
  for (const q of s.noex ? [] : s.dual || sport ? [-1, 1] : [-1]) { const ex = q * hw * .56; if (hi) { chrome.geo(new T.TorusGeometry(.043, .009, 10, 28), K.chrome, TR(ex, .3, -l - .05)); chrome.geo(new T.CylinderGeometry(.043, .043, .16, 28, 1, true).rotateX(Math.PI / 2), K.chrome, TR(ex, .3, -l + .03)); trim.geo(new T.CircleGeometry(.042, 24).rotateY(Math.PI), black, TR(ex, .3, -l - .035)); } else trim.cbox(ex, .27, -l - .03, .1, .06, .06, K.chrome); }

  // ---- ko'zgular, tutqichlar, choklar ----
  const zm = s.zA + .03, cm = F.cor(zm), El = (bag, k, x, y, z, a, b, c, n = 1) => bag.geo(new T.SphereGeometry(1, hi ? 32 : 8, hi ? 20 : 5), k, new T.Matrix4().makeScale(a, b, c).setPosition(x, y, z));
  for (const q of [-1, 1]) {
    El(s.bm ? trim : paint, s.bm ? black : W1, q * (cm.xe + .1), cm.y2 + .085, zm - .03, .115, .072, .085); trim.bar([q * (cm.x2 - .005), cm.y2 + .015, zm], [q * (cm.xe + .06), cm.y2 + .06, zm - .02], .05, .025, black); if (hi) { chrome.geo(new T.CircleGeometry(1, 28).rotateY(Math.PI), K.chrome, new T.Matrix4().makeScale(.094, .056, 1).setPosition(q * (cm.xe + .1), cm.y2 + .085, zm - .1)); El(trim, black, q * (cm.xe + .1), cm.y2 + .085, zm - .046, .108, .067, .072); }
    for (const z of sport ? [s.gap[1] + .16] : s.van ? [s.gap[1] + .14, s.gap[1] - .16] : [s.gap[1] + .16, s.wr + ar + .22]) { const y = F.ys(z) - .125, x = F.side(z, y); if (hi) { El(trim, black, q * (x - .003), y, z, .012, .03, .075); El(chrome, K.chrome, q * (x + .02), y + .004, z, .011, .013, .1); } else trim.cbox(q * (x + .01), y, z, .02, .025, .17, K.chrome); }
  }
  const off = .0015, sd = (z, y) => [F.side(z, y) + off, y, z], gw = hi ? .0045 : .014, nl = hi ? 22 : 3, vert = z => seq(nl, t => sd(z, lerp(.3, F.ys(z) - .06, t)));
  line(trim, vert(s.gap[0]), gw, black); line(trim, vert(s.gap[1]), gw, black); if (hi) {
    if (s.van) line(trim, vert(s.wr + .1), gw, black); else if (!sport) line(trim, seq(26, t => { const y = lerp(.3, F.ys(-1) - .06, t), d = y < s.r + ar ? Math.sqrt(Math.max(0, (ar + .05) ** 2 - (y - s.r) ** 2)) : 0; return sd(Math.min(s.gap[1] - .3, s.wr + Math.max(d, .16)), y); }), gw, black);
    line(trim, seq(30, t => sd(lerp(s.gap[0], sport ? s.gap[1] : s.wr + ar + .06, t), .3)), .006, black);
    line(trim, seq(26, t => { const z = lerp(s.cowl + .02, l - .13, t), x = F.w(z) * .84; { const y = F.topY(z, x) + off; return [x, y, z + F.shf(z, x, y)]; } }), .0045, black); line(trim, seq(14, t => { const z = lerp(s.deck - .02, -l + .1, t), x = F.w(z) * .83; { const y = F.topY(z, x) + off; return [x, y, z + F.shf(z, x, y)]; } }), .0045, black);
    line(trim, seq(16, t => { const z = l - .13, x = F.w(z) * .84 * (1 - t), y = F.topY(z, x) + off; return [x, y, z + F.shf(z, x, y)]; }), .0045, black);
    for (const f of FC ? [-1] : [1, -1]) { const h = F.wrap(f, 0, .6), y = f > 0 ? s.lamp[0] - .025 : s.tl[0] - .03; line(trim, seq(40, t => h(lerp(f > 0 ? gx * 1.1 / 1.7 : 0, 1, t) * .82, y, .0015)), .004, black); }
    { const z = s.wr - .05, y = F.ys(z) - .1; if (y > s.r + ar + .03) line(trim, seq(28, t => sd(z + Math.cos(t * 6.283) * .0, y)), .001, black); }
    if (s.mold) for (const [a, b] of [[s.gap[0] - .02, s.gap[1] + .03], [s.gap[1] - .03, s.wr + ar + .06]]) line(trim, seq(20, t => sd(lerp(a, b, t), s.my || .54)), s.mold, col(0x222427));
    // nishon: oldi va orqa
    for (const f of FC ? [-1] : [1, -1]) { const y = f > 0 ? (s.gu ? (s.gr[2] + s.gu[1]) / 2 : (g0 + g1) / 2) : Math.min(s.py + .27, b1 - .03), p = F.cap(0, y, f); chrome.geo(new T.SphereGeometry(1, 24, 12), FC && FC.badge[3] === 2 ? K.chrome : col(0xc9a24a), new T.Matrix4().makeScale(FC && FC.badge[3] === 2 ? .04 : .055, FC && FC.badge[3] === 2 ? .028 : .02, .01).setPosition(0, y, p[2] + f * .014)); }
    // artgichlar, antenna
    for (const [x0, x1] of [[.12, -.52], [.62, .02]]) { const g = (x, dz) => { const z = s.cowl - dz, c = F.cab(z, 2, 0), t = 1 - Math.abs(x) / c[0], p = F.cab(z, 2, clamp(t, 0, 1)); return [x, p[1] + .016, p[2]]; }; trim.bar(g(x0, .03), g(x1, .13), .012, .012, black); trim.bar(g(x0, .025), g((x0 + x1) / 2, .085), .018, .01, black); }
    El(trim, black, 0, F.cab(s.rt + .1, 2, 1)[1] + .006, s.rt + .1, .016, .032, .1);
    // salon ichi
    const sc = col(sport ? 0x5c1512 : 0x2b2a2a), sy = s.sy, sz = s.sz, sx = s.W / 1.86; for (const q of [-1, 1]) for (const z of sport ? [-.32] : [-.28 + sz, -1.12 + sz * .4]) { El(trim, sc, q * .37 * sx, .92 + sy, z - .16, .235 * sx, .4, .09); El(trim, sc, q * .37 * sx, .68 + sy, z + .08, .24, .1, .27); El(trim, sc, q * .37 * sx, 1.24 + sy * .92, z - .2, .12, .075, .05); chrome.cbox(q * .37 * sx - .05, 1.12 + sy, z - .2, .012, .1, .012, K.chrome); chrome.cbox(q * .37 * sx + .05, 1.12 + sy, z - .2, .012, .1, .012, K.chrome); }
    const dz = s.zA - .06; El(trim, black, 0, .9 + sy * .95, dz + .1, .74 * sx, .1, .25); trim.cbox(0, .32, -.3, s.W - .42, .1, 2.1, black); glow.cbox(0, .97 + sy * .95, dz - .1, .26, .1, .01, col(0x2a6d8f)); chrome.cbox(0, s.H - .16, s.wt + .13, .2, .055, .015, K.trim);
    const sw = new T.Matrix4().makeRotationX(-.45).setPosition(.37 * sx, .97 + sy * .95, dz - .3); trim.geo(new T.TorusGeometry(.17, .016, 12, 44), black, sw); trim.geo(new T.CylinderGeometry(.045, .045, .03, 20).rotateX(Math.PI / 2), black, sw); trim.geo(new T.BoxGeometry(.32, .025, .012), K.trim, sw);
    // haydovchi: mashinadan tushganda yashiriladi
    const dx = .37 * sx, hz = -.36 + sz, sk = col(0xd9a67e), hy = sport ? -.04 : 0; El(drv, col(0x27456e), dx, .92 + sy, hz, .2, .28, .13); El(drv, sk, dx, 1.23 + sy * .9 + hy, hz + .03, .085, .115, .098); El(drv, col(0x1f1712), dx, 1.27 + sy * .9 + hy, hz + .012, .093, .09, .1); for (const q of [-1, 1]) { drv.bar([dx + q * .19, 1.05 + sy, hz], [dx + q * .24, .9 + sy, hz + .22], .075, .075, col(0x27456e)); drv.bar([dx + q * .24, .9 + sy, hz + .22], [dx + q * .15, .98 + sy * .95, dz - .32], .06, .06, sk); }
  }
  if (sport) { const n = hi ? 24 : 4, Yp = 1.02; grid(seq(n, t => { const x = (1 - t) * hw * .88; return seq(hi ? 14 : 5, v => { const a = v * 6.283, d = .025 * (1 - t); return [x, Yp + d * -1 + Math.sin(a) * .014 + Math.cos(a) * .012, -l + .22 + Math.cos(a) * .13]; }); }), () => [paint, W1]); for (const q of [-1, 1]) trim.bar([q * .55, .9, -l + .3], [q * .55, 1, -l + .24], .02, .12, black); }
  if (s.clad) { const kc = col(0x202225); for (const c of [s.wf, s.wr]) patch(trim, kc, (u, v) => { const a = u * Math.PI, r = ar - .004 + .06 * v, z = c + Math.cos(a) * r, y = s.r + Math.sin(a) * r; return [F.side(z, y) + .009, y, z]; }, 60, 5); patch(trim, kc, (u, v) => { const z = lerp(s.wr + ar + .02, s.wf - ar - .02, u), y = lerp(.27, .4, v); return [F.side(z, y) + .009, y, z]; }, 40, 5);
    patch(trim, kc, (u, v) => { const p = F.wrap(-1, 0, l + s.wr - ar - .014)(u, lerp(.26, .47, v), .008); return p; }, 50, 6); }
  if (s.vent) patch(chrome, K.chrome, (u, v) => { const z = lerp(s.gap[0] + .03, s.gap[0] + .15, u), y = lerp(.8, .85, v) + u * .02; return [F.side(z, y) + .008, y, z]; }, 10, 5);
  if (suv || s.rail) line(chrome, seq(hi ? 24 : 3, t => { const z = lerp(s.rt + .1, s.wt - .1, t), p = F.cab(z, 1, .75); return [p[0], p[1] + .045 * Math.min(1, Math.sin(t * Math.PI) * 6), z]; }), .026, hi ? K.chrome : K.trim);
  if (o.taxi) glow.cbox(0, s.H, -.4, .5, .17, .2, col(0xffb52a));
  if (o.dan) { for (const q of [1, -1]) glow.cbox(q * .28, s.H + .02, -.36, .52, .1, .2, col(q > 0 ? 0xff2020 : 0x2050ff)); trim.cbox(0, s.H - .01, -.36, 1.1, .04, .22, black); for (const [y, c] of [[.6, 0x1c4fc0], [.55, 0x1d8a4a]]) line(trim, seq(14, t => { const p = sd(lerp(s.wr + ar + .08, s.wf - ar - .08, t), y); p[0] += .006; return p; }), .042, col(c)); }
  if (o.wheels) for (const z of [s.wf, s.wr]) for (const q of [-1, 1]) wheelBag(trim, s.r, .24, q * (hw - .13), z, 1);
  const out = { paint: paint.build(), trim: trim.build(), glass: glass.build(), glow: glow.build() }; if (hi) { out.chrome = chrome.build(); out.drv = drv.build(); } return out;
}
// kuzov yuzasiga yopishgan yozuv (taksi, politsiya)
function sideDecal(s, z0, z1, y0, y1, tex, mir) {
  const F = carSurface(s), g = new T.PlaneGeometry(1, 1, 48, 8), G = []; for (const q of [1, -1]) { const h = g.clone(), P = h.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i) + .5, v = P.getY(i) + .5, z = q > 0 ? lerp(z1, z0, u) : lerp(z0, z1, u), y = lerp(y0, y1, v); P.setXYZ(i, q * (F.side(z, y) + .014), y, z); if (mir && q < 0) h.attributes.uv.setX(i, 1 - u); } h.computeVertexNormals(); G.push(h); }
  const m = new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: .4, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); return G.map(h => new T.Mesh(h, m));
}
function busParts() {
  const paint = new Bag(), trim = new Bag(), glass = new Bag(), glow = new Bag(), W = 1.28, L = 5.6, w = col(0xffffff), blue = col(0x1f7a4a);
  paint.cbox(0, .42, 0, W * 2, 2.7, L * 2, w); paint.cbox(0, 3.12, -.6, 1.9, .22, 8, col(0xd6d6d6));
  trim.cbox(0, .95, 0, W * 2 + .02, .34, L * 2 + .02, blue);
  for (const q of [-1, 1]) for (let i = 0; i < 7; i++) glass.cbox(q * W, 1.5, L - 1.5 - i * 1.45, .05, 1.05, 1.28, K.glass);
  glass.cbox(0, 1.32, L, 2.2, 1.35, .06, K.glass); glass.cbox(0, 1.7, -L, 1.9, .8, .06, K.glass);
  glow.cbox(0, 2.75, L + .01, 1.7, .26, .05, K.amber);
  for (const q of [-1, 1]) { glow.cbox(q * .95, .62, L + .02, .32, .18, .05, K.head); glow.cbox(q * 1.05, .7, -L - .02, .22, .4, .05, K.tail); for (const z of [3.4, -2.7]) wheelBag(trim, .5, .3, q * (W - .13), z, 1); }
  return { paint: paint.build(), trim: trim.build(), glass: glass.build(), glow: glow.build() };
}
function truckParts() {
  const paint = new Bag(), trim = new Bag(), glass = new Bag(), glow = new Bag(), w = col(0xffffff);
  paint.cbox(0, .5, 2.55, 2.1, 1.05, 1.9, w); paint.box(-1, 1, 1.5, 2.25, 1.6, 2.9, w); trim.cbox(0, .75, -1, 2.35, 2.35, 5, col(0xe9e6de)); trim.cbox(0, .45, -.5, 1.4, .3, 6.2, K.trim);
  glass.quad([-.92, 1.54, 3.3], [.92, 1.54, 3.3], [.86, 2.2, 2.92], [-.86, 2.2, 2.92], K.glass);
  for (const q of [-1, 1]) { glass.cbox(q * 1, 1.6, 2.35, .04, .5, .85, K.glass); glow.cbox(q * .8, .85, 3.5, .34, .2, .05, K.head); glow.cbox(q * 1, .8, -3.52, .16, .3, .05, K.tail); trim.cbox(q * 1.18, 2, -1, .03, .5, 4.2, col(0xb3261e)); for (const z of [2.4, -2.2]) wheelBag(trim, .44, .28, q * .95, z, 1); }
  trim.cbox(0, .5, 3.52, 2, .22, .1, K.chrome);
  return { paint: paint.build(), trim: trim.build(), glass: glass.build(), glow: glow.build() };
}

// O'yinchi tanlaydigan mashinalar
// taksi tariflari: kichik mashina Start, o'rtacha Komfort, katta va zo'rlari Biznes. Yuqori toifadagi mashina pastki tarifda ham ishlay oladi
const TARIF = { start: { nom: 'Start', k: 1 }, komfort: { nom: 'Komfort', k: 1.5 }, biznes: { nom: 'Biznes', k: 2.4 } }, TOIFA = { cobalt: 1, gentra: 1, taxi: 1, nexia3: 1, onix: 1, malibu: 2, tracker: 2, captiva: 2, byd: 2, police: 2, sport: 2 }, tarifL = id => Object.keys(TARIF).slice(0, (TOIFA[id] || 0) + 1);
const GARAGE = [
  { id: 'taxi', name: 'Gentra Taksi', note: 'Shahar taksisi', spec: 'gentra', no: ['T 104', 'TX'], base: 0xffb400, fin: 'gloss', vmax: 46, acc: 10, grip: 7.6 },
  { id: 'malibu', name: 'Malibu', note: 'Turbo, qulay', spec: 'malibu', no: ['N 777', 'NA'], base: 0x0b0b0d, fin: 'metal', vmax: 59, acc: 13.5, grip: 8.6 },
  { id: 'gentra', name: 'Gentra', note: 'Hamma sevadi', spec: 'gentra', no: ['G 315', 'BA'], base: 0xf3f4f5, fin: 'gloss', vmax: 48, acc: 10.4, grip: 7.8 },
  { id: 'cobalt', name: 'Cobalt', note: 'Baland, chidamli', spec: 'cobalt', no: ['C 040', 'QA'], base: 0xf3f4f5, fin: 'gloss', vmax: 46, acc: 10, grip: 7.4 },
  { id: 'onix', name: 'Onix', note: 'Yangi, yengil', spec: 'onix', no: ['O 226', 'NX'], base: 0x9aa0a6, fin: 'metal', vmax: 51, acc: 11.6, grip: 8.2 },
  { id: 'tracker', name: 'Tracker', note: 'Turbo krossover', spec: 'tracker', no: ['T 909', 'RA'], base: 0x0b3fae, fin: 'metal', vmax: 50, acc: 11.2, grip: 7.9 },
  { id: 'captiva', name: 'Captiva', note: 'Katta oila mashinasi', spec: 'captiva', no: ['K 202', 'QS'], base: 0x2b3036, fin: 'metal', vmax: 49, acc: 10.6, grip: 7.1 },
  { id: 'byd', name: 'BYD Song', note: 'Gibrid, tovushsiz', spec: 'byd', no: ['B 555', 'YD'], base: 0x0c5a43, fin: 'pearl', vmax: 50, acc: 13, grip: 8 },
  { id: 'nexia', name: 'Nexia 2', note: 'Afsona', spec: 'nexia', no: ['N 189', 'EA'], base: 0x9aa0a6, fin: 'metal', vmax: 45, acc: 9.6, grip: 6.9 },
  { id: 'nexia3', name: 'Nexia 3', note: 'Yangi avlod', spec: 'nexia3', no: ['N 283', 'EB'], base: 0xf3f4f5, fin: 'gloss', vmax: 47, acc: 10.1, grip: 7.5 },
  { id: 'nexia1', name: 'Nexia 1', note: 'Sariq taksi, eski do‘st', spec: 'nexia1', no: ['N 687', 'CB'], base: 0xffb400, fin: 'gloss', vmax: 44, acc: 9.2, grip: 6.7 },
  { id: 'spark', name: 'Spark', note: 'Tor ko‘chalar uchun', spec: 'spark', no: ['S 061', 'PA'], base: 0xc8101a, fin: 'gloss', vmax: 42, acc: 9, grip: 7.8 },
  { id: 'matiz', name: 'Matiz', note: 'Kichkina, chaqqon', spec: 'matiz', no: ['M 418', 'TA'], base: 0x0f8fb8, fin: 'metal', vmax: 39, acc: 8.4, grip: 7.6 },
  { id: 'damas', name: 'Damas', note: 'Yetti kishi sig‘adi', spec: 'damas', no: ['D 007', 'MS'], base: 0xf3f4f5, fin: 'gloss', vmax: 34, acc: 7.6, grip: 6 },
  { id: 'jiguli', name: 'Jiguli 07', note: 'Bobomdan qolgan', spec: 'jiguli', no: ['J 707', 'UZ'], base: 0x7a0f2b, fin: 'gloss', vmax: 41, acc: 8.8, grip: 5.8 },
  { id: 'granta', name: 'Lada Granta', note: 'Oddiy, ishonchli', spec: 'granta', no: ['L 163', 'AD'], base: 0x1537a6, fin: 'metal', vmax: 45, acc: 9.4, grip: 7.1 },
  { id: 'police', name: 'YHXB Malibu', note: 'Sirenali', spec: 'malibu', no: ['P 091', 'PA'], base: 0xf3f4f5, fin: 'gloss', vmax: 60, acc: 14.5, grip: 9.2 },
  { id: 'sport', name: 'Sport kupe', note: 'Eng tez', spec: 'sport', no: ['S 001', 'SS'], base: 0xc8101a, fin: 'metal', vmax: 66, acc: 16.5, grip: 8.8 }
];
// Xizmat mashinalari: garajda ko'rinmaydi, faqat ish paytida beriladi
const MAXSUS = [
  { id: 'tez', name: 'Tez yordam', spec: 'damas', max: 1, no: ['T 103', 'TY'], base: 0xf6f7f8, fin: 'gloss', vmax: 40, acc: 10.5, grip: 7.6 }
];
// Avtomobil lagi: rang qatlami + metall zarrachalar + qiya qarashda o'zgaruvchi tus + shaffof lak
const FINISH = {
  gloss: { name: 'Yaltiroq', metal: 0, rough: .45, coat: 1, coatR: .03, flake: 0, flop: 0 },
  metal: { name: 'Metallik', metal: .62, rough: .36, coat: 1, coatR: .03, flake: .045, flop: .35 },
  pearl: { name: 'Perlamutr', metal: .4, rough: .34, coat: 1, coatR: .02, flake: .035, flop: .75 },
  matte: { name: 'Mat', metal: .25, rough: .62, coat: 0, coatR: 1, flake: .025, flop: 0 },
  chrome: { name: 'Xrom', metal: 1, rough: .07, coat: 0, coatR: 0, flake: 0, flop: 0 }
};
const SWATCH = [0xffb400, 0xe8501a, 0xc8101a, 0x7a0f2b, 0x5a2a9c, 0x0b3fae, 0x0f8fb8, 0x0c5a43, 0x2b3036, 0x0b0b0d, 0x9aa0a6, 0xf3f4f5];
const PXU = { value: .0018 }; // bitta pikselning burchak o'lchami
function carPaint() {
  const u = { uFlake: { value: 0 }, uFlop: { value: 0 }, uPx: PXU, uAlt: { value: new T.Color() }, uSuv: Wet.U.uWet }, m = new T.MeshPhysicalMaterial({ vertexColors: true, clearcoat: 1 });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
    s.vertexShader = 'varying vec3 vLp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLp=position;');
    s.fragmentShader = `varying vec3 vLp;uniform float uFlake,uFlop,uPx,uSuv;uniform vec3 uAlt;
vec3 fh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx)*2.-1.;}
` + s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ float ndv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);
  diffuseColor.rgb=mix(diffuseColor.rgb,uAlt,uFlop*smoothstep(.05,.95,pow(1.-ndv,1.4)));
  if(uFlake>0.){ float k=uFlake*clamp(.0015/uPx,.3,1.); float l=max(0.,log2(length(vViewPosition)*uPx*1.15/.0011)); float s0=900./exp2(floor(l)); vec3 a=fh(floor(vLp*s0)+7.),b=fh(floor(vLp*s0*.5)+19.); vec3 f=mix(a,b,fract(l)); normal=normalize(normal+f*k); diffuseColor.rgb*=1.+f.x*k*1.1; } }`).replace('#include <clearcoat_normal_fragment_maps>', `#include <clearcoat_normal_fragment_maps>
#ifdef CLEARCOAT
{ // tiniq lak qatlami: ostidagi bo'yoqdan alohida silliq yuza, mayda to'lqini bor; yomg'irda ustida tomchilar turadi
  float pz=length(vViewPosition)*uPx; clearcoatNormal=normalize(clearcoatNormal+sin(vLp.yzx*230.+2.6*sin(vLp.zxy*117.))*.0075*clamp(.005/pz-.25,0.,1.));
  if(uSuv>.01&&pz<.0065){ vec3 fn=normalize(cross(dFdx(vLp),dFdy(vLp))),an=abs(fn); vec2 g=an.y>.55?vLp.xz:an.x>an.z?vLp.zy:vLp.xy; for(int i=0;i<2;i++){ float S=i==0?46.:83.; vec2 c=floor(g*S),q=fract(g*S)-.5; vec3 h=fh(vec3(c,float(i)*7.+3.))*.5+.5; q-=(h.xy-.5)*.5; float r=.1+.27*h.z*h.z,d=length(q*vec2(1.,an.y>.55?1.:.72))/r; if(d<1.&&h.x+h.y<1.25*uSuv+.2){ vec3 b=normalize(vec3(q/r*.95,.55)); float w=smoothstep(.0065,.003,pz); clearcoatNormal=normalize(mix(clearcoatNormal,normalize(clearcoatNormal+vec3(b.xy*.9,0.)),w)); diffuseColor.rgb*=1.-.3*w*smoothstep(.5,1.,d); } } } }
#endif`); };
  { const base = m.onBeforeCompile; m.onBeforeCompile = s => { base(s); Snow.inject(s, .34, true); }; m.customProgramCacheKey = () => 'lak'; }
  m.setPaint = (hex, fin) => { const f = FINISH[fin], c = col(hex), h = {}; c.getHSL(h); m.color.copy(c).multiplyScalar(f.metal > .9 ? .9 : .54 - .3 * Math.min(1, c.r * .3 + c.g * .59 + c.b * .11)); if (fin === 'chrome') m.color.lerp(new T.Color(1, 1, 1), .35); m.metalness = f.metal; m.roughness = f.rough; m.clearcoat = f.coat; m.clearcoatRoughness = f.coatR; m.envMapIntensity = fin === 'chrome' ? 2 : fin === 'matte' ? .9 : 1.15; u.uFlake.value = f.flake; u.uFlop.value = f.flop; u.uAlt.value.copy(m.color); if (fin === 'pearl') u.uAlt.value.setHSL((h.h + .1) % 1, Math.max(.5, h.s * .9), clamp(h.l * 1.25 + .04, .08, .5)); else u.uAlt.value.multiplyScalar(.3); m.needsUpdate = true; };
  return m;
}

// urilgan joylar: tana shu nuqtalarda ichkariga eziladi va tirnaladi (o'yinchi mashinasi)
const Dent = {
  U: { uDent: { value: Array.from({ length: 6 }, () => new T.Vector4()) } },
  show(d) { this.U.uDent.value.forEach((v, i) => d[i] ? v.set(...d[i]) : v.set(0, 0, 0, 0)); },
  hit(d, x, y, z, w) { let b = null; for (const q of d) if (Math.hypot(q[0] - x, q[2] - z) < .55) b = q; if (b) b[3] = Math.min(.2, b[3] + w * .6); else { if (d.length > 5) d.sort((a, c) => c[3] - a[3]).pop(); d.push([x, y, z, w]); } this.show(d); },
  inject(m, bo) { const old = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey.call(m) : ''; m.onBeforeCompile = (s, r) => { if (old) old.call(m, s, r); s.uniforms.uDent = this.U.uDent;
    s.vertexShader = `uniform vec4 uDent[6];varying float vDent;
vec3 ez(vec3 p,out float w){w=0.;vec3 o=p;for(int i=0;i<6;i++){vec4 D=uDent[i];if(D.w<=0.)continue;vec3 d=o-D.xyz;float k=exp(-dot(d*vec3(1.,1.2,1.),d*vec3(1.,1.2,1.))*4.5);float n=.8+.4*sin(o.x*13.+D.z*7.)*sin(o.y*17.+o.z*11.)+.3*sin(o.x*31.+o.y*9.)*sin(o.y*37.+o.z*29.);p-=normalize(vec3(D.x*1.4,0.,D.z*.55)+1e-4)*(D.w*k*n*1.5);w+=k*D.w*8.*n;}return p;}
` + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed=ez(transformed,vDent);');
    if (bo) s.fragmentShader = 'varying float vDent;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ float g=fract(sin(dot(floor(vLp.yz*vec2(90.,26.)),vec2(12.9,78.2)))*43758.5)*.6+fract(sin(dot(floor(vLp.xy*vec2(30.,110.)),vec2(39.3,11.1)))*24634.6)*.4; float q=smoothstep(.4,.85,vDent*(.5+.8*g)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.05,.048)+g*.09,q*.85); vec3 ex=cross(dFdx(vViewPosition),dFdy(vViewPosition)); normal=normalize(mix(normal,ex/max(length(ex),1e-9),clamp(vDent*1.3,0.,.9))+(vec3(g,fract(g*7.3),fract(g*3.1))-.5)*min(.5,vDent)*.4); }').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef CLEARCOAT\nmaterial.clearcoat*=1.-.9*smoothstep(.25,.7,vDent);material.clearcoatRoughness=min(1.,material.clearcoatRoughness+vDent*.3);\n#endif'); Avariya.qosh(s, m); };
    m.customProgramCacheKey = () => key + 'ez' + (bo ? 1 : 0) + Object.keys(m.userData).sort(); return m; }
};
const LITE = {}, HI = {}; // batafsil geometriya keshi
// Tayyor 3D modellar (Blender'dan, tools/mashina.py). Fayl kelguncha yoki kelmasa kod bilan chizilgan mashina turadi.
// pl: nomer [old y, orqa y], bl: tepadagi stop chirog'i z, o: haydovchi [x, y, z, rul y, rul z]
const Model = {
  M: { malibu: { pl: [.47, .8], o: [.38, 1.08, -.22, .93, .39] }, damas: { pl: [.45, .68], o: [.35, 1.3, .46, 1.12, .98] }, nexia1: { pl: [.45, .45, .035], o: [.4, 1.1, -.08, .92, .5] }, jiguli: { pl: [.45, .67], o: [.36, 1.14, .1, .9, .5] },
    gentra: { pl: [0.49, 0.81], o: [0.37, 1.08, -0.10, 0.89, 0.50] },
    cobalt: { pl: [0.497, 0.545], o: [0.37, 1.13, -0.04, 0.93, 0.56] },
    nexia: { pl: [0.495, 0.81], o: [0.37, 1.04, -0.12, 0.86, 0.48] },
    nexia3: { pl: [0.445, 0.83], o: [0.37, 1.13, -0.04, 0.93, 0.56] },
    granta: { pl: [0.52, 0.81], o: [0.37, 1.12, -0.10, 0.92, 0.50] },
    onix: { pl: [0.49, 0.565], o: [0.37, 1.10, -0.12, 0.91, 0.48] },
    spark: { pl: [0.44, 0.765], o: [0.33, 1.14, 0.02, 0.94, 0.62] },
    matiz: { pl: [0.497, 0.715], o: [0.33, 1.11, 0.08, 0.92, 0.68] },
    tracker: { pl: [0.632, 0.533], o: [0.37, 1.22, 0.04, 1.00, 0.64] },
    captiva: { pl: [0.383, 0.895], o: [0.37, 1.33, 0.12, 1.08, 0.72] },
    sport: { pl: [.42, .5], o: [.36, .86, -.12, .74, .42] }, byd: { pl: [0.545, 0.6], o: [0.37, 1.26, 0.06, 1.03, 0.66] } }, w: {},
  TX: { nexia1: [['taxi1', 1]], gentra: [['taxi', 1], ['dan', 2]], matiz: [['taxim', 1]], damas: [['tez', 3]] }, // taksi va DAN nusxalari
  parse(buf) {
    const n = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), K = h.k.map(col), G = {}; let o = 4 + n;
    this.qz = {}; for (const k in h.p) { const [nv, ni] = h.p[k], g = new T.BufferGeometry(), P = new Int16Array(buf, o, nv * 3), F = new Float32Array(nv * 3), C = new Float32Array(nv * 3); o += nv * 6; const big = nv > 65535, ib = buf.slice(o, o += ni * (big ? 4 : 2)), N = new Int8Array(buf, o, nv * 3), Q = new Float32Array(nv * 3); o += nv * 3; const c = new Uint8Array(buf, o, nv); o += nv; o += -(o - 4 - n) & 3;
      for (let i = 0; i < nv * 3; i++) { F[i] = P[i] / 32767 * h.s; Q[i] = N[i] / 127; } for (let i = 0; i < nv; i++) { let q = K[c[i]]; if (k === 'glow' && q.r > q.g * 6) q = this.qz[c[i]] || (this.qz[c[i]] = q.clone().multiplyScalar(.42)); C[i * 3] = q.r; C[i * 3 + 1] = q.g; C[i * 3 + 2] = q.b; }
      g.setAttribute('position', new T.BufferAttribute(F, 3)); g.setAttribute('normal', new T.BufferAttribute(Q, 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(nv * 2), 2)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setIndex(new T.BufferAttribute(big ? new Uint32Array(ib) : new Uint16Array(ib), 1)); G[k] = g; }
    return { h, G };
  },
  load(id, l) { const k = id + (l ? '-l' : ''); return this.w[k] || (this.w[k] = fetch('mashina/' + k + '.bin?5').then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => this.parse(b)).catch(e => { this.w[k] = null; throw e; })); },
  // z o'qi bo'ylab nur: (x, y) nuqtada old (f=1) yoki orqa (f=-1) yuza qayerda
  ray(G, x, y, f) { let b = null; for (const g of G) { const P = g.attributes.position.array, I = g.index.array; for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, c = I[i + 1] * 3, d = I[i + 2] * 3, x0 = P[a] - x, y0 = P[a + 1] - y, x1 = P[c] - x, y1 = P[c + 1] - y, x2 = P[d] - x, y2 = P[d + 1] - y, u = x1 * y2 - x2 * y1, v = x2 * y0 - x0 * y2, w = x0 * y1 - x1 * y0; if ((u < 0 || v < 0 || w < 0) && (u > 0 || v > 0 || w > 0)) continue; const S = u + v + w; if (!S) continue; const z = (u * P[a + 2] + v * P[c + 2] + w * P[d + 2]) / S; if (b === null || z * f > b * f) b = z; } } return b; },
  // Blender modellarida fara linzasining o'rni [yon, balandlik, old], metr: nur shu yerdan chiqadi
  LP: { gentra: [.6, .68, 2.08], cobalt: [.7, .73, 2], nexia: [.56, .65, 2.12], nexia3: [.63, .76, 1.97], granta: [.58, .74, 1.97], onix: [.72, .72, 2.02], spark: [.61, .77, 1.54], tracker: [.72, .7, 1.85], byd: [.75, .9, 2.08], damas: [.5, .95], nexia1: [.5, .61] },
  // orqa chiroqlar o'rni [yon, balandlik, orqa], metr
  TL: { malibu: [0.57, 0.84, 2.34], damas: [0.63, 0.84, 1.75], nexia1: [0.68, 0.7, 1.99], jiguli: [0.48, 0.67, 2.04], gentra: [0.69, 0.93, 2.12], cobalt: [0.7, 0.94, 2.09], nexia: [0.73, 0.84, 2.11], nexia3: [0.64, 0.83, 2.06], granta: [0.61, 0.94, 2.03], onix: [0.6, 0.88, 2.16], spark: [0.53, 0.79, 1.71], matiz: [0.66, 0.81, 1.62], tracker: [0.76, 0.98, 1.9], captiva: [0.78, 0.91, 2.1], sport: [0.74, 0.74, 2.07], byd: [0.62, 0.7, 2.32] },
  // o'yinchi mashinasi uchun: tayyor bo'lsa true qaytaradi
  async hi(id) { const m = this.M[id]; if (!m || m.on) return false; const [{ h, G }] = await Promise.all([this.load(id), this.swap(id).catch(() => { })]); if (m.on) return false; m.on = 1; const s = SPEC[id], f = HI[id] || (HI[id] = { ...carParts(s, { hi: 1 }), cal: caliper(s.r) }); if (this.LP[id]) Object.assign(s.lp, this.LP[id]); s.lp.t = this.TL[id]; Object.assign(s, { wf: h.wf, wr: h.wr, r: h.r, xf: h.xf, xr: h.xr }); const E = new T.BufferGeometry(); E.setAttribute('position', new T.BufferAttribute(new Float32Array(0), 3)); E.setAttribute('normal', new T.BufferAttribute(new Float32Array(0), 3));
    const p = { m: 1, drv: f.drv, cal: caliper(h.r), wheel: G.wheel }; for (const k of ['paint', 'trim', 'chrome', 'glass', 'glow']) p[k] = G[k] || E; if (G.lens) p.lens = G.lens; const A = [p.paint, p.trim, p.chrome].filter(g => g.index); if (!this.LP[id] || this.LP[id].length < 3) { const z = this.ray(A, s.lp[0], s.lp[1], 1); if (z > s.L / 2 - .9) s.lp[2] = z + .05; } p.pz = [1, -1].map((q, i) => { const y = m.pl[i], L = [-.2, 0, .2].flatMap(x => [-.05, 0, .05].map(e => this.ray(A, x, y + e, q))).filter(v => v !== null); return L.length ? (q > 0 ? Math.max(...L) : Math.min(...L)) + q * (.012 + (q < 0 && m.pl[2] || 0)) : q * s.L / 2; }); { const g = p.glow, S = new T.BufferGeometry(), I = []; if (g.index) { const P = g.attributes.position.array, C = g.attributes.color.array, J = g.index.array; for (let i = 0; i < J.length; i += 3) { const a = J[i] * 3; if (P[a + 2] < 0 && C[a] > C[a + 1] * 6) I.push(J[i], J[i + 1], J[i + 2]); } S.setAttribute('position', g.attributes.position); } else S.setAttribute('position', E.attributes.position); S.setIndex(I); p.stop = S; }
    HI[id] = p; return true; },
  // trafikdagi va o'yinchi soyasidagi oddiy mashinani yengil model bilan almashtiradi
  swap(id) { const m = this.M[id]; return m.sw || (m.sw = Promise.all([this.lite(id), ...(this.TX[id] || []).map(q => this.lite(id, q[1]))]).then(L => { [[id, L[0]], ...(this.TX[id] || []).map((q, i) => [q[0], L[i + 1]])].forEach(([k, g]) => { if (!g) return; LITE[k] = g; const t = Traffic.im[k]; if (t) Traffic.geo(k, g); }); if (this.LP[id]) Object.assign(SPEC[id].lp, this.LP[id]); SPEC[id].lp.t = this.TL[id]; }).catch(e => { m.sw = null; throw e; })); },
  // yengil nusxa: trafik, soya va aks uchun; g'ildiraklari oddiy
  // tez yordam: qizil chiziq, ko'k-qizil chiroq, tomda xoch
  tez(s, t, b) { const Q = col(0xd4141c), S = carSurface(s), n = 14; for (const q of [1, -1]) for (let i = 0; i < n; i++) { const a = lerp(-1.55, 1.2, i / n), e = lerp(-1.55, 1.2, (i + 1) / n), p = z => q * (S.side(z, .58) + .01), v = [[p(a), .54, a], [p(e), .54, e], [p(e), .63, e], [p(a), .63, a]]; q > 0 ? t.quad(v[1], v[0], v[3], v[2], Q) : t.quad(v[0], v[1], v[2], v[3], Q); } t.cbox(0, s.H + .005, .55, 1, .05, .26, col(0x22252a)); b.cbox(.28, s.H + .055, .55, .38, .11, .2, col(0x1040ff)); b.cbox(-.28, s.H + .055, .55, .38, .11, .2, col(0xff1410)); t.cbox(0, s.H + .005, -.9, .5, .03, .16, Q); t.cbox(0, s.H + .005, -.9, .16, .032, .5, Q); },
  // taxi: 1 taksi, 2 YPX, 3 tez yordam
  async lite(id, taxi) { const { h, G } = await this.load(id, 1), s = SPEC[id], b = new Bag(), t = new Bag(), W = col(0xffffff), P = G.trim, cat = (B, g) => { const q = g.toNonIndexed(), a = q.attributes; for (const [k, l] of [['position', 'p'], ['normal', 'n'], ['uv', 'u'], ['color', 'c']]) { const r = a[k].array; for (let i = 0; i < r.length; i++) B[l].push(r[i]); } };
    cat(t, P); for (const [z, x] of [[h.wf, h.xf], [h.wr, h.xr]]) for (const q of [-1, 1]) wheelBag(t, h.r, .2, q * x, z, 1); if (G.glow) cat(b, G.glow); if (taxi === 1) b.cbox(0, s.H, -.4, .5, .17, .2, col(0xffb52a)); else if (taxi === 3) this.tez(s, t, b); else if (taxi) { t.cbox(0, s.H + .01, -.38, 1.06, .05, .22, col(0x22252a)); b.cbox(.32, s.H + .06, -.38, .4, .1, .18, col(0x1040ff)); b.cbox(-.32, s.H + .06, -.38, .4, .1, .18, col(0xff1410)); } if (!b.p.length) b.cbox(0, .5, 0, .01, .01, .01, W); return { paint: G.paint, trim: t.build(), glass: G.glass, glow: b.build() }; }
};
function buildPlayerCar(c, mats) {
  if (c.kuz) return Avtobus.yasa(c, mats);
  const s = SPEC[c.spec], g = new T.Group(), body = new T.Group(), p = HI[c.spec] || (HI[c.spec] = { ...carParts(s, { hi: 1 }), wheel: wheelGeo(s.r, s.wh), cal: caliper(s.r) }), md = p.m && Model.M[c.spec];
  const std = o => new T.MeshStandardMaterial(Object.assign({ vertexColors: true, envMapIntensity: 1 }, o));
  const paint = carPaint(); paint.setPaint(c.paint, c.finish);
  const trim = std({ roughness: .62, metalness: 0, envMapIntensity: .6 }), chrome = std({ roughness: .14, metalness: .95, envMapIntensity: 1.3 }), rub = std({ roughness: .42, metalness: .3, envMapIntensity: .8 }), glass = new T.MeshStandardMaterial({ color: 0x070b0e, roughness: .03, metalness: .1, transparent: true, opacity: .7, envMapIntensity: 1.5, depthWrite: false });
  const glow = mats.glow.clone(); glow.userData = { chiroq: 1 }; glass.userData = { darz: 1, butun: 1 }; Dent.inject(paint, true); for (const m of [trim, chrome, glass, glow]) Dent.inject(m);
  const ich = [], plates = []; const add = (geo, m, sh) => { const x = new T.Mesh(geo, m); x.castShadow = !!sh; body.add(x); return x; };
  add(p.paint, paint, 1); add(p.trim, trim); const drv = add(p.drv, trim); add(p.chrome, chrome); add(p.glow, glow).onBeforeRender = () => glow.color.copy(mats.glow.color); add(p.glass, glass, 1).renderOrder = 2; if (p.lens) { const le = std({ vertexColors: false, color: 0xdfe8ee, roughness: .04, metalness: 0, transparent: true, opacity: .13, envMapIntensity: 2.2, depthWrite: false }); le.userData = { chiroq: 1 }; Dent.inject(le); ich.push(le); add(p.lens, le).renderOrder = 3; }
  const bq = carSurface(s).cab(s.rt - .07, 2, 1), brake = add(new T.BoxGeometry(.42, .022, .03).translate(0, bq[1] + .008, bq[2]), new T.MeshBasicMaterial({ color: 0x400000 }));
  const std2 = []; const decal = (z0, z1, y0, y1, w, h, draw, mir) => sideDecal(s, z0, z1, y0, y1, canvasTex(w, h, draw, { aniso: 8 }), mir).forEach(m => { std2.push(m.material); body.add(m); });
  const nr = Nomer.of(c.id), py = s.py; if (nr) { const m = new T.MeshLambertMaterial({ map: canvasTex(512, 114, (x, w, h) => Nomer.draw(x, w, h, nr), { aniso: 8 }) }), q = s.gr[1] - s.low[1], fy = s.fpl || (q > .13 ? (s.gr[1] + s.low[1]) / 2 : s.low[1] + .06), fz = carSurface(s).cap(0, fy, 1)[2] + .024 + (s.fpz || 0); for (const f of [1, -1]) { const p = new T.Mesh(new T.PlaneGeometry(.5, .112), m), p0 = HI[c.spec]; p.rotation.y = f > 0 ? 0 : Math.PI; p.position.set(0, f > 0 ? fy : py + .085, f > 0 ? fz : -s.L / 2 - .069); if (md) p.position.set(0, md.pl[f > 0 ? 0 : 1], p0.pz[f > 0 ? 0 : 1]); body.add(p); plates.push(p); } }
  if (md) { body.remove(brake); brake.geometry = p.stop; brake.material.blending = T.AdditiveBlending; brake.material.transparent = true; brake.material.depthWrite = false; brake.material.polygonOffset = true; brake.material.polygonOffsetFactor = brake.material.polygonOffsetUnits = -2; body.add(brake); }
  let siren = null;
  if (c.id === 'damas') decal(-1.62, .1, .62, .9, 768, 128, (x, w, h) => { const P = (k, a) => { x.fillStyle = k; x.beginPath(); a.forEach(([u, v], i) => x[i ? 'lineTo' : 'moveTo']((1 - u) * w, v * h)); x.fill(); }; P('#e2571e', [[.03, .12], [.86, .3], [.78, .5], [.03, .3]]); P('#4a2a22', [[.03, .4], [.74, .58], [.68, .72], [.03, .52]]); P('#1c4fc0', [[.98, .34], [.84, .62], [.98, .62], [.7, .98], [.62, .98], [.74, .72], [.66, .72], [.84, .34]]); }, 1);
  if (c.id === 'taxi' || c.id === 'nexia1') {
    if (c.id === 'taxi') decal(-.8, .9, .56, .73, 768, 80, (x, w, h) => { x.fillStyle = '#111'; x.font = '900 62px Overpass,Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('TAKSI 40', w * .34, h * .56); for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) x.fillRect(w * .64 + i * 17, 6 + j * 17, 17, 17); });
    const t = canvasTex(256, 64, (x, w, h) => { x.fillStyle = '#ffeaa0'; x.fillRect(0, 0, w, h); x.fillStyle = '#111'; x.font = '900 50px Overpass,Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('TAKSI', w / 2, h * .56); }), sh = new T.Shape(); sh.moveTo(-.12, 0); sh.lineTo(.12, 0); sh.quadraticCurveTo(.1, .19, .06, .19); sh.lineTo(-.06, .19); sh.quadraticCurveTo(-.1, .19, -.12, 0);
    const eg = new T.ExtrudeGeometry(sh, { depth: .78, bevelThickness: .03, bevelSize: .015, bevelSegments: 5, curveSegments: 14 }); eg.translate(0, 0, -.39); eg.rotateY(Math.PI / 2); const lamp = new T.Mesh(eg, new T.MeshBasicMaterial({ color: 0xffeaa0 })); lamp.position.set(0, s.H + .01, -.4); lamp.scale.set(.66, .86, .8); lamp.castShadow = true; body.add(lamp);
    for (const q of [1, -1]) { const f = new T.Mesh(new T.PlaneGeometry(.46, .13), new T.MeshBasicMaterial({ map: t })); f.position.set(0, s.H + .088, -.4 + q * .114); f.rotation.set(-q * .21, q > 0 ? 0 : Math.PI, 0, 'YXZ'); f.rotation.x = -.21; body.add(f); }
  }
  if (c.id === 'tez') { const xoch = (x, a, b, r) => { x.fillStyle = '#d4141c'; x.fillRect(a - r, b - r / 3, r * 2, r * 2 / 3); x.fillRect(a - r / 3, b - r, r * 2 / 3, r * 2); }; decal(-1.5, .25, .66, 1.02, 768, 158, (x, w, h) => { x.fillStyle = '#d4141c'; x.fillRect(0, 118, w, 30); x.font = '900 82px Overpass,Arial'; x.textBaseline = 'middle'; x.fillText('103', 20, 58); x.fillStyle = '#123f9c'; x.font = '900 62px Overpass,Arial'; x.fillText('TEZ YORDAM', 200, 60); xoch(x, 690, 56, 46); }); }
  if (c.id === 'police' || c.id === 'tez') {
    const ty = c.id === 'tez' ? s.H - .01 : md ? 1.42 : s.H;
    if (c.id === 'police') decal(-.98, .98, .54, .78, 768, 94, (x, w, h) => { x.fillStyle = '#0a47a8'; x.fillRect(0, 76, w, 12); x.font = '900 74px Overpass,Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('YHXB', w * .36, 42); });
    const bar = new T.SphereGeometry(1, 28, 18), R = new T.Mesh(bar, new T.MeshBasicMaterial({ color: 0xff2020 })), B = new T.Mesh(bar, new T.MeshBasicMaterial({ color: 0x2050ff })); for (const [m, q] of [[R, 1], [B, -1]]) { m.scale.set(.27, .065, .12); m.position.set(q * .27, ty + .06, -.36); body.add(m); } const base = new T.Mesh(new T.BoxGeometry(1.06, .03, .2), trim); base.position.set(0, ty + .012, -.36); body.add(base); siren = [R, B];
  }
  const wheels = [];
  for (const z of [s.wf, s.wr]) for (const q of [-1, 1]) { const h = new T.Group(), w = new T.Group(), m = new T.Mesh(p.wheel, rub), k = new T.Mesh(p.cal, trim); m.castShadow = true; if (q < 0) m.rotation.y = Math.PI; w.add(m); h.position.set(q * (md ? z > 0 ? s.xf : s.xr : s.W / 2 - .125), s.r, z); k.rotation.x = z > 0 ? Math.PI * .85 : .1; k.position.x = q * .02; if (md) h.add(w); else h.add(w, k); g.add(h); wheels.push({ h, w, front: z > 0 }); }
  g.add(body);
  // aniq model faqat asosiy kadrda; soya va ho'l yo'l aksi uchun yengil nusxa
  g.traverse(o => { o.layers.set(1); o.castShadow = false; }); const lk = c.id === 'taxi' ? 'taxi' : c.id === 'nexia1' ? 'taxi1' : c.spec, L = LITE[lk] || (LITE[lk] = carParts(s, { wheels: 1 })), lite = new T.MeshPhongMaterial({ vertexColors: true, shininess: 60, specular: 0x444444 }), ghost = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); lite.color.copy(paint.color);
  for (const [q, m, y, cs] of [[L.paint, lite, 2], [L.trim, mats.trim, 2], [L.glass, mats.glass, 2], [L.glow, mats.glow, 2], [L.paint, ghost, 1, 1], [L.trim, ghost, 1, 1]]) { const x = new T.Mesh(q, m); x.layers.set(y); x.castShadow = !!cs; g.add(x); }
  return { g, body, glow, o: md && md.o, drv, wheels, siren, brake, s, paint, lite, parts: p, plates, std: [paint, trim, chrome, rub, glass, ...std2, ...ich] };
}

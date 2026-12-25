/**
 * De tekening van Bietje, met dezelfde vormen en kleuren als in de app (kook_app/src/bietje/tekening.ts),
 * maar dan voor het gewone canvas van de browser. Alleen in de browser gebruiken.
 */
import type { Staat } from "./beweging";

type C = CanvasRenderingContext2D;
/** x, y, breedte en hoogte. */
type Vlak = readonly [number, number, number, number];
type Stops = readonly (readonly [number, string])[];

const LIJF = "M100 66C141 61 165 88 163 120C161 151 135 168 113 175C107 177 106 184 111 190C101 191 95 184 90 176C66 168 39 151 37 120C35 88 59 61 100 66Z";
const BLAD = "M0 -10C-9 -13 -21 -22 -18 -34C-27 -41 -21 -55 -13 -57C-13 -68 2 -76 8 -66C20 -66 25 -52 18 -43C25 -33 13 -15 0 -10Z";
const LAARS = "M-9 -20H9V-4C17 -3 20 2 20 8H-10C-11 -1 -9 -10 -9 -20Z";
const MUTS = "M66 72V44C44 42 42 13 66 10C70 -13 130 -13 134 10C158 13 156 42 134 44V72Q100 60 66 72Z";
/** Per blad: draai, grootte en laag (achter, midden, voor). */
const BLADEREN = [[-66, 0.72, 0], [64, 0.72, 0], [-34, 0.96, 1], [33, 0.94, 1], [-1, 1.12, 2]] as const;
export const VAK = { x: -26, y: -50, b: 252, h: 268 };

const p = (d: string) => new Path2D(d);
function ovaal(rx: number, ry: number) {
  const o = new Path2D();
  o.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  return o;
}

/** Een vorm met een verloop. Vorm en verloop staan in een vak van 1 bij 1, zodat het verloop met de vorm meerekt. */
interface Verf {
  pad: Path2D;
  vlak: Vlak;
  stops: Stops;
  /** Rond verloop: midden en straal. Anders een recht verloop naar `naar`. */
  rond?: readonly [number, number, number];
  naar?: readonly [number, number];
}
function verf(pad: Path2D, vlak: Vlak, stops: Stops, soort: Pick<Verf, "rond" | "naar">): Verf {
  const [x, y, b, h] = vlak;
  const een = new Path2D();
  een.addPath(pad, new DOMMatrix([1 / b, 0, 0, 1 / h, -x / b, -y / h]));
  return { pad: een, vlak, stops, ...soort };
}

function maak() {
  const lijf = p(LIJF);
  const blad = p(BLAD);
  const wit = ovaal(17.5, 21);
  const groen = (a: string, b: string) => verf(blad, [-27, -76, 52, 66], [[0, a], [1, b]], { naar: [1, 1] });
  return {
    lijf,
    oogWit: wit,
    steel: p("M0 4C-2 -10 1 -30 1 -48"),
    nerf: p("M0 -6C-1 -20 2 -38 2 -54M0 -24l-9 -8M1 -24l9 -9M1 -38l-8 -7M2 -38l8 -8"),
    bladGlans: p("M-12 -51q3 -9 11 -11"),
    kant: p("M157 122C155 138 146 150 134 158"),
    ringen: p("M62 82Q100 70 138 82M54 92Q62 87 70 86M146 93Q138 88 131 87"),
    glans: p("M50 112C50 96 57 86 67 81M49 126v1"),
    lid: p("M-20 -66H20V-21Q0 -14 -20 -21Z"),
    lidRand: p("M-20 -21Q0 -14 20 -21"),
    onder: p("M-20 21Q0 13 20 21V60H-20Z"),
    blij: p("M-14 5Q0 -15 14 5"),
    toe: p("M-15 1Q0 15 15 1M-13 5l-5 5M13 5l5 5"),
    wenk: p("M-10 2Q0 -6 10 2"),
    zool: p("M-11 8H21"),
    schacht: p("M-10 -19H10"),
    duim: ovaal(4.5, 6.5),
    vinger: p("M6 -1H23"),
    lepelSteel: p("M0 14V-40"),
    lepel: ovaal(10, 14),
    lepelIn: ovaal(6, 9.5),
    mutsLijn: p("M84 46V26M100 44V20M116 46V26"),
    mutsRand: p("M64 60Q100 48 136 60V75Q100 62 64 75Z"),
    mutsZoom: p("M64 75Q100 62 136 75"),
    zz: p("M0 -11H10L0 0H10M17 -37H31L17 -21H31"),
    v: {
      lijf: verf(lijf, [35, 61, 130, 130], [[0, "#ff7fae"], [0.38, "#e93b7c"], [0.78, "#bd1a59"], [1, "#8f0f42"]], { rond: [0.34, 0.26, 0.88] }),
      hand: verf(ovaal(10.5, 10.5), [-10.5, -10.5, 21, 21], [[0, "#ff7fae"], [1, "#cf2566"]], { rond: [0.35, 0.3, 0.8] }),
      blad: [groen("#4c9a4b", "#22663a"), groen("#74c25c", "#2f8445"), groen("#a5e070", "#449f4c")],
      iris: verf(ovaal(13, 13), [-13, -13, 26, 26], [[0, "#b5562a"], [0.65, "#5a1c1c"], [1, "#2c0813"]], { rond: [0.5, 0.75, 0.75] }),
      wit: verf(wit, [-17.5, -21, 35, 42], [[0, "#e9d5e2"], [0.3, "#ffffff"]], { naar: [0, 1] }),
      wang: verf(ovaal(15, 11), [-15, -11, 30, 22], [[0, "rgba(255,176,201,0.95)"], [1, "rgba(255,156,192,0)"]], { rond: [0.5, 0.5, 0.5] }),
      laars: verf(p(LAARS), [-11, -20, 31, 28], [[0, "#ffe979"], [1, "#f2ab1d"]], { naar: [1, 1] }),
      muts: verf(p(MUTS), [42, -13, 116, 85], [[0, "#ffffff"], [1, "#e3d3de"]], { naar: [1, 1] }),
    },
  };
}
type Vormen = ReturnType<typeof maak>;
let vormen: Vormen | null = null;
const haalVormen = () => (vormen ??= maak());

const GRAAD = Math.PI / 180;

function vul(c: C, v: Verf) {
  const [x, y, b, h] = v.vlak;
  c.save();
  c.transform(b, 0, 0, h, x, y);
  const g = v.rond ? c.createRadialGradient(v.rond[0], v.rond[1], 0, v.rond[0], v.rond[1], v.rond[2]) : c.createLinearGradient(0, 0, v.naar![0], v.naar![1]);
  for (const [s, k] of v.stops) g.addColorStop(s, k);
  c.fillStyle = g;
  c.fill(v.pad);
  c.restore();
}
function kleur(c: C, pad: Path2D, k: string) {
  c.fillStyle = k;
  c.fill(pad);
}
function lijn(c: C, pad: Path2D, k: string, dikte: number, alpha = 1) {
  const oud = c.globalAlpha;
  c.globalAlpha = oud * alpha;
  c.strokeStyle = k;
  c.lineWidth = dikte;
  c.stroke(pad);
  c.globalAlpha = oud;
}
function bol(c: C, x: number, y: number, r: number, k: string) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = k;
  c.fill();
}
/** Tekent iets op een andere plek of gedraaid, en zet daarna alles terug. */
function opPlek(c: C, x: number, y: number, draai: number, doe: () => void) {
  c.save();
  c.translate(x, y);
  if (draai) c.rotate(draai * GRAAD);
  doe();
  c.restore();
}

function blad(c: C, V: Vormen, i: number, extra: number) {
  const [h, m, laag] = BLADEREN[i];
  opPlek(c, 100, 72, h + extra, () => {
    c.scale(m, m);
    lijn(c, V.steel, "#e0458a", 6);
    vul(c, V.v.blad[laag]);
    lijn(c, V.nerf, "#ff9dc0", 2.6);
    lijn(c, V.bladGlans, "#ffffff", 3, 0.45);
  });
}

function oog(c: C, V: Vormen, s: Staat, i: number) {
  if (s.blij.x > 0.5) return lijn(c, V.blij, "#4d0a2b", 5.5);
  if (s.lid.x > 0.72) return lijn(c, V.toe, "#4d0a2b", 5);
  c.clip(V.oogWit);
  vul(c, V.v.wit);
  opPlek(c, s.px.x * 0.62 + (i ? -1 : 1), s.py.x * 0.75 + 1, 0, () => {
    vul(c, V.v.iris);
    bol(c, 0, 0, 7.5, "#1d0510");
    bol(c, -4.5, -5.5, 4.8, "#ffffff");
    bol(c, 5, 5.5, 2.3, "rgba(255,255,255,0.85)");
  });
  opPlek(c, 0, Math.max(-6, Math.min(1.04, s.lid.x) * 38 - 4), 0, () => {
    kleur(c, V.lid, "#d42c6b");
    lijn(c, V.lidRand, "#7d0c39", 3);
  });
  opPlek(c, 0, 1 - Math.max(0, s.ms.x - 1) * 26, 0, () => kleur(c, V.onder, "#d42c6b"));
}

function mond(c: C, s: Staat) {
  const w = Math.max(3, s.mw.x);
  const lach = s.ms.x * 8;
  const o = Math.max(0, s.mo.x);
  const d = lach + o * 17;
  const m = p(`M${-w} 0Q0 ${lach} ${w} 0Q${w * 0.75} ${d} 0 ${d}Q${-w * 0.75} ${d} ${-w} 0Z`);
  kleur(c, m, "#5a0a26");
  lijn(c, m, "#5a0a26", 4);
  if (o > 0.3) kleur(c, p(`M${-w * 0.5} ${d * 0.8}Q0 ${d * 0.42} ${w * 0.5} ${d * 0.8}Q0 ${d * 1.16} ${-w * 0.5} ${d * 0.8}Z`), "#ff87a5");
  if (o > 0.55 && lach > 3) kleur(c, p(`M${-w * 0.62} ${lach * 0.33}Q0 ${lach * 0.72} ${w * 0.62} ${lach * 0.33}L${w * 0.5} ${lach * 0.33 + 3.5}Q0 ${lach * 0.72 + 5} ${-w * 0.5} ${lach * 0.33 + 3.5}Z`), "#ffffff");
}

/** Tekent Bietje in de houding `h`. `schaal` is het aantal pixels per eenheid; heel Bietje past in VAK. */
export function teken(c: C, s: Staat, h: string, t: number, schaal: number) {
  const V = haalVormen();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, c.canvas.width, c.canvas.height);
  c.lineCap = "round";
  c.lineJoin = "round";
  c.save();
  c.scale(schaal, schaal);
  c.translate(-VAK.x, -VAK.y);

  const sq = Math.max(-0.22, Math.min(0.2, s.sq.x));
  const sy = 1 + sq;
  const sx = 1 - sq * 0.8;
  const kok = h === "kook";
  const wijs = h === "wijs";

  // Schaduw: kleiner en lichter als Bietje springt.
  const srx = Math.max(8, 52 + s.y.x * 0.5);
  c.beginPath();
  c.ellipse(100, 207, srx, 6, 0, 0, Math.PI * 2);
  c.fillStyle = `rgba(29,5,16,${Math.max(0, 0.2 + s.y.x * 0.0022)})`;
  c.fill();

  c.save();
  c.translate(0, s.y.x);

  // Een punt op het lijf na buigen en veren.
  const hoek = s.lean.x * GRAAD;
  const punt = (x: number, y: number): [number, number] => {
    const a = (x - 100) * sx;
    const b = (y - 190) * sy;
    return [100 + a * Math.cos(hoek) - b * Math.sin(hoek), 190 + a * Math.sin(hoek) + b * Math.cos(hoek)];
  };

  const voeten = [0, 1].map((i) => {
    const [a, b] = punt(i ? 122 : 78, 163);
    const op = s.lucht ? (i ? 5 : 2) : 0;
    const vx = (i ? 124 : 76) + (s.lucht ? (i ? 5 : -5) : 0);
    lijn(c, p(`M${a} ${b}Q${(a + vx) / 2 + (i ? 2 : -2)} 178 ${vx} ${188 - op}`), "#a3124f", 10);
    return [vx, 198 - op, s.lucht ? (i ? 14 : -14) : 0];
  });
  voeten.forEach(([x, y, draai], i) =>
    opPlek(c, x, y, draai, () => {
      if (!i) c.scale(-1, 1);
      vul(c, V.v.laars);
      lijn(c, V.zool, "#b86f0c", 4.5);
      lijn(c, V.schacht, "#fff3b0", 5);
    }),
  );

  // Lijf met bladeren en gezicht.
  c.save();
  c.translate(100, 190);
  c.rotate(hoek);
  c.scale(sx, sy);
  c.translate(-100, -190);
  for (let i = 0; i < (kok ? 2 : 5); i++) blad(c, V, i, s.bl[i].x);
  vul(c, V.v.lijf);
  c.save();
  c.clip(V.lijf);
  lijn(c, V.kant, "#ff8fb6", 5, 0.38);
  lijn(c, V.ringen, "#8f0f42", 3, 0.28);
  lijn(c, V.glans, "#ffffff", 7, 0.6);
  c.restore();

  c.save();
  c.translate(s.px.x * 0.35, s.py.x * 0.3);
  for (const x of [57, 143]) opPlek(c, x, 142, 0, () => vul(c, V.v.wang));
  for (let i = 0; i < 2; i++) {
    opPlek(c, i ? 122 : 78, 115, 0, () => oog(c, V, s, i));
    opPlek(c, i ? 123 : 77, 86 + s.wy.x - (i && h === "denk" ? 6 : 0), i ? s.w1.x : s.w0.x, () => lijn(c, V.wenk, "#7d0c39", 5));
  }
  opPlek(c, 100, 142, 0, () => mond(c, s));
  c.restore();

  if (kok) {
    opPlek(c, 100, 74, s.bl[4].x * 0.5 + 4, () => {
      c.translate(-100, -74);
      vul(c, V.v.muts);
      lijn(c, V.mutsLijn, "#cdb7c6", 3);
      kleur(c, V.mutsRand, "#ffffff");
      lijn(c, V.mutsZoom, "#cdb7c6", 2.5);
    });
  }
  c.restore();

  // Armen en handen, voor het lijf.
  for (let i = 0; i < 2; i++) {
    const hx = i ? s.rx.x : s.lx.x;
    const hy = i ? s.ry.x : s.ly.x;
    const [a, b] = punt(i ? 156 : 44, 128);
    const naar = Math.max(0, 60 - Math.hypot(hx - a, hy - b));
    lijn(c, p(`M${a} ${b}Q${(a + hx) / 2 + (i ? 1 : -1) * (8 + naar * 0.45)} ${(b + hy) / 2 + 5} ${hx} ${hy}`), "#c11f5f", 10);
    opPlek(c, hx, hy, kok && i ? Math.cos(t * 4) * 8 : wijs && i ? -8 : (hx - a) * 0.3, () => {
      if (kok && i)
        opPlek(c, 0, 0, 24, () => {
          lijn(c, V.lepelSteel, "#b97b3a", 6);
          c.translate(0, -50);
          kleur(c, V.lepel, "#d9a05b");
          c.translate(-1, -1);
          kleur(c, V.lepelIn, "#b97b3a");
        });
      vul(c, V.v.hand);
      if (wijs && i) lijn(c, V.vinger, "#f0588f", 8.5);
      else opPlek(c, i ? -7 : 7, -7, i ? -35 : 35, () => kleur(c, V.duim, "#ea4683"));
    });
  }
  c.restore();

  if (h === "slaap") {
    const f = (t % 2.4) / 2.4;
    opPlek(c, 150, 74 - f * 24, 0, () => lijn(c, V.zz, "#ff9dc0", 4, f < 0.4 ? f / 0.4 : 1 - (f - 0.4) / 0.6));
  }
  c.restore();
}

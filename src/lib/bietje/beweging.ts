/** De beweging van Bietje, overgenomen uit de app (kook_app/src/bietje/beweging.ts). Alles loopt via veren, dus niets beweegt als een robot. */
export type Houding = "rust" | "zwaai" | "wijs" | "juich" | "denk" | "kook" | "slaap";

interface Doel {
  /** Linker- en rechterhand. */
  l: [number, number];
  r: [number, number];
  /** Wenkbrauwen: hoogte, draai links, draai rechts. */
  w: [number, number, number];
  /** Mond: breed, lach, open. */
  m: [number, number, number];
  /** Waar hij naar kijkt. */
  k: [number, number];
  blij?: number;
  lid?: number;
}

export const HOUDINGEN: Record<Houding, Doel> = {
  rust: { l: [22, 160], r: [178, 160], w: [0, 0, 0], m: [15, 1, 0.35], k: [0, 0] },
  zwaai: { l: [24, 158], r: [184, 66], w: [-4, -6, 6], m: [18, 1.1, 1], k: [0, 0] },
  wijs: { l: [30, 150], r: [174, 108], w: [-2, 4, 8], m: [16, 1.1, 0.7], k: [7, 0] },
  juich: { l: [18, 58], r: [182, 58], w: [-6, -6, 6], m: [20, 1.2, 1.25], k: [0, -2], blij: 1 },
  denk: { l: [44, 166], r: [124, 170], w: [-4, 2, 8], m: [8, 0.55, 0.12], k: [7, -9] },
  kook: { l: [28, 146], r: [180, 136], w: [-2, -4, 4], m: [17, 1.1, 0.6], k: [3, -1] },
  slaap: { l: [74, 170], r: [126, 170], w: [5, -6, 6], m: [6, -0.2, 0.25], k: [0, 0], lid: 1 },
};

interface Veer {
  x: number;
  v: number;
}
const veer = (x: number): Veer => ({ x, v: 0 });

export function nieuweStaat() {
  return {
    h: "" as string,
    sinds: 0,
    y: veer(0),
    sq: veer(0),
    lean: veer(0),
    lx: veer(22),
    ly: veer(160),
    rx: veer(178),
    ry: veer(160),
    px: veer(0),
    py: veer(0),
    lid: veer(0),
    blij: veer(0),
    wy: veer(0),
    w0: veer(0),
    w1: veer(0),
    mw: veer(15),
    ms: veer(1),
    mo: veer(0.3),
    bl: [veer(0), veer(0), veer(0), veer(0), veer(0)],
    knip: 1.2,
    dicht: 0,
    dubbel: false,
    act: 2,
    kijkX: 0,
    kijkY: 0,
    kijkT: 0,
    vy: 0,
    lucht: false,
    straks: [] as number[],
  };
}
export type Staat = ReturnType<typeof nieuweStaat>;

function stap(s: Veer, doel: number, k: number, c: number, dt: number) {
  s.v += ((doel - s.x) * k - s.v * c) * dt;
  s.x += s.v * dt;
}
function rnd(a: number, b: number) {
  return a + Math.random() * (b - a);
}
export function spring(s: Staat, kracht: number) {
  if (s.lucht) return;
  s.vy = kracht;
  s.lucht = true;
  s.sq.v += 2.4;
}
/** Kietelen: inzakken en dan een sprongetje. */
export function kietel(s: Staat, t: number) {
  s.sq.v -= 5;
  s.knip = 0;
  s.straks = [t - s.sinds + 0.16];
}

/** Eén stapje verder. `naar` is de plek waar iemand net tikte (richting en afstand), of null. `stil` = geen beweging. */
export function reken(s: Staat, H: Record<string, Doel>, h: string, praat: boolean, dt: number, t: number, naar: { x: number; y: number } | null, stil = false) {
  const d = H[h] ?? H.rust;
  if (h !== s.h) {
    // Nieuwe stemming: eerst inzakken, dan veren.
    s.h = h;
    s.sinds = t;
    s.sq.v -= stil ? 0 : 3;
    s.knip = Math.min(s.knip, 0.12);
    s.straks = h === "juich" && !stil ? [0.1, 0.75, 1.4] : [];
  }
  const tijd = t - s.sinds;
  if (s.straks.length && tijd > s.straks[0]) {
    s.straks.shift();
    spring(s, 210);
  }
  if (s.lucht) {
    s.y.x -= s.vy * dt;
    s.vy -= 900 * dt;
    if (s.y.x >= 0) {
      s.y.x = 0;
      s.lucht = false;
      s.sq.v -= 3.6;
    }
  }
  // Uit zichzelf iets doen: opzij kijken, wiebelen of een hupje.
  s.act -= dt;
  if (s.act < 0 && !stil) {
    s.act = rnd(2.2, 5);
    const n = Math.random();
    if (h === "slaap") s.sq.v += 0.5;
    else if (n < 0.5) {
      s.kijkX = rnd(-9, 9);
      s.kijkY = rnd(-6, 5);
      s.kijkT = rnd(0.6, 1.5);
    } else if (n < 0.72) s.lean.v += Math.random() > 0.5 ? 60 : -60;
    else if (n < 0.9) spring(s, rnd(90, 140));
    else {
      s.knip = 0;
      s.dubbel = true;
    }
  }
  if (!stil) {
    s.knip -= dt;
    if (s.knip < 0) {
      s.dicht = 0.13;
      s.knip = s.dubbel || Math.random() < 0.18 ? 0.24 : rnd(1.6, 4.6);
      s.dubbel = false;
    }
  }
  s.dicht = Math.max(0, s.dicht - dt);

  const slaapt = h === "slaap";
  const adem = stil ? 0 : Math.sin(t * (slaapt ? 1.5 : 2.7));
  const klets = praat ? 0.5 + 0.5 * Math.sin(t * 23) * Math.sin(t * 9.3 + 1) : 0;
  const zwaai = h === "zwaai" && !stil ? Math.sin(t * 9) * (tijd % 6 < 2.6 ? 1 : 0.12) : 0;
  const juich = h === "juich" && !stil ? Math.sin(t * 13) * (tijd < 2.4 ? 1 : 0.3) : 0;
  stap(s.sq, adem * (slaapt ? 0.035 : 0.018) + (praat ? Math.sin(t * 11) * 0.02 : 0) + (s.lucht ? s.vy / 3200 : 0), 260, 13, dt);
  stap(s.lean, (h === "denk" ? -5 : h === "wijs" ? 3 : slaapt ? 5 : 0) + (stil ? 0 : Math.sin(t * 1.3) * 1.6) + (praat ? Math.sin(t * 5) * 2.4 : 0) + zwaai * 2, 90, 9, dt);

  // Handen.
  const gebaar = praat && h !== "juich" && h !== "denk" ? 1 : 0;
  const roer = h === "kook" && !stil ? 1 : 0;
  stap(s.lx, d.l[0] - gebaar * 8 - juich * 5, 150, 13, dt);
  stap(s.ly, d.l[1] + adem * 2 - gebaar * (22 + Math.sin(t * 7) * 16) + juich * 7 - (s.lucht ? 14 : 0), 150, 13, dt);
  stap(s.rx, d.r[0] + zwaai * 17 + juich * 5 + roer * Math.cos(t * 4) * 9, 170, 13, dt);
  stap(s.ry, d.r[1] - adem * 2 - juich * 7 + roer * Math.sin(t * 4) * 7 + (h === "wijs" && !stil ? Math.sin(t * 6) * 3 : 0) - (s.lucht && h !== "wijs" ? 10 : 0), 170, 13, dt);

  // Ogen: volgen je vinger, kijken rond, of kijken naar de tekstballon.
  let kx = d.k[0];
  let ky = d.k[1];
  if (s.kijkT > 0) {
    kx = s.kijkX;
    ky = s.kijkY;
    s.kijkT -= dt;
  }
  if (naar) {
    const l = Math.hypot(naar.x, naar.y) || 1;
    const f = Math.min(1, l / 60);
    kx = (naar.x / l) * 8 * f;
    ky = (naar.y / l) * 9 * f;
  }
  stap(s.px, kx, 320, 26, dt);
  stap(s.py, ky, 320, 26, dt);
  stap(s.lid, s.dicht > 0 ? 1 : (d.lid ?? 0), 1500, 70, dt);
  stap(s.blij, d.blij ?? 0, 500, 40, dt);
  stap(s.wy, d.w[0] - klets * 4 - (s.lucht ? 4 : 0) + (s.dicht > 0 ? 2 : 0), 260, 18, dt);
  stap(s.w0, d.w[1], 200, 16, dt);
  stap(s.w1, d.w[2], 200, 16, dt);
  stap(s.mw, d.m[0] - klets * 4, 400, 28, dt);
  stap(s.ms, d.m[1], 200, 18, dt);
  stap(s.mo, praat ? 0.15 + klets * 1.1 : d.m[2] + (s.lucht ? 0.4 : 0), 600, 34, dt);
  // Bladeren slepen na, net als haar.
  for (let i = 0; i < 5; i++) {
    const veeg = (i % 2 ? 1 : -1) * (i < 4 ? 1 : 0) * (s.y.x < 0 ? s.vy * 0.05 : -s.sq.v * 5);
    stap(s.bl[i], -s.lean.x * 1.5 - s.lean.v * 0.05 + (stil ? 0 : Math.sin(t * 1.7 + i * 1.3) * 4) + veeg, 70 + i * 14, 5, dt);
  }
}

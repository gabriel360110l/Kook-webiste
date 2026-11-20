"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { restoreTimers, tabTitle, type Timer } from "@/lib/timers";
import { useT } from "./I18nProvider";
import { TimerContext, type NotifyState, type TimerApi } from "./useTimers";
import { TimerTray } from "./TimerTray";

const STORE = "kookboek-timers";
/** Hoe lang de wekker blijft piepen als je hem niet uitzet. */
const RING_ROUNDS = 10;
const ROUND_GAP = 1.6;

/**
 * Wekkergeluid met de Web Audio API. Het geluid wordt vooruit ingepland op de
 * audioklok, zodat het ook op tijd klinkt als het tabblad op de achtergrond staat
 * (browsers vertragen gewone timers dan). Na een herlaad mag een browser pas geluid
 * maken na een tik; daarom wordt de audio bij de eerste tik opnieuw gestart.
 */
class Alarm {
  private ctx: AudioContext | null = null;
  private nodes = new Map<number, OscillatorNode[]>();

  private context(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      try {
        this.ctx = new Ctx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  get running() {
    return this.ctx?.state === "running";
  }

  /** Activeer audio (bij een tik); geeft true als geluid nu kan. */
  unlock(): boolean {
    this.context();
    return this.running;
  }

  /** Plan de wekker over `delay` seconden. onFire wordt aangeroepen als de eerste piep klinkt. */
  schedule(id: number, delay: number, onFire?: () => void, rounds = RING_ROUNDS) {
    this.cancel(id);
    const ctx = this.context();
    if (!ctx) return false;
    const t0 = ctx.currentTime + Math.max(0, delay);
    const list: OscillatorNode[] = [];
    for (let r = 0; r < rounds; r++) {
      [0, 0.18, 0.36].forEach((off, k) => {
        const at = t0 + r * ROUND_GAP + off;
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "triangle";
        o.frequency.value = k === 2 ? 1320 : 990;
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(0.35, at + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, at + 0.14);
        o.connect(g).connect(ctx.destination);
        o.start(at);
        o.stop(at + 0.16);
        list.push(o);
      });
    }
    if (onFire) list[0].onended = onFire;
    this.nodes.set(id, list);
    return true;
  }

  cancel(id: number) {
    const list = this.nodes.get(id);
    if (!list) return;
    list[0].onended = null;
    for (const o of list) {
      try {
        o.stop();
        o.disconnect();
      } catch {
        /* al gestopt */
      }
    }
    this.nodes.delete(id);
  }

  has(id: number) {
    return this.nodes.has(id);
  }
}

function notifySupport(): NotifyState {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  return Notification.permission as NotifyState;
}

export function TimerProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const tr = useT();
  const [timers, setTimers] = useState<Timer[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const [loaded, setLoaded] = useState(false);
  const [placement, setPlacement] = useState<string | null>(null);
  const [hidden, setHidden] = useState(false);
  const [notify, setNotify] = useState<NotifyState>("unsupported");
  const alarm = useRef<Alarm | null>(null);
  const nextId = useRef(1);
  const timersRef = useRef(timers);
  timersRef.current = timers;
  const getAlarm = () => (alarm.current ??= new Alarm());

  // Timers terughalen na herladen of een nieuwe pagina.
  useEffect(() => {
    let restored: Timer[] = [];
    try {
      restored = restoreTimers(localStorage.getItem(STORE), Date.now());
    } catch {
      /* geen opslag */
    }
    nextId.current = Math.max(0, ...restored.map((t) => t.id)) + 1;
    setTimers(restored);
    setNotify(notifySupport());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      if (timers.length) localStorage.setItem(STORE, JSON.stringify(timers));
      else localStorage.removeItem(STORE);
    } catch {
      /* geen opslag */
    }
  }, [timers, loaded]);

  const showNotification = useCallback(
    (t: Timer) => {
      if (notifySupport() !== "granted" || document.visibilityState === "visible") return;
      try {
        const n = new Notification(tr("Timer klaar"), { body: t.recipe ? `${t.label} (${t.recipe.title})` : t.label, tag: `timer-${t.id}`, requireInteraction: true });
        n.onclick = () => {
          window.focus();
          if (t.recipe) router.push(t.recipe.href);
          n.close();
        };
      } catch {
        /* telefoons zonder meldingen voor websites */
      }
    },
    [router, tr],
  );

  /** Kijk welke timers af zijn gelopen. */
  const tick = useCallback(() => {
    const n = Date.now();
    setNow(n);
    const finished = timersRef.current.filter((t) => !t.done && t.pausedLeft === null && t.endsAt <= n);
    if (!finished.length) return;
    const ids = new Set(finished.map((t) => t.id));
    setTimers((ts) => ts.map((t) => (ids.has(t.id) ? { ...t, done: true } : t)));
    for (const t of finished) {
      // Was er geen geluid ingepland (bijv. na herladen), speel het dan nu.
      if (!getAlarm().has(t.id)) getAlarm().schedule(t.id, 0);
      showNotification(t);
    }
    navigator.vibrate?.([300, 120, 300, 120, 300]);
  }, [showNotification]);

  useEffect(() => {
    if (!timers.some((t) => !t.done)) return;
    const i = setInterval(tick, 250);
    return () => clearInterval(i);
  }, [timers, tick]);

  // Terug in het tabblad: direct bijwerken.
  useEffect(() => {
    const onVis = () => document.visibilityState === "visible" && tick();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [tick]);

  // Na herladen: bij de eerste tik het geluid voor lopende timers alsnog inplannen.
  useEffect(() => {
    const unlock = () => {
      const a = getAlarm();
      if (!a.unlock()) return;
      const n = Date.now();
      for (const t of timersRef.current) {
        if (!t.done && t.pausedLeft === null && !a.has(t.id)) a.schedule(t.id, (t.endsAt - n) / 1000, tick);
      }
    };
    document.addEventListener("pointerdown", unlock);
    document.addEventListener("keydown", unlock);
    return () => {
      document.removeEventListener("pointerdown", unlock);
      document.removeEventListener("keydown", unlock);
    };
  }, [tick]);

  // Resterende tijd in de titel van het tabblad, zodat je hem ziet als je in een ander tabblad zit.
  const baseTitle = useRef<string | null>(null);
  useEffect(() => {
    const t = tabTitle(timers, now);
    if (t === null) {
      if (baseTitle.current !== null) document.title = baseTitle.current;
      baseTitle.current = null;
      return;
    }
    const current = document.title;
    if (baseTitle.current === null || !current.startsWith("⏲") && !current.startsWith("🔔")) baseTitle.current = current;
    const done = timers.some((x) => x.done);
    // Bij klaar knippert de titel.
    document.title = done && Math.floor(now / 1000) % 2 ? baseTitle.current : `${done ? "🔔" : "⏲"} ${t}`;
  }, [timers, now]);

  // Knipperen blijft doorgaan zolang er een timer klaar staat.
  useEffect(() => {
    if (!timers.some((t) => t.done)) return;
    const i = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(i);
  }, [timers]);

  const start = useCallback<TimerApi["start"]>(
    (label, seconds, recipe) => {
      const id = nextId.current++;
      const n = Date.now();
      setNow(n);
      setTimers((ts) => [...ts, { id, label, total: seconds, endsAt: n + seconds * 1000, done: false, pausedLeft: null, recipe }]);
      getAlarm().schedule(id, seconds, tick);
    },
    [tick],
  );

  const remove = useCallback((id: number) => {
    getAlarm().cancel(id);
    setTimers((ts) => ts.filter((t) => t.id !== id));
  }, []);

  const togglePause = useCallback(
    (id: number) => {
      const n = Date.now();
      setNow(n);
      const t = timersRef.current.find((x) => x.id === id);
      if (!t || t.done) return;
      if (t.pausedLeft === null) getAlarm().cancel(id);
      else getAlarm().schedule(id, t.pausedLeft / 1000, tick);
      setTimers((ts) =>
        ts.map((x) => {
          if (x.id !== id || x.done) return x;
          return x.pausedLeft === null ? { ...x, pausedLeft: Math.max(0, x.endsAt - n) } : { ...x, endsAt: n + x.pausedLeft, pausedLeft: null };
        }),
      );
    },
    [tick],
  );

  const askNotify = useCallback(() => {
    if (notifySupport() === "unsupported") return;
    Notification.requestPermission()
      .then((p) => setNotify(p as NotifyState))
      .catch(() => {});
  }, []);

  const testSound = useCallback(() => {
    getAlarm().schedule(-1, 0, undefined, 1);
  }, []);

  const api = useMemo<TimerApi>(
    () => ({ timers, now, start, remove, togglePause, notify, askNotify, testSound, setPlacement, setHidden }),
    [timers, now, start, remove, togglePause, notify, askNotify, testSound],
  );

  return (
    <TimerContext.Provider value={api}>
      {children}
      {!hidden && <TimerTray position={placement ?? undefined} />}
    </TimerContext.Provider>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

/* ------------------------------------------------------------------ */
/* Model — illustrative provider data                                   */
/* ------------------------------------------------------------------ */

type RopeId = "main" | "primary" | "fallback";

const PROVIDERS: Record<"primary" | "fallback", { name: string; region: string }> = {
  primary: { name: "nimbus-us", region: "us-east" },
  fallback: { name: "vectorlab-eu", region: "eu-west" },
};

type LayoutMode = "h" | "v";

const LAYOUTS: Record<LayoutMode, Record<string, [number, number]>> = {
  h: {
    client: [0.06, 0.5],
    router: [0.3, 0.5],
    primary: [0.66, 0.24],
    fallback: [0.66, 0.76],
  },
  v: {
    client: [0.5, 0.07],
    router: [0.5, 0.34],
    primary: [0.8, 0.66],
    fallback: [0.2, 0.66],
  },
};

const ROPE_PAIRS: { id: RopeId; a: string; b: string }[] = [
  { id: "main", a: "client", b: "router" },
  { id: "primary", a: "router", b: "primary" },
  { id: "fallback", a: "router", b: "fallback" },
];

const SEGMENTS = 13;

const ACID = "#E8FF47";
const IDLE = "rgba(154,158,147,0.5)";
const DEAD = "rgba(154,158,147,0.22)";
const FALLBACK = "#FF6B3D";

const SLACK = 1.14; // idle-but-connected sag
const TAUT = 1.0; // carrying traffic
const BOOT_SLACK = 1.55; // initial droop before the snap

/* ------------------------------------------------------------------ */
/* Physics types                                                        */
/* ------------------------------------------------------------------ */

type SimPoint = { x: number; y: number; px: number; py: number; pinned: boolean };

type SimRope = {
  id: RopeId;
  pts: SimPoint[];
  cutSeg: number | null;
  mult: number;
  multV: number;
  multT: number;
  base: number;
};

type Packet = {
  ropeId: RopeId;
  leg: 0 | 1; // 0 = main, 1 = provider rope
  t: number;
  dir: 1 | -1; // 1 = outbound, -1 = inbound
};

type LogLine = { id: number; text: string };

/* ------------------------------------------------------------------ */
/* Count-up (digit roll — latency & cost only)                          */
/* ------------------------------------------------------------------ */

function useCountUp(target: number, duration = 260, reduced = false) {
  const [val, setVal] = useState(0);
  const fromRef = useRef(0);
  const rafRef = useRef(0);

  useEffect(() => {
    if (reduced) {
      fromRef.current = target;
      setVal(target);
      return;
    }
    const from = fromRef.current;
    if (from === target) return;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      const e = 1 - Math.pow(1 - p, 3);
      const next = from + (target - from) * e;
      fromRef.current = next;
      setVal(next);
      if (p < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, duration, reduced]);

  return val;
}

/* ------------------------------------------------------------------ */
/* Geometry helpers                                                     */
/* ------------------------------------------------------------------ */

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function distToSeg(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
) {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy || 1;
  let t = ((px - ax) * dx + (py - ay) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = ax + dx * t;
  const cy = ay + dy * t;
  return Math.hypot(px - cx, py - cy);
}

function segsIntersect(
  a1x: number, a1y: number, a2x: number, a2y: number,
  b1x: number, b1y: number, b2x: number, b2y: number
) {
  const d = (a2x - a1x) * (b2y - b1y) - (a2y - a1y) * (b2x - b1x);
  if (Math.abs(d) < 1e-9) return false;
  const u = ((b1x - a1x) * (b2y - b1y) - (b1y - a1y) * (b2x - b1x)) / d;
  const v = ((b1x - a1x) * (a2y - a1y) - (b1y - a1y) * (a2x - a1x)) / d;
  return u >= 0 && u <= 1 && v >= 0 && v <= 1;
}

function swipeHitsSeg(
  x0: number, y0: number, x1: number, y1: number,
  ax: number, ay: number, bx: number, by: number
) {
  if (segsIntersect(x0, y0, x1, y1, ax, ay, bx, by)) return true;
  const TH = 9;
  return (
    distToSeg(ax, ay, x0, y0, x1, y1) < TH ||
    distToSeg(bx, by, x0, y0, x1, y1) < TH ||
    distToSeg(x0, y0, ax, ay, bx, by) < TH ||
    distToSeg(x1, y1, ax, ay, bx, by) < TH
  );
}

/* ------------------------------------------------------------------ */
/* Readout                                                              */
/* ------------------------------------------------------------------ */

function Readout({
  label,
  value,
  unit,
  accent,
  danger,
}: {
  label: string;
  value: string;
  unit: string;
  accent?: boolean;
  danger?: boolean;
}) {
  const color = danger ? "var(--fallback)" : accent ? "var(--acid)" : "var(--text)";
  return (
    <div className="bg-graphite px-3 py-2">
      <div className="flex flex-wrap items-baseline gap-x-1.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
          {label}
        </span>
        <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-muted">
          иллюстративно
        </span>
      </div>
      <div className="mt-1 flex items-baseline gap-1.5">
        <span className="tnum font-mono text-2xl" style={{ color }}>
          {value}
        </span>
        {unit && <span className="font-mono text-[10px] uppercase text-muted">{unit}</span>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* DOM node overlay                                                     */
/* ------------------------------------------------------------------ */

type NodeState = "idle" | "live" | "dead" | "lit";

function RopeNode({
  pos,
  label,
  sub,
  state,
}: {
  pos: [number, number];
  label: string;
  sub?: string;
  state: NodeState;
}) {
  const border =
    state === "dead" ? "var(--fallback)" : state === "idle" ? "var(--muted)" : "var(--acid)";
  const bg =
    state === "live" || state === "lit" ? "var(--acid)" : "transparent";
  const labelColor =
    state === "dead"
      ? "var(--fallback)"
      : state === "idle"
        ? "var(--muted)"
        : "var(--acid)";
  return (
    <div
      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${pos[0] * 100}%`, top: `${pos[1] * 100}%` }}
    >
      <div
        aria-hidden
        className="h-3 w-3 border transition-colors duration-160 ease-instrument"
        style={{ borderColor: border, background: bg }}
      />
      <div
        className="absolute left-1/2 top-4 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.08em]"
        style={{ color: labelColor }}
      >
        {label}
      </div>
      {sub && (
        <div className="absolute left-1/2 top-7 -translate-x-1/2 whitespace-nowrap font-mono text-[9px] text-muted">
          {sub}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The instrument                                                       */
/* ------------------------------------------------------------------ */

export function RopeInstrument() {
  const reduced = useReducedMotion() ?? false;

  /* ---- UI state ---- */
  const [cuts, setCuts] = useState<Record<RopeId, boolean>>({
    main: false,
    primary: false,
    fallback: false,
  });
  const [latency, setLatency] = useState(0);
  const [cost, setCost] = useState(0);
  const [log, setLog] = useState<LogLine[]>([]);
  const [lit, setLit] = useState<string | null>(null);
  const [flash, setFlash] = useState(false);
  const [hintSeen, setHintSeen] = useState(false);

  const route: "primary" | "fallback" | null = cuts.main
    ? null
    : !cuts.primary
      ? "primary"
      : !cuts.fallback
        ? "fallback"
        : null;
  const status503 = route === null;

  const latencyRoll = useCountUp(latency, 260, reduced);
  const costRoll = useCountUp(cost, 260, reduced);

  const pushLog = useCallback((obj: Record<string, unknown>) => {
    setLog((prev) => {
      const next = [...prev, { id: prev.length ? prev[prev.length - 1].id + 1 : 0, text: JSON.stringify(obj) }];
      return next.slice(-40);
    });
  }, []);

  /* ---- refs shared with the simulation loop ---- */
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const simRef = useRef<{
    ropes: SimRope[];
    nodes: Record<string, { x: number; y: number }>;
    w: number;
    h: number;
    mode: LayoutMode;
    packets: Packet[];
    pulse: { active: boolean; t0: number; fired: boolean };
    bootAt: number;
    nextSpawn: number;
    next503: number;
    reqCount: number;
    visible: boolean;
    pointer: { active: boolean; x: number; y: number } | null;
    cutsRef: Record<RopeId, boolean>;
    routeRef: "primary" | "fallback" | null;
    layoutDirty: boolean;
  }>(null as never);

  const cutsRef = useRef(cuts);
  const routeRef = useRef(route);
  cutsRef.current = cuts;
  routeRef.current = route;

  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const after = useCallback((ms: number, fn: () => void) => {
    timeoutsRef.current.push(setTimeout(fn, ms));
  }, []);

  /* ---- layout / (re)build ---- */
  const buildLayout = useCallback(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const rect = wrap.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    const mode: LayoutMode = window.matchMedia("(min-width: 768px)").matches ? "h" : "v";
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    const ctx = canvas.getContext("2d");
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const L = LAYOUTS[mode];
    const nodes: Record<string, { x: number; y: number }> = {};
    for (const k of Object.keys(L)) nodes[k] = { x: L[k][0] * w, y: L[k][1] * h };

    const sim = simRef.current;
    const prevCuts = sim?.cutsRef ?? { main: false, primary: false, fallback: false };
    // A resize after boot (mobile URL bar, rotation) must not replay the
    // slack→taut choreography: rebuild straight into the settled state.
    const booted = !!sim && sim.bootAt > 0 && performance.now() - sim.bootAt > 800;
    const ropes: SimRope[] = ROPE_PAIRS.map((pair) => {
      const a = nodes[pair.a];
      const b = nodes[pair.b];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy);
      const pts: SimPoint[] = [];
      for (let i = 0; i <= SEGMENTS; i++) {
        const t = i / SEGMENTS;
        pts.push({
          x: a.x + dx * t,
          y: a.y + dy * t,
          px: a.x + dx * t,
          py: a.y + dy * t,
          pinned: i === 0 || i === SEGMENTS,
        });
      }
      const loaded = !prevCuts[pair.id] && (pair.id === "main" || pair.id === (sim?.routeRef ?? "primary"));
      const settled = reduced || booted;
      return {
        id: pair.id,
        pts,
        cutSeg: prevCuts[pair.id] ? 0 : null,
        mult: settled ? (loaded ? TAUT : SLACK) : BOOT_SLACK,
        multV: 0,
        multT: settled ? (loaded ? TAUT : SLACK) : BOOT_SLACK,
        base: len / SEGMENTS,
      };
    });

    simRef.current = {
      ropes,
      nodes,
      w,
      h,
      mode,
      packets: booted ? sim.packets : [],
      pulse: booted ? sim.pulse : { active: false, t0: 0, fired: false },
      bootAt: booted ? sim.bootAt : 0,
      nextSpawn: booted ? sim.nextSpawn : 0,
      next503: booted ? sim.next503 : 0,
      reqCount: booted ? sim.reqCount : 0,
      visible: sim?.visible ?? true,
      pointer: null,
      cutsRef: { ...cutsRef.current },
      routeRef: routeRef.current,
      layoutDirty: true,
    };
  }, [reduced]);

  /* ---- target slack per rope (spring) ---- */
  const retarget = useCallback(() => {
    const sim = simRef.current;
    if (!sim) return;
    for (const r of sim.ropes) {
      if (r.cutSeg !== null) continue;
      const loaded = r.id === "main" || r.id === routeRef.current;
      r.multT = loaded ? TAUT : SLACK;
      if (reduced) {
        r.mult = r.multT;
        r.multV = 0;
      }
    }
    sim.routeRef = routeRef.current;
    sim.cutsRef = { ...cutsRef.current };
  }, [reduced]);

  /* ---- actions ---- */
  const applyRouteSideEffects = useCallback(
    (nextRoute: "primary" | "fallback" | null, prevRoute: typeof route) => {
      if (nextRoute === prevRoute) return;
      if (nextRoute === null) {
        setLatency(0);
        setCost(0);
        pushLog({ t: "503", reason: "no_live_route" });
      } else {
        const base = nextRoute === "primary" ? 142 : 178;
        const c = nextRoute === "primary" ? 0.00042 : 0.00029;
        setLatency(base);
        setCost(c);
        pushLog(
          nextRoute === "primary"
            ? { t: "route", to: PROVIDERS.primary.name }
            : { t: "reroute", to: PROVIDERS.fallback.name, ms: 38 }
        );
      }
    },
    [pushLog]
  );

  const cut = useCallback(
    (id: RopeId, seg?: number) => {
      if (cutsRef.current[id]) return;
      const prevRoute = routeRef.current;
      const next = { ...cutsRef.current, [id]: true };
      cutsRef.current = next;
      setCuts(next);
      setHintSeen(true);
      const sim = simRef.current;
      if (sim) {
        const rope = sim.ropes.find((r) => r.id === id);
        if (rope) rope.cutSeg = seg ?? Math.floor(SEGMENTS / 2);
        sim.cutsRef = next;
      }
      pushLog({
        t: "cut",
        rope: id,
        node: id === "main" ? "client↔router" : PROVIDERS[id as "primary" | "fallback"].name,
      });
      const nextRoute: "primary" | "fallback" | null = next.main
        ? null
        : !next.primary
          ? "primary"
          : !next.fallback
            ? "fallback"
            : null;
      routeRef.current = nextRoute;
      if (sim) sim.routeRef = nextRoute;
      applyRouteSideEffects(nextRoute, prevRoute);
      retarget();
      if (reduced) drawRef.current?.();
    },
    [applyRouteSideEffects, pushLog, reduced, retarget]
  );

  const restore = useCallback(() => {
    const next = { main: false, primary: false, fallback: false };
    cutsRef.current = next;
    setCuts(next);
    const sim = simRef.current;
    const prevRoute = routeRef.current;
    routeRef.current = "primary";
    if (sim) {
      sim.cutsRef = next;
      sim.routeRef = "primary";
      // splice: re-lay every rope on the straight line, then spring tight
      for (const r of sim.ropes) {
        r.cutSeg = null;
        const pair = ROPE_PAIRS.find((p) => p.id === r.id)!;
        const a = sim.nodes[pair.a];
        const b = sim.nodes[pair.b];
        for (let i = 0; i <= SEGMENTS; i++) {
          const t = i / SEGMENTS;
          r.pts[i].x = r.pts[i].px = lerp(a.x, b.x, t);
          r.pts[i].y = r.pts[i].py = lerp(a.y, b.y, t);
        }
        r.mult = reduced ? TAUT : 1.35;
        r.multV = 0;
      }
    }
    pushLog({ t: "restore", status: 200 });
    applyRouteSideEffects("primary", prevRoute);
    retarget();
    if (reduced) drawRef.current?.();
  }, [applyRouteSideEffects, pushLog, reduced, retarget]);

  /* ---- drawing ---- */
  const drawRef = useRef<(() => void) | null>(null);

  const draw = useCallback(() => {
    const sim = simRef.current;
    const canvas = canvasRef.current;
    if (!sim || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, sim.w, sim.h);

    const sampleRope = (r: SimRope, t: number) => {
      const pts = r.pts;
      const f = t * (pts.length - 1);
      const i = Math.min(pts.length - 2, Math.floor(f));
      const ft = f - i;
      return { x: lerp(pts[i].x, pts[i + 1].x, ft), y: lerp(pts[i].y, pts[i + 1].y, ft) };
    };

    for (const r of sim.ropes) {
      const cutRope = r.cutSeg !== null;
      const loaded = !cutRope && (r.id === "main" || r.id === sim.routeRef);
      const pts = r.pts;
      if (reduced) {
        // static routes: a cut rope disappears instantly
        if (!cutRope) {
          ctx.strokeStyle = loaded ? ACID : IDLE;
          ctx.lineWidth = loaded ? 1.75 : 1.25;
          ctx.lineCap = "square";
          const pair = ROPE_PAIRS.find((p) => p.id === r.id)!;
          const a = sim.nodes[pair.a];
          const b = sim.nodes[pair.b];
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        continue;
      }
      ctx.strokeStyle = cutRope ? DEAD : loaded ? ACID : IDLE;
      ctx.lineWidth = cutRope ? 1 : loaded ? 1.75 : 1.25;
      ctx.lineCap = "square";
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.stroke();

      // severed ends
      if (cutRope && r.cutSeg !== null) {
        ctx.fillStyle = FALLBACK;
        const e1 = pts[r.cutSeg];
        const e2 = pts[Math.min(r.cutSeg + 1, pts.length - 1)];
        ctx.fillRect(e1.x - 2, e1.y - 2, 4, 4);
        ctx.fillRect(e2.x - 2, e2.y - 2, 4, 4);
      }
    }

    // boot pulse — a fast acid segment riding the live path
    if (sim.pulse.active && !reduced) {
      const elapsed = performance.now() - sim.pulse.t0;
      const p = elapsed / 420;
      if (p >= 1) {
        sim.pulse.active = false;
      } else {
        const main = sim.ropes.find((rr) => rr.id === "main")!;
        const prov = sim.ropes.find((rr) => rr.id === (sim.routeRef ?? "primary"))!;
        const total = 2;
        const pos = p * total;
        const seg = pos < 1 ? sampleRope(main, pos) : sampleRope(prov, pos - 1);
        const back = pos < 1 ? sampleRope(main, Math.max(0, pos - 0.12)) : sampleRope(prov, pos - 1 - 0.12);
        ctx.strokeStyle = ACID;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(back.x, back.y);
        ctx.lineTo(seg.x, seg.y);
        ctx.stroke();
      }
    }

    // packets
    if (!reduced) {
      ctx.fillStyle = ACID;
      for (const pk of sim.packets) {
        const rope = sim.ropes.find((rr) => rr.id === pk.ropeId);
        if (!rope) continue;
        const legRope = pk.leg === 0 ? sim.ropes.find((rr) => rr.id === "main")! : rope;
        const pos = sampleRope(legRope, pk.t);
        ctx.fillRect(pos.x - 2.5, pos.y - 2.5, 5, 5);
      }
    }
  }, [reduced]);

  drawRef.current = draw;

  /* ---- simulation step ---- */
  const step = useCallback((dtScale: number) => {
    const sim = simRef.current;
    if (!sim) return;
    const now = performance.now();

    // boot sequence
    if (sim.bootAt === 0) sim.bootAt = now;
    const bootT = now - sim.bootAt;
    if (!reduced) {
      if (bootT > 60 && sim.ropes[0].multT === BOOT_SLACK) retarget();
      if (bootT > 260 && !sim.pulse.fired) {
        sim.pulse.fired = true;
        sim.pulse.active = true;
        sim.pulse.t0 = now;
      }
      if (sim.nextSpawn === 0) sim.nextSpawn = sim.bootAt + 950;
    } else if (sim.nextSpawn === 0) {
      sim.nextSpawn = 0; // no packets under reduced motion
    }

    // spring the slack multipliers (the snap)
    for (const r of sim.ropes) {
      if (reduced) {
        r.mult = r.multT;
        continue;
      }
      r.multV += (r.multT - r.mult) * 0.1;
      r.multV *= 0.86;
      r.mult += r.multV;
      if (r.mult < 0.99) {
        r.mult = 0.99;
        r.multV = 0;
      }
    }

    // verlet integration
    if (!reduced) {
      const g = 0.3 * dtScale;
      const damping = 0.985;
      for (const r of sim.ropes) {
        for (const p of r.pts) {
          if (p.pinned) {
            continue;
          }
          const vx = (p.x - p.px) * damping;
          const vy = (p.y - p.py) * damping;
          p.px = p.x;
          p.py = p.y;
          p.x += vx * dtScale;
          p.y += vy * dtScale + g;
        }
        // constraints
        for (let iter = 0; iter < 3; iter++) {
          for (let i = 0; i < r.pts.length - 1; i++) {
            if (r.cutSeg === i) continue;
            const a = r.pts[i];
            const b = r.pts[i + 1];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.hypot(dx, dy) || 1;
            const target = r.base * r.mult;
            const diff = (dist - target) / dist;
            if (a.pinned && b.pinned) continue;
            if (a.pinned) {
              b.x -= dx * diff;
              b.y -= dy * diff;
            } else if (b.pinned) {
              a.x += dx * diff;
              a.y += dy * diff;
            } else {
              const half = diff * 0.5;
              a.x += dx * half;
              a.y += dy * half;
              b.x -= dx * half;
              b.y -= dy * half;
            }
          }
        }
        // re-pin endpoints
        const pair = ROPE_PAIRS.find((p) => p.id === r.id)!;
        const na = sim.nodes[pair.a];
        const nb = sim.nodes[pair.b];
        r.pts[0].x = r.pts[0].px = na.x;
        r.pts[0].y = r.pts[0].py = na.y;
        r.pts[SEGMENTS].x = r.pts[SEGMENTS].px = nb.x;
        r.pts[SEGMENTS].y = r.pts[SEGMENTS].py = nb.y;
      }
    }

    // packets
    if (!reduced && sim.routeRef !== null && now >= sim.nextSpawn) {
      sim.packets.push({
        ropeId: sim.routeRef,
        leg: 0,
        t: 0,
        dir: 1,
      });
      sim.nextSpawn = now + 1300 + Math.random() * 600;
    }

    if (!reduced) {
      const speed = 0.016 * dtScale; // ~625ms per leg
      for (let i = sim.packets.length - 1; i >= 0; i--) {
        const pk = sim.packets[i];
        const rope = sim.ropes.find((rr) => rr.id === pk.ropeId);
        const mainRope = sim.ropes.find((rr) => rr.id === "main");
        if (!rope || rope.cutSeg !== null || !mainRope || mainRope.cutSeg !== null) {
          sim.packets.splice(i, 1);
          continue;
        }
        pk.t += speed * pk.dir;
        if (pk.dir === 1 && pk.t >= 1) {
          if (pk.leg === 0) {
            pk.leg = 1;
            pk.t = 0;
          } else {
            pk.dir = -1;
            pk.t = 1;
          }
        } else if (pk.dir === -1 && pk.t <= 0) {
          if (pk.leg === 1) {
            pk.leg = 0;
            pk.t = 1;
          } else {
            // response arrived at the client
            sim.packets.splice(i, 1);
            const base = sim.routeRef === "primary" ? 142 : 178;
            const jitter = Math.round((Math.random() - 0.5) * 12);
            const cbase = sim.routeRef === "primary" ? 0.00042 : 0.00029;
            setLatency(Math.max(60, base + jitter));
            setCost(Math.max(0.00001, cbase + (Math.random() - 0.5) * 0.00006));
            setFlash(true);
            after(240, () => setFlash(false));
            sim.reqCount += 1;
            if (sim.reqCount % 3 === 0) {
              pushLog({
                t: "req",
                route: sim.routeRef === "primary" ? PROVIDERS.primary.name : PROVIDERS.fallback.name,
                ms: base + jitter,
                status: 200,
              });
            }
            continue;
          }
        }
      }
    }

    // periodic 503 while the path is dead
    if (sim.routeRef === null && now >= sim.next503) {
      sim.next503 = now + 1900;
      if (!reduced) pushLog({ t: "req", status: 503, reason: "no_live_route" });
    }
  }, [after, pushLog, reduced, retarget]);

  /* ---- pointer cutting ---- */
  const onPointerDown = useCallback((e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const wrap = wrapRef.current;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    if (!simRef.current) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    simRef.current.pointer = { active: true, x, y };
    wrap.setPointerCapture?.(e.pointerId);
    setHintSeen(true);
  }, []);

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      const sim = simRef.current;
      if (!sim?.pointer?.active) return;
      const wrap = wrapRef.current;
      if (!wrap) return;
      const rect = wrap.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const { x: x0, y: y0 } = sim.pointer;

      for (const r of sim.ropes) {
        if (r.cutSeg !== null) continue;
        for (let i = 0; i < r.pts.length - 1; i++) {
          const a = r.pts[i];
          const b = r.pts[i + 1];
          if (reduced) {
            const pair = ROPE_PAIRS.find((p) => p.id === r.id)!;
            const na = sim.nodes[pair.a];
            const nb = sim.nodes[pair.b];
            if (swipeHitsSeg(x0, y0, x, y, na.x, na.y, nb.x, nb.y)) cut(r.id, 0);
            break;
          }
          if (swipeHitsSeg(x0, y0, x, y, a.x, a.y, b.x, b.y)) {
            cut(r.id, i);
            break;
          }
        }
        if (r.cutSeg !== null) break;
      }

      sim.pointer = { active: true, x, y };
    },
    [cut, reduced]
  );

  const onPointerUp = useCallback(() => {
    const sim = simRef.current;
    if (sim) sim.pointer = null;
  }, []);

  /* ---- boot + lifecycle ---- */
  useEffect(() => {
    if (reduced) {
      setLatency(142);
      setCost(0.00042);
      return;
    }
    const t1 = after(200, () => {
      setLatency(142);
      setCost(0.00042);
    });
    const t2 = after(280, () => setLit("client"));
    const t3 = after(400, () => setLit("router"));
    const t4 = after(540, () => setLit("primary"));
    const t5 = after(700, () => {
      setLit(null);
      pushLog({ t: "boot", route: "nimbus-us", overhead_ms: 3.7 });
    });
    void t1; void t2; void t3; void t4; void t5;
    return () => {
      timeoutsRef.current.forEach(clearTimeout);
      timeoutsRef.current = [];
    };
  }, [after, pushLog, reduced]);

  useEffect(() => {
    buildLayout();
    const wrap = wrapRef.current;
    if (!wrap) return;

    const ro = new ResizeObserver(() => {
      buildLayout();
      drawRef.current?.();
    });
    ro.observe(wrap);

    const mq = window.matchMedia("(min-width: 768px)");
    const onMq = () => {
      buildLayout();
      drawRef.current?.();
    };
    mq.addEventListener("change", onMq);

    const io = new IntersectionObserver(
      (entries) => {
        const sim = simRef.current;
        if (sim) sim.visible = entries[0]?.isIntersecting ?? true;
        if (reduced) drawRef.current?.();
      },
      { threshold: 0.05 }
    );
    io.observe(wrap);

    return () => {
      ro.disconnect();
      mq.removeEventListener("change", onMq);
      io.disconnect();
    };
  }, [buildLayout, reduced]);

  /* rAF loop */
  useEffect(() => {
    if (reduced) {
      drawRef.current?.();
      return;
    }
    let raf = 0;
    let last = performance.now();
    const loop = (t: number) => {
      const sim = simRef.current;
      if (sim?.visible) {
        const dt = Math.min(50, t - last);
        last = t;
        step(Math.min(2, dt / 16.667));
        drawRef.current?.();
      } else {
        last = t;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reduced, step]);

  // redraw on UI state changes when reduced (no loop)
  useEffect(() => {
    if (reduced) drawRef.current?.();
  }, [reduced, cuts, route, lit]);

  /* ---- render ---- */
  const [mode, setMode] = useState<LayoutMode>("h");
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const on = () => setMode(mq.matches ? "h" : "v");
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  const L = LAYOUTS[mode];

  const nodeState = (id: string): NodeState => {
    if (lit === id) return "lit";
    if (id === "client" || id === "router") return cuts.main ? "dead" : flash && id === "client" ? "lit" : "live";
    if (id === "primary") return cuts.primary ? "dead" : route === "primary" ? "live" : "idle";
    return cuts.fallback ? "dead" : route === "fallback" ? "live" : "idle";
  };

  const btnBase =
    "h-11 border px-3 font-mono text-xs uppercase tracking-[0.1em] transition-colors duration-160 ease-instrument";

  return (
    <div className="w-full lg:grid lg:grid-cols-[1fr_340px]">
      {/* Readouts */}
      <div className="grid grid-cols-3 gap-px border-b border-hairline bg-hairline lg:col-span-2">
        <Readout
          label="Задержка"
          value={status503 ? "—" : String(Math.round(latencyRoll))}
          unit={status503 ? "" : "мс"}
          accent={!status503}
        />
        <Readout
          label="Стоимость/запрос"
          value={status503 ? "—" : `$${costRoll.toFixed(5)}`}
          unit=""
          accent={false}
        />
        <Readout
          label="Статус"
          value={status503 ? "503" : "200"}
          unit={
            status503
              ? "нет маршрута"
              : route === "primary"
                ? "через nimbus-us"
                : "через vectorlab-eu"
          }
          accent={!status503}
          danger={status503}
        />
      </div>

      {/* Canvas + DOM labels */}
      <div
        ref={wrapRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="relative h-[340px] w-full cursor-crosshair touch-pan-y select-none md:h-[220px]"
      >
        <canvas ref={canvasRef} className="absolute inset-0 block" />

        {/* node labels — DOM, positioned from the same normalized layout */}
        <RopeNode pos={L.client} label="Клиент" state={nodeState("client")} />
        <RopeNode pos={L.router} label="Маршрутизатор" state={nodeState("router")} />
        <RopeNode
          pos={L.primary}
          label={PROVIDERS.primary.name}
          sub={PROVIDERS.primary.region}
          state={nodeState("primary")}
        />
        <RopeNode
          pos={L.fallback}
          label={PROVIDERS.fallback.name}
          sub={PROVIDERS.fallback.region}
          state={nodeState("fallback")}
        />

        {!hintSeen && (
          <div className="pointer-events-none absolute bottom-2 left-3 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
            свайп по канату — обрез · или кнопки под трассой
          </div>
        )}
      </div>

      {/* Controls — directly under the trace on mobile */}
      <div className="flex flex-wrap items-center gap-2 border-t border-hairline py-3 lg:col-span-2 lg:row-start-3 lg:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={cuts.main}
            onClick={() => cut("main")}
            className={`${btnBase} ${
              cuts.main
                ? "border-fallback bg-fallback/10 text-fallback"
                : "border-hairline text-muted hover:border-text hover:text-text"
            }`}
          >
            {cuts.main ? "Магистраль перерезана" : "Перерезать магистраль"}
          </button>
          <button
            type="button"
            aria-pressed={cuts.primary}
            onClick={() => cut("primary")}
            className={`${btnBase} ${
              cuts.primary
                ? "border-fallback bg-fallback/10 text-fallback"
                : "border-hairline text-muted hover:border-text hover:text-text"
            }`}
          >
            {cuts.primary ? "nimbus-us перерезан" : "Перерезать nimbus-us"}
          </button>
          <button
            type="button"
            aria-pressed={cuts.fallback}
            onClick={() => cut("fallback")}
            className={`${btnBase} ${
              cuts.fallback
                ? "border-fallback bg-fallback/10 text-fallback"
                : "border-hairline text-muted hover:border-text hover:text-text"
            }`}
          >
            {cuts.fallback ? "vectorlab-eu перерезан" : "Перерезать vectorlab-eu"}
          </button>
        </div>
        <button
          type="button"
          onClick={restore}
          disabled={!cuts.main && !cuts.primary && !cuts.fallback}
          className={`${btnBase} ${
            status503
              ? "border-acid bg-acid text-graphite"
              : cuts.main || cuts.primary || cuts.fallback
                ? "border-acid text-acid"
                : "border-hairline text-muted disabled:opacity-40"
          }`}
        >
          Восстановить
        </button>
      </div>

      {/* JSON log */}
      <div className="border-t border-hairline lg:col-start-2 lg:row-start-2 lg:row-end-3 lg:border-l lg:border-t-0">
        <div className="flex items-center justify-between px-1 py-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
            Журнал запросов
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
            иллюстративно
          </span>
        </div>
        <pre className="max-h-44 overflow-auto bg-graphite py-2 font-mono text-[11px] leading-relaxed text-muted lg:max-h-[189px]">
          {log.map((l) => (
            <div key={l.id} className="whitespace-pre-wrap px-1">
              <span className="text-muted">{"// "}</span>
              <span className="text-text">{l.text}</span>
            </div>
          ))}
          {log.length === 0 && <span className="px-1 text-muted">ожидание запроса…</span>}
        </pre>
      </div>
    </div>
  );
}

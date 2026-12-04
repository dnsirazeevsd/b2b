"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

/* ------------------------------------------------------------------ */
/* Model — иллюстративно provider data                                  */
/* ------------------------------------------------------------------ */

type Strategy = "cheapest" | "fastest" | "fallback";

type Provider = {
  id: string;
  name: string;
  region: string;
  latency: number; // ms, иллюстративно
  cost: number; // USD per request, иллюстративно
};

const PROVIDERS: Provider[] = [
  { id: "nimbus-us", name: "nimbus-us", region: "us-east", latency: 240, cost: 0.00018 },
  { id: "nimbus-eu", name: "nimbus-eu", region: "eu-west", latency: 310, cost: 0.00016 },
  { id: "cobalt", name: "cobalt", region: "us-west", latency: 180, cost: 0.00031 },
  { id: "atlas", name: "atlas", region: "eu-central", latency: 420, cost: 0.00009 },
];

const PRIMARY_ID = "nimbus-us";
const ROUTER_OVERHEAD = 4;
const TIMEOUT_BUDGET = 700;
const JITTER = () => Math.round(Math.random() * 28 - 14);

function attemptOrder(strategy: Strategy): Provider[] {
  const all = [...PROVIDERS];
  if (strategy === "fastest") return all.sort((a, b) => a.latency - b.latency);
  if (strategy === "cheapest") return all.sort((a, b) => a.cost - b.cost);
  // fallback: designated primary first, then by latency
  const primary = PROVIDERS.find((p) => p.id === PRIMARY_ID)!;
  const rest = all.filter((p) => p.id !== PRIMARY_ID).sort((a, b) => a.latency - b.latency);
  return [primary, ...rest];
}

type LogLine = { t: string; hop: string; event: string; [k: string]: string | number };

type SimResult = {
  order: string[];
  primaryId: string;
  chosenId: string;
  rerouted: boolean;
  killed: boolean;
  latency: number;
  cost: number;
  status: number;
  log: LogLine[];
};

function clock(offsetMs: number): string {
  const d = new Date(Date.now() - offsetMs);
  const p = (n: number, l = 2) => String(n).padStart(l, "0");
  return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}.${p(d.getMilliseconds(), 3)}`;
}

function simulate(strategy: Strategy, killPrimary: boolean): SimResult {
  const order = attemptOrder(strategy);
  const primary = order[0];
  const killedId = killPrimary ? primary.id : null;
  let chosen: Provider | null = null;
  let latency = ROUTER_OVERHEAD;
  let cost = 0;
  let rerouted = false;
  const log: LogLine[] = [];
  let t = 0;

  log.push({ t: clock(t), hop: "client", event: "request", model: "gpt-4o-mini", strategy });
  t += 6;
  log.push({ t: clock(t), hop: "router", event: "route", provider: primary.name, reason: "primary" });
  t += 10;

  for (const p of order) {
    if (p.id === killedId) {
      latency += TIMEOUT_BUDGET;
      log.push({ t: clock(t), hop: "provider", provider: p.name, event: "timeout", ms: TIMEOUT_BUDGET });
      t += 40;
      rerouted = true;
      log.push({ t: clock(t), hop: "router", event: "reroute", provider: "—", reason: "fallback" });
      t += 8;
      continue;
    }
    latency += p.latency + JITTER();
    cost = p.cost + 0.00001;
    chosen = p;
    log.push({ t: clock(t), hop: "provider", provider: p.name, event: "response", ms: p.latency, status: 200 });
    t += 6;
    break;
  }

  const status = chosen ? 200 : 503;
  if (chosen) {
    log.push({ t: clock(t), hop: "client", event: "response", status, latency_ms: latency, cost_usd: cost.toFixed(5) });
  } else {
    log.push({ t: clock(t), hop: "client", event: "error", status });
  }

  return {
    order: order.map((p) => p.id),
    primaryId: primary.id,
    chosenId: chosen?.id ?? "",
    rerouted,
    killed: killPrimary,
    latency,
    cost,
    status,
    log,
  };
}

/* ------------------------------------------------------------------ */
/* Layout coordinates (percent)                                        */
/* ------------------------------------------------------------------ */

type Pt = { x: number; y: number };

const H_POS = {
  client: { x: 6, y: 50 },
  router: { x: 30, y: 50 },
  top: { x: 66, y: 22 },
  bottom: { x: 66, y: 78 },
  out: { x: 91, y: 50 },
  returnPt: { x: 3, y: 88 },
};

const V_POS = {
  client: { x: 50, y: 5 },
  router: { x: 50, y: 24 },
  top: { x: 84, y: 44 },
  bottom: { x: 16, y: 44 },
  out: { x: 50, y: 82 },
  returnPt: { x: 50, y: 82 },
};

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function Node({
  pos,
  label,
  sub,
  state,
}: {
  pos: Pt;
  label: string;
  sub?: string;
  state: "idle" | "active" | "fail" | "done";
}) {
  const color =
    state === "fail"
      ? "var(--fallback)"
      : state === "active" || state === "done"
        ? "var(--acid)"
        : "var(--muted)";
  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
    >
      <div
        className="flex h-3 w-3 items-center justify-center rounded-sm border"
        style={{ borderColor: color, background: state === "active" || state === "done" ? color : "transparent" }}
        aria-hidden
      />
      <div
        className="absolute left-1/2 top-4 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.08em]"
        style={{ color }}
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
/* Trace instrument                                                    */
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
/* Diagram                                                             */
/* ------------------------------------------------------------------ */

function Edge({
  a,
  b,
  state,
}: {
  a: Pt;
  b: Pt;
  state: "idle" | "live" | "fail";
}) {
  const color =
    state === "fail" ? "var(--fallback)" : state === "live" ? "var(--acid)" : "var(--hairline)";
  return (
    <line
      x1={a.x}
      y1={a.y}
      x2={b.x}
      y2={b.y}
      stroke={color}
      strokeWidth={state === "idle" ? 1 : 1.5}
      opacity={state === "idle" ? 0.5 : 1}
      strokeDasharray={state === "fail" ? "3 2" : undefined}
      vectorEffect="non-scaling-stroke"
    />
  );
}

function Diagram({
  pos,
  primary,
  chosen,
  rerouted,
  phase,
  killed,
}: {
  pos: typeof H_POS;
  primary?: Provider;
  chosen?: Provider;
  rerouted: boolean;
  phase: number;
  killed: boolean;
}) {
  const pts: Pt[] = [pos.client, pos.router, pos.top];
  if (rerouted) pts.push(pos.router, pos.bottom);
  pts.push(pos.out, pos.returnPt);

  const edgeState = (i: number): "idle" | "live" | "fail" => {
    if (phase < i + 1) return "idle";
    if (i === 1 && killed && primary) return "fail";
    return "live";
  };

  const marker = pts[Math.min(phase, pts.length - 1)] ?? pos.client;
  const primaryState: "idle" | "active" | "fail" | "done" =
    phase >= 2 ? (killed && primary ? "fail" : "done") : phase >= 1 ? "active" : "idle";
  const routerState: "idle" | "active" | "done" = phase >= 1 ? "done" : "idle";
  const chosenState: "idle" | "active" | "done" = rerouted
    ? phase >= pts.length - 3
      ? "done"
      : "idle"
    : primaryState === "done"
      ? "done"
      : "idle";
  const clientState: "idle" | "active" | "done" = phase >= 1 ? "done" : "idle";
  const outState: "idle" | "active" | "done" = phase >= pts.length - 2 ? "done" : "idle";

  return (
    <div className="absolute inset-0">
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        aria-hidden
      >
        <Edge a={pos.client} b={pos.router} state={edgeState(0)} />
        <Edge a={pos.router} b={pos.top} state={edgeState(1)} />
        {rerouted && <Edge a={pos.router} b={pos.bottom} state={edgeState(2)} />}
        {!rerouted && <Edge a={pos.top} b={pos.out} state={edgeState(2)} />}
        {rerouted && <Edge a={pos.bottom} b={pos.out} state={edgeState(3)} />}
        {!rerouted && <Edge a={pos.out} b={pos.returnPt} state={edgeState(3)} />}
        {rerouted && <Edge a={pos.out} b={pos.returnPt} state={edgeState(4)} />}
      </svg>

      <Node pos={pos.client} label="Client" state={clientState} />
      <Node pos={pos.router} label="Router" state={routerState} />
      <Node
        pos={pos.top}
        label={primary?.name ?? "Provider"}
        sub={primary?.region}
        state={primaryState}
      />
      {rerouted && (
        <Node
          pos={pos.bottom}
          label={chosen?.name ?? "Provider"}
          sub={chosen?.region}
          state={chosenState}
        />
      )}
      <Node
        pos={pos.out}
        label={phase >= pts.length - 2 ? "200" : "—"}
        sub={
          phase >= pts.length - 2
            ? (rerouted && chosen ? chosen.name : primary?.name)
            : undefined
        }
        state={outState}
      />

      <div
        aria-hidden
        className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 bg-acid transition-[left,top] duration-200 ease-instrument"
        style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Static trace — non-animated reuse of the same node graph             */
/* ------------------------------------------------------------------ */

export function StaticTrace({
  strategy = "fallback",
  kill = false,
  note,
}: {
  strategy?: Strategy;
  kill?: boolean;
  note?: string;
}) {
  const res = simulate(strategy, kill);
  const primary = PROVIDERS.find((p) => p.id === res.primaryId);
  const chosen = PROVIDERS.find((p) => p.id === res.chosenId);
  return (
    <div className="w-full">
      <div className="grid grid-cols-3 gap-px border-b border-hairline bg-hairline">
        <Readout label="Задержка" value={`${res.latency}`} unit="мс" accent={false} />
        <Readout label="Стоимость/запрос" value={`$${res.cost.toFixed(5)}`} unit="" accent={false} />
        <Readout
          label="Статус"
          value={String(res.status)}
          unit={res.rerouted ? "rerouted" : "direct"}
          accent={res.status === 200}
          danger={res.status !== 200}
        />
      </div>
      <div className="relative hidden h-[240px] w-full md:block">
        <Diagram
          pos={H_POS}
          primary={primary}
          chosen={chosen}
          rerouted={res.rerouted}
          phase={999}
          killed={res.killed}
        />
      </div>
      <div className="relative h-[340px] w-full md:hidden">
        <Diagram
          pos={V_POS}
          primary={primary}
          chosen={chosen}
          rerouted={res.rerouted}
          phase={999}
          killed={res.killed}
        />
      </div>
      {note && (
        <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">{note}</p>
      )}
    </div>
  );
}

/* A direct, no-gateway call that hits a dead provider — shows the 503. */
export function DirectTrace({ note }: { note?: string }) {
  const client = { x: 12, y: 50 };
  const provider = { x: 82, y: 50 };
  return (
    <div className="w-full">
      <div className="grid grid-cols-3 gap-px border-b border-hairline bg-hairline">
        <Readout label="Задержка" value="—" unit="мс" accent={false} />
        <Readout label="Стоимость/запрос" value="$0.00018" unit="" accent={false} />
        <Readout label="Статус" value="503" unit="без фолбэка" danger />
      </div>
      <div className="relative hidden h-[240px] w-full md:block">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
          <Edge a={client} b={provider} state="fail" />
        </svg>
        <Node pos={client} label="Client" state="done" />
        <Node pos={provider} label="nimbus-us" sub="down" state="fail" />
      </div>
      <div className="relative h-[300px] w-full md:hidden">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
          <Edge a={{ x: 50, y: 14 }} b={{ x: 50, y: 64 }} state="fail" />
        </svg>
        <Node pos={{ x: 50, y: 14 }} label="Client" state="done" />
        <Node pos={{ x: 50, y: 64 }} label="nimbus-us" sub="down" state="fail" />
      </div>
      {note && (
        <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">{note}</p>
      )}
    </div>
  );
}

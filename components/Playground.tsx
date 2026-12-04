"use client";

import { useMemo, useState } from "react";

type Strategy = "cheapest" | "fastest" | "fallback";

const MODELS: Record<string, { label: string; in: number; out: number }> = {
  "auto": { label: "auto (router decides)", in: 0, out: 0 },
  "nimbus-4o": { label: "nimbus-4o", in: 2.5, out: 10 },
  "nimbus-4o-mini": { label: "nimbus-4o-mini", in: 0.15, out: 0.6 },
  "vectorlab-3": { label: "vectorlab-3", in: 1.2, out: 4.8 },
  "vectorlab-3-mini": { label: "vectorlab-3-mini", in: 0.05, out: 0.25 },
  "orca-large": { label: "orca-large", in: 3, out: 15 },
};

export function Playground() {
  const [model, setModel] = useState("auto");
  const [strategy, setStrategy] = useState<Strategy>("fallback");
  const [temperature, setTemperature] = useState(0);
  const [killed, setKilled] = useState(false);
  const [maxAttempts, setMaxAttempts] = useState(2);

  const request = useMemo(() => {
    const body: Record<string, unknown> = {
      model,
      messages: [{ role: "user", content: "Summarize this pull request." }],
      temperature,
      route: {
        strategy,
        on_timeout_ms: 800,
        max_attempts: maxAttempts,
      },
    };
    return JSON.stringify(body, null, 2);
  }, [model, strategy, temperature, maxAttempts]);

  const response = useMemo(() => {
    const chosen =
      strategy === "cheapest"
        ? "vectorlab-3-mini"
        : strategy === "fastest"
          ? "nimbus-4o-mini"
          : killed
            ? "vectorlab-3"
            : "nimbus-4o";
    const m = MODELS[chosen];
    const tokensIn = 1180;
    const tokensOut = 412;
    const cost = (m.in * tokensIn) / 1e6 + (m.out * tokensOut) / 1e6;
    const overhead = killed && strategy === "fallback" ? 38 : 3 + temperature * 0.4;
    return JSON.stringify(
      {
        id: "chatcmpl_9d1f",
        provider: chosen,
        cached: temperature === 0 ? false : "bypass",
        usage: { prompt_tokens: tokensIn, completion_tokens: tokensOut },
        route: {
          strategy,
          attempts: killed && strategy === "fallback" ? 2 : 1,
          rerouted: killed && strategy === "fallback",
        },
        _halyard: {
          overhead_ms: Number(overhead.toFixed(1)),
          cost_usd: Number(cost.toFixed(5)),
          note: "иллюстративно",
        },
      },
      null,
      2
    );
  }, [model, strategy, temperature, killed, maxAttempts]);

  const hitRate = temperature === 0 ? "readable" : "bypass";

  return (
    <div className="my-6 border border-hairline">
      <div className="flex items-center justify-between border-b border-hairline px-4 py-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
          Плейграунд · симуляция
        </span>
        <span className="border border-hairline px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
          иллюстративные данные
        </span>
      </div>

      <div className="grid md:grid-cols-2">
        {/* Controls */}
        <div className="border-b border-hairline p-4 md:border-b-0 md:border-r">
          <label className="block">
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
              модель
            </span>
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="mt-2 h-11 w-full border border-hairline bg-graphite px-3 font-mono text-sm text-text focus:border-acid"
            >
              {Object.entries(MODELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </label>

          <fieldset className="mt-4">
            <legend className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
              стратегия
            </legend>
            <div role="radiogroup" className="mt-2 flex border border-hairline">
              {(["cheapest", "fastest", "fallback"] as Strategy[]).map((s) => (
                <button
                  key={s}
                  role="radio"
                  aria-checked={strategy === s}
                  onClick={() => setStrategy(s)}
                  className={`h-11 flex-1 font-mono text-xs uppercase tracking-[0.08em] transition-colors duration-160 ease-instrument ${
                    strategy === s ? "bg-acid text-graphite" : "text-muted hover:text-text"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </fieldset>

          <label className="mt-4 block">
            <span className="flex items-baseline justify-between font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
              <span>температура</span>
              <span className="tnum text-text">{temperature.toFixed(1)}</span>
            </span>
            <input
              type="range"
              min={0}
              max={20}
              value={temperature * 10}
              onChange={(e) => setTemperature(Number(e.target.value) / 10)}
              className="mt-3 h-11 w-full accent-acid"
            />
          </label>

          <label className="mt-2 flex h-11 cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={killed}
              onChange={(e) => setKilled(e.target.checked)}
              className="h-5 w-5 accent-acid"
            />
            <span className="font-mono text-xs text-text">убить основной провайдер</span>
          </label>

          <label className="mt-2 flex h-11 cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={maxAttempts === 3}
              onChange={(e) => setMaxAttempts(e.target.checked ? 3 : 2)}
              className="h-5 w-5 accent-acid"
            />
            <span className="font-mono text-xs text-text">разрешить 3 попытки</span>
          </label>

          <p className="mt-3 border-t border-hairline pt-3 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
            кэш: {hitRate}
          </p>
        </div>

        {/* Request / response */}
        <div className="grid grid-rows-2">
          <div className="border-b border-hairline p-4">
            <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
              запрос
            </div>
            <pre className="overflow-auto font-mono text-[11px] leading-relaxed text-text">
              <code>{request}</code>
            </pre>
          </div>
          <div className="p-4">
            <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
              симулированный ответ
            </div>
            <pre className="overflow-auto font-mono text-[11px] leading-relaxed text-text">
              <code>{response}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}

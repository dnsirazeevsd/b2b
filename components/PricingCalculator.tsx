"use client";

import { useMemo, useState } from "react";

type PlanId = "dev" | "team" | "scale";

const PLANS: {
  id: PlanId;
  name: string;
  base: number;
  included: number;
  overagePerM: number;
  limit: number;
}[] = [
  { id: "dev", name: "Dev", base: 0, included: 100_000, overagePerM: 0, limit: 100_000 },
  { id: "team", name: "Team", base: 99, included: 2_000_000, overagePerM: 40, limit: Infinity },
  { id: "scale", name: "Scale", base: 499, included: 20_000_000, overagePerM: 20, limit: Infinity },
];

const MIN = 10_000;
const MAX = 100_000_000;
const LMIN = Math.log10(MIN);
const LMAX = Math.log10(MAX);

const TICKS = [10_000, 100_000, 1_000_000, 10_000_000, 100_000_000];

function fmt(n: number) {
  return n.toLocaleString("en-US");
}

function short(n: number) {
  if (n >= 1_000_000) return `${n / 1_000_000}M`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}k`;
  return String(n);
}

function money(n: number) {
  return Number.isInteger(n)
    ? n.toLocaleString("en-US")
    : n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

type Calc = {
  eligible: boolean;
  base: number;
  overage: number;
  extraM: number;
  cost: number | null;
};

function planCalc(id: PlanId, requests: number, annual: boolean): Calc {
  const p = PLANS.find((x) => x.id === id)!;
  if (requests > p.limit) {
    return { eligible: false, base: p.base, overage: 0, extraM: 0, cost: null };
  }
  const extra = Math.max(0, requests - p.included);
  const extraM = Math.ceil(extra / 1_000_000);
  const overage = extraM * p.overagePerM;
  const base = annual ? p.base * 0.8 : p.base;
  return { eligible: true, base, overage, extraM, cost: base + overage };
}

/* ------------------------------------------------------------------ */

export function PricingCalculator() {
  const [slider, setSlider] = useState(640); // ~15.8M
  const [annual, setAnnual] = useState(false);
  const [mobilePlan, setMobilePlan] = useState<PlanId>("team");

  const t = slider / 1000;
  const requests = useMemo(() => {
    const raw = Math.pow(10, LMIN + t * (LMAX - LMIN));
    return Math.round(raw / 10_000) * 10_000;
  }, [t]);

  const calcs = useMemo(() => {
    const map = {} as Record<PlanId, Calc>;
    for (const p of PLANS) map[p.id] = planCalc(p.id, requests, annual);
    return map;
  }, [requests, annual]);

  const recommended: PlanId = useMemo(() => {
    const eligible = PLANS.filter((p) => calcs[p.id].eligible);
    const sorted = [...eligible].sort((a, b) => {
      const ca = calcs[a.id].cost!;
      const cb = calcs[b.id].cost!;
      if (ca !== cb) return ca - cb;
      return b.base - a.base; // ничья → более высокий тариф
    });
    return sorted[0].id;
  }, [calcs]);

  const recPlan = PLANS.find((p) => p.id === recommended)!;
  const recCalc = calcs[recommended];

  return (
    <div className="lg:grid lg:grid-cols-[340px_1fr] lg:gap-10">
      {/* -------- Липкий калькулятор (десктоп) -------- */}
      <div className="lg:sticky lg:top-20 lg:self-start">
        <div className="border border-hairline p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              Запросов в месяц
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              лог. шкала
            </span>
          </div>

          <div className="mt-4 tnum font-mono text-3xl text-text">
            {fmt(requests)}
            <span className="ml-1 font-mono text-xs text-muted">/мес</span>
          </div>

          {/* log slider */}
          <div className="relative mt-6 h-11 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-acid">
            <div className="absolute left-0 right-0 top-5 h-px bg-hairline" />
            <div
              className="absolute left-0 top-5 h-px bg-acid"
              style={{ width: `${t * 100}%` }}
            />
            {TICKS.map((tk) => {
              const tp = (Math.log10(tk) - LMIN) / (LMAX - LMIN);
              return (
                <div
                  key={tk}
                  className="absolute top-3 h-2 w-px bg-hairline"
                  style={{ left: `${tp * 100}%` }}
                  aria-hidden
                />
              );
            })}
            <div
              className="absolute top-3 h-3 w-3 -translate-x-1/2 bg-acid"
              style={{ left: `${t * 100}%` }}
              aria-hidden
            />
            <input
              type="range"
              min={0}
              max={1000}
              value={slider}
              onChange={(e) => setSlider(Number(e.target.value))}
              aria-label="Запросов в месяц, логарифмическая шкала"
              className="absolute inset-0 h-11 w-full cursor-pointer opacity-0"
            />
          </div>
          <div className="mt-1 flex justify-between font-mono text-[9px] uppercase tracking-[0.08em] text-muted">
            {TICKS.map((tk) => (
              <span key={tk}>{short(tk)}</span>
            ))}
          </div>

          {/* переключатель оплаты */}
          <div className="mt-6 flex items-center gap-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              Оплата
            </span>
            <div role="radiogroup" aria-label="Период оплаты" className="flex border border-hairline">
              {(["monthly", "annual"] as const).map((b) => {
                const on = (b === "annual") === annual;
                return (
                  <button
                    key={b}
                    role="radio"
                    aria-checked={on}
                    onClick={() => setAnnual(b === "annual")}
                    className={`h-9 px-3 font-mono text-xs uppercase tracking-[0.1em] transition-colors duration-160 ease-instrument ${
                      on ? "bg-acid text-graphite" : "text-muted hover:text-text"
                    }`}
                  >
                    {b === "monthly" ? "помесячно" : "год"}
                  </button>
                );
              })}
            </div>
            {annual && (
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-acid">
                −20% к базе
              </span>
            )}
          </div>

          {/* рекомендация */}
          <div className="mt-6 border-t border-hairline pt-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                Рекомендуем
              </span>
              <span className="inline-flex items-center gap-1.5 border border-acid px-2 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-acid">
                <span aria-hidden className="inline-block h-1.5 w-1.5 bg-acid" />
                {recPlan.name}
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="tnum font-mono text-3xl text-acid">
                ${money(recCalc.cost!)}
              </span>
              <span className="font-mono text-xs text-muted">
                /мес{annual ? " · при оплате за год" : ""}
              </span>
            </div>

            <div className="mt-4 border border-hairline bg-graphite p-3">
              <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                Формула · {recPlan.name}
              </div>
              <code className="mt-2 block font-mono text-[11px] leading-relaxed text-text">
                {recPlan.id === "dev" ? (
                  <>0 (жёсткий лимит {fmt(recPlan.included)})</>
                ) : (
                  <>
                    {annual
                      ? `${Math.round(recPlan.base * 0.8)}`
                      : `${recPlan.base}`}
                    {" + ceil(max(0, "}
                    {fmt(requests)}
                    {" - "}
                    {fmt(recPlan.included)}
                    {") / 1e6) * "}
                    {recPlan.overagePerM}
                  </>
                )}
              </code>
            </div>
          </div>

          <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
            Цены — иллюстративны для вымышленного продукта.
          </p>
        </div>
      </div>

      {/* -------- Сравнение тарифов + матрица -------- */}
      <div>
        {/* Десктоп: три колонки */}
        <div className="hidden gap-px border border-hairline bg-hairline lg:grid lg:grid-cols-3">
          {PLANS.map((p) => {
            const c = calcs[p.id];
            const isRec = p.id === recommended;
            return (
              <div
                key={p.id}
                className={`flex flex-col bg-graphite p-4 ${
                  isRec ? "outline outline-1 outline-acid" : ""
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-[0.1em] text-text">
                    {p.name}
                  </span>
                  {isRec && (
                    <span className="border border-acid px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-acid">
                      рекомендуем
                    </span>
                  )}
                </div>
                <div className="mt-3 flex items-baseline gap-1">
                  {c.eligible ? (
                    <>
                      <span className="tnum font-mono text-2xl text-text">
                        ${money(c.cost!)}
                      </span>
                      <span className="font-mono text-[10px] text-muted">/мес</span>
                    </>
                  ) : (
                    <span className="font-mono text-sm text-fallback">лимит превышен</span>
                  )}
                </div>
                <dl className="mt-4 space-y-2 border-t border-hairline pt-3 font-mono text-[11px]">
                  <div className="flex justify-between">
                    <dt className="text-muted">включено</dt>
                    <dd className="text-text">{fmt(p.included)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted">сверх лимита</dt>
                    <dd className="text-text">
                      {p.overagePerM === 0 ? "—" : `$${p.overagePerM}/1M`}
                    </dd>
                  </div>
                  {c.eligible && c.extraM > 0 && (
                    <div className="flex justify-between">
                      <dt className="text-muted">ваш сверх</dt>
                      <dd className="text-text">${c.overage.toLocaleString("en-US")}</dd>
                    </div>
                  )}
                </dl>
              </div>
            );
          })}
        </div>

        {/* Мобильный: переключатель тарифа + один тариф */}
        <div className="lg:hidden">
          <div role="radiogroup" aria-label="Тариф" className="flex border border-hairline">
            {PLANS.map((p) => {
              const on = p.id === mobilePlan;
              return (
                <button
                  key={p.id}
                  role="radio"
                  aria-checked={on}
                  onClick={() => setMobilePlan(p.id)}
                  className={`h-11 flex-1 font-mono text-xs uppercase tracking-[0.1em] transition-colors duration-160 ease-instrument ${
                    on ? "bg-acid text-graphite" : "text-muted"
                  }`}
                >
                  {p.name}
                </button>
              );
            })}
          </div>
          {(() => {
            const p = PLANS.find((x) => x.id === mobilePlan)!;
            const c = calcs[p.id];
            const isRec = p.id === recommended;
            return (
              <div className={`mt-px border border-hairline p-4 ${isRec ? "outline outline-1 outline-acid" : ""}`}>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-[0.1em] text-text">
                    {p.name}
                  </span>
                  {isRec && (
                    <span className="border border-acid px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-acid">
                      рекомендуем
                    </span>
                  )}
                </div>
                <div className="mt-3 flex items-baseline gap-1">
                  {c.eligible ? (
                    <>
                      <span className="tnum font-mono text-2xl text-text">
                        ${money(c.cost!)}
                      </span>
                      <span className="font-mono text-[10px] text-muted">/мес</span>
                    </>
                  ) : (
                    <span className="font-mono text-sm text-fallback">лимит превышен</span>
                  )}
                </div>
                <dl className="mt-4 space-y-2 border-t border-hairline pt-3 font-mono text-[11px]">
                  <div className="flex justify-between">
                    <dt className="text-muted">включено</dt>
                    <dd className="text-text">{fmt(p.included)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted">сверх лимита</dt>
                    <dd className="text-text">
                      {p.overagePerM === 0 ? "—" : `$${p.overagePerM}/1M`}
                    </dd>
                  </div>
                </dl>
              </div>
            );
          })()}
        </div>

        {/* Матрица возможностей */}
        <div className="mt-10">
          <div className="border-t border-hairline pt-4">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              Матрица возможностей
            </span>
          </div>
          <FeatureMatrix mobilePlan={mobilePlan} recommended={recommended} />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

const FEATURES: { f: string; dev: string; team: string; scale: string }[] = [
  { f: "Запросов в месяц", dev: "100k (жёсткий лимит)", team: "2M включено", scale: "20M включено" },
  { f: "Сверх лимита", dev: "—", team: "$40 / доп. 1M", scale: "$20 / доп. 1M" },
  { f: "Стратегии маршрутизации", dev: "cheapest · fastest · fallback", team: "все", scale: "все + свой" },
  { f: "Фолбэки и ретраи", dev: "✓", team: "✓", scale: "✓" },
  { f: "Кэш", dev: "✓", team: "✓", scale: "✓" },
  { f: "Бюджетные лимиты", dev: "—", team: "по ключам", scale: "по ключам и орг." },
  { f: "Трассировка запросов", dev: "24ч", team: "30д", scale: "1г" },
  { f: "Регионы провайдеров", dev: "общий", team: "закрепление", scale: "закрепление + private" },
  { f: "SSO / SAML", dev: "—", team: "—", scale: "✓" },
  { f: "Аудит-логи", dev: "—", team: "30д", scale: "1г" },
  { f: "SLA", dev: "—", team: "99,9%", scale: "99,95%" },
  { f: "Поддержка", dev: "сообщество", team: "почта", scale: "выделенная" },
];

function cell(v: string) {
  if (v === "✓")
    return (
      <span
        aria-label="включено"
        className="inline-block h-2 w-2 bg-acid align-middle"
      />
    );
  if (v === "—")
    return (
      <span aria-label="не включено" className="text-muted">
        —
      </span>
    );
  return <span className="text-text">{v}</span>;
}

function FeatureMatrix({
  mobilePlan,
  recommended,
}: {
  mobilePlan: PlanId;
  recommended: PlanId;
}) {
  return (
    <div className="mt-4 w-full">
      {/* Десктопная таблица */}
      <table className="hidden w-full border-collapse md:table">
        <thead>
          <tr className="border-b border-hairline">
            <th className="w-1/4 py-3 pr-4 text-left font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              Возможность
            </th>
            {PLANS.map((p) => (
              <th
                key={p.id}
                className={`w-1/4 border-l border-hairline px-4 py-3 text-left font-mono text-[10px] uppercase tracking-[0.12em] ${
                  p.id === recommended ? "text-acid" : "text-muted"
                }`}
              >
                {p.id === recommended && (
                  <span aria-hidden className="mr-1.5 inline-block h-1.5 w-1.5 bg-acid align-middle" />
                )}
                {p.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {FEATURES.map((r) => (
            <tr key={r.f} className="border-b border-hairline align-top">
              <td className="py-3 pr-4 font-mono text-xs text-text">{r.f}</td>
              <td className="border-l border-hairline px-4 py-3 font-mono text-xs">
                {cell(r.dev)}
              </td>
              <td className="border-l border-hairline px-4 py-3 font-mono text-xs">
                {cell(r.team)}
              </td>
              <td className="border-l border-hairline px-4 py-3 font-mono text-xs">
                {cell(r.scale)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Мобильный: одна колонка через переключатель */}
      <div className="md:hidden">
        {FEATURES.map((r) => {
          const val = r[mobilePlan];
          return (
            <div key={r.f} className="flex items-center justify-between gap-3 border-b border-hairline py-3">
              <span className="font-mono text-xs text-muted">{r.f}</span>
              <span className="font-mono text-xs">{cell(val)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

import { Container } from "@/components/Container";
import { RopeInstrument } from "@/components/RopeInstrument";
import { StaticTrace, DirectTrace } from "@/components/TraceInstrument";
import { CodeTabs } from "@/components/CodeBlock";
import { SectionHeading, MetricReadout, Tag } from "@/components/primitives";
import { ComparisonTable, type CompRow } from "@/components/ComparisonTable";

const HERO_METRICS = [
  { label: "Провайдеров в роутинге", value: "9", unit: "" },
  { label: "Накладные p99", value: "4,2", unit: "мс" },
  { label: "Переключение p99", value: "38", unit: "мс" },
  { label: "Изменений в коде", value: "0", unit: "" },
];

const BENCH = [
  { k: "Накладные p50", v: "1,1", u: "мс" },
  { k: "Накладные p95", v: "2,8", u: "мс" },
  { k: "Накладные p99", v: "4,2", u: "мс" },
  { k: "Решение маршрутизатора (макс)", v: "0,9", u: "мс" },
  { k: "Переключение p50", v: "22", u: "мс" },
  { k: "Переключение p99", v: "38", u: "мс" },
  { k: "Кэш-попадание, добавка", v: "0,4", u: "мс" },
];

const COMPARISON: CompRow[] = [
  {
    criterion: "Подключение",
    halyard: "Один API-ключ",
    direct: "SDK провайдера",
    selfhosted: "Деплой и эксплуатация",
    halyardTone: "good",
    directTone: "good",
    selfhostedTone: "bad",
  },
  {
    criterion: "Фолбэк при смерти провайдера",
    halyard: "Автоматически, <40 мс",
    direct: "Нет — 5xx пользователям",
    selfhosted: "Только если напишете сами",
    halyardTone: "good",
    directTone: "bad",
    selfhostedTone: "mid",
  },
  {
    criterion: "Накладные p99",
    halyard: "+4,2 мс",
    direct: "0 мс",
    selfhosted: "+1–3 мс",
    halyardTone: "mid",
    directTone: "good",
    selfhostedTone: "good",
  },
  {
    criterion: "Мультипровайдерная маршрутизация",
    halyard: "Встроена",
    direct: "Ручной fan-out",
    selfhosted: "Пишете сами",
    halyardTone: "good",
    directTone: "bad",
    selfhostedTone: "mid",
  },
  {
    criterion: "Бюджеты и лимиты",
    halyard: "По ключам и маршрутам",
    direct: "Только по аккаунту",
    selfhosted: "Пишете сами",
    halyardTone: "good",
    directTone: "mid",
    selfhostedTone: "mid",
  },
  {
    criterion: "Трассировка запросов",
    halyard: "W3C trace context",
    direct: "У каждого провайдера",
    selfhosted: "Пишете сами",
    halyardTone: "good",
    directTone: "mid",
    selfhostedTone: "mid",
  },
  {
    criterion: "Резидентность данных",
    halyard: "Регион (общий)",
    direct: "Выбор провайдера",
    selfhosted: "Полный контроль",
    halyardTone: "mid",
    directTone: "good",
    selfhostedTone: "good",
  },
  {
    criterion: "Операционная нагрузка",
    halyard: "Ноль",
    direct: "Ноль",
    selfhosted: "На вас",
    halyardTone: "good",
    directTone: "good",
    selfhostedTone: "bad",
  },
];

const INTEGRATION = [
  {
    label: "cURL",
    lang: "bash",
    code: `curl https://gateway.halyard.dev/v1/chat/completions \\
  -H "Authorization: Bearer $HALYARD_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "auto",
    "messages": [{"role":"user","content":"Summarize this PR"}],
    "route": {"strategy":"fallback","on_timeout_ms":800}
  }'`,
  },
  {
    label: "TypeScript",
    lang: "ts",
    code: `import { Halyard } from "@halyard/sdk";

const halyard = new Halyard({ apiKey: process.env.HALYARD_KEY });

const res = await halyard.chat.completions.create({
  model: "auto",
  messages: [{ role: "user", content: "Summarize this PR" }],
  route: { strategy: "fallback", onTimeoutMs: 800 },
});`,
  },
  {
    label: "Python",
    lang: "py",
    code: `from halyard import Halyard

halyard = Halyard(api_key=os.environ["HALYARD_KEY"])

res = halyard.chat.completions.create(
    model="auto",
    messages=[{"role": "user", "content": "Summarize this PR"}],
    route={"strategy": "fallback", "on_timeout_ms": 800},
)`,
  },
];

export default function Home() {
  return (
    <>
      {/* ---------------- HERO ---------------- */}
      <section className="relative">
        <Container className="pb-10 pt-10 md:pb-6 md:pt-5">
          <p className="font-mono text-label uppercase tracking-[0.14em] text-muted">
            AI-шлюз · демонстрационный билд
          </p>
          <h1 className="mt-3 max-w-[24ch] text-display font-semibold text-text text-balance">
            Один API. Много провайдеров. Провайдер падает — продукт работает.
          </h1>
          <p className="mt-5 max-w-prose font-sans text-body text-muted">
            Маршрутизация, фолбэки, кэш и трассировка за одним эндпоинтом.
            Провайдер падает — ваш запрос всё равно доходит.
          </p>

          <div className="mt-6 border border-hairline">
            <RopeInstrument />
          </div>
        </Container>
      </section>

      {/* ---------------- METRIC STRIP ---------------- */}
      <section id="trace" className="scroll-mt-20">
        <Container className="py-2">
          <div className="grid grid-cols-2 gap-px border border-hairline bg-hairline md:grid-cols-4">
            {HERO_METRICS.map((m) => (
              <div key={m.label} className="bg-graphite p-4">
                <MetricReadout label={m.label} value={m.value} unit={m.unit} />
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ---------------- INTEGRATE ---------------- */}
      <section className="mt-20">
        <Container>
          <SectionHeading
            index="01"
            title="Интеграция — меньше десяти строк"
            description="Направьте существующий chat-вызов в шлюз. Блок route — единственное добавление: стратегия, таймаут и фолбэк декларативны."
          />
          <div className="mt-6 max-w-3xl">
            <CodeTabs tabs={INTEGRATION} />
          </div>
        </Container>
      </section>

      {/* ---------------- FAILURE SCENARIOS ---------------- */}
      <section className="mt-20">
        <Container>
          <SectionHeading
            index="02"
            title="Когда провайдер падает"
            description="Одинаковая форма запроса, два исхода. Слева — прямой вызов мёртвого провайдера. Справа — шлюз переключает трафик до того, как пользователь увидит ошибку."
          />
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="border border-hairline">
              <div className="flex items-center justify-between border-b border-hairline px-4 py-3">
                <span className="font-mono text-xs uppercase tracking-[0.1em] text-muted">
                  Прямой API провайдера
                </span>
                <Tag tone="muted">без шлюза</Tag>
              </div>
              <DirectTrace note="иллюстративно · одна точка отказа" />
            </div>
            <div className="border border-hairline">
              <div className="flex items-center justify-between border-b border-hairline px-4 py-3">
                <span className="font-mono text-xs uppercase tracking-[0.1em] text-text">
                  Через Halyard
                </span>
                <Tag tone="live">фолбэк</Tag>
              </div>
              <StaticTrace strategy="fallback" kill note="иллюстративно · переключение на живой провайдер" />
            </div>
          </div>
          <p className="mt-4 max-w-prose font-mono text-xs text-muted">
            // переключение невидимо для кода — тот же объект запроса, другой провайдер.
          </p>
        </Container>
      </section>

      {/* ---------------- BENCHMARKS ---------------- */}
      <section id="benchmarks" className="mt-20 scroll-mt-20">
        <Container>
          <SectionHeading
            index="03"
            title="Накладные, которые можно замерить"
            description="Шлюз стоит на пути запроса. Вот его цена в миллисекундах на узле 2 vCPU в us-east."
          />
          <div className="mt-6 grid gap-8 md:grid-cols-[1fr_1fr]">
            <div className="border border-hairline">
              <div className="border-b border-hairline px-4 py-3 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                Задержка, которую добавляет шлюз · иллюстративно
              </div>
              <dl className="divide-y divide-hairline">
                {BENCH.map((b) => (
                  <div key={b.k} className="flex items-baseline justify-between px-4 py-3">
                    <dt className="font-mono text-xs text-muted">{b.k}</dt>
                    <dd className="tnum font-mono text-lg text-text">
                      {b.v}
                      <span className="ml-1 font-mono text-[10px] text-muted">{b.u}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="flex flex-col gap-6">
              <div className="border border-hairline p-4">
                <h3 className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  Методика
                </h3>
                <p className="mt-3 font-sans text-sm leading-relaxed text-muted">
                  Шлюз на узле 2 vCPU в us-east, запросы к провайдерам по TLS.
                  Накладные = задержка шлюза минус задержка прямого вызова.
                  Время переключения = от первой неудачной попытки до первого
                  байта от переключённого провайдера. p-значения по 10k
                  запросов на провайдера.
                </p>
              </div>
              <div className="border border-hairline border-l-2 border-l-acid p-4">
                <h3 className="font-mono text-[10px] uppercase tracking-[0.12em] text-acid">
                  Иллюстративные данные
                </h3>
                <p className="mt-3 font-sans text-sm leading-relaxed text-muted">
                  Цифры иллюстративны для витринного билда, а не промышленный
                  бенчмарк. Это форма стоимости, а не контракт. Прогоните свои
                  замеры на своём трафике.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ---------------- COMPARISON ---------------- */}
      <section id="comparison" className="mt-20 scroll-mt-20">
        <Container>
          <SectionHeading
            index="04"
            title="Halyard против альтернатив"
            description="Два честных сравнения. Мы не лучшие во всех колонках — блок «худший выбор» говорит, где мы проигрываем."
          />
          <div className="mt-6">
            <ComparisonTable rows={COMPARISON} />
          </div>
          <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
            Цифры задержек иллюстративные — см. методику в разделе 03.
          </p>

          <div className="mt-12 border border-hairline p-5">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              Где Halyard — худший выбор
            </h3>
            <ul className="mt-4 grid gap-6 md:grid-cols-3">
              {[
                {
                  t: "Мало трафика, один провайдер",
                  d: "Меньше ~100k запросов в месяц на одном провайдере без нужды в фолбэке: прямой API провайдера дешевле и убирает сетевой хоп.",
                },
                {
                  t: "Жёсткая резидентность данных",
                  d: "Если третья сторона не может стоять в пути запроса, self-hosted прокси под вашим контролем лучше общего шлюза.",
                },
                {
                  t: "Нет бюджета на задержку",
                  d: "Если лишние 4 мс p99 неприемлемы для горячего пути — зовите провайдеры напрямую и примите операционную цену.",
                },
              ].map((c) => (
                <li key={c.t} className="border-t border-hairline pt-3">
                  <div className="font-mono text-xs uppercase tracking-[0.08em] text-text">
                    {c.t}
                  </div>
                  <p className="mt-2 font-sans text-sm leading-relaxed text-muted">
                    {c.d}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>
    </>
  );
}

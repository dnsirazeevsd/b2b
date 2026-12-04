import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { PricingCalculator } from "@/components/PricingCalculator";
import { SectionHeading } from "@/components/primitives";

export const metadata: Metadata = {
  title: "Тарифы",
  description:
    "Калькулятор от 10k до 100M запросов. Dev бесплатно, Team $99/мес, Scale $499/мес. Годовая оплата — минус 20% к базе.",
};

export default function PricingPage() {
  return (
    <Container className="py-14">
      <p className="font-mono text-label uppercase tracking-[0.14em] text-muted">
        Тарифы
      </p>
      <h1 className="mt-4 max-w-[22ch] text-h1 font-semibold text-text">
        Цена — за запрос, а не за место.
      </h1>
      <p className="mt-5 max-w-prose font-sans text-body text-muted">
        Двигайте слайдер до своего объёма. Мы рекомендуем самый дешёвый тариф,
        который его покрывает, и показываем формулу. Dev бесплатен с жёстким
        лимитом 100k; Team и Scale считают сверх лимита по миллионам.
      </p>

      <div className="mt-12">
        <PricingCalculator />
      </div>

      <div className="mt-20">
        <SectionHeading
          index="Примечание"
          title="За что вы не платите"
          description="Без платы за место, без звонка в отдел продаж ради цифр. Калькулятор выше — это контракт вымышленного продукта; сверх лимита считается по факту и ограничивается на уровне маршрута."
        />
      </div>
    </Container>
  );
}

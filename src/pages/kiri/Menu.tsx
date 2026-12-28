import { useState, type ReactNode } from "react";
import { Compass, Droplet } from "lucide-react";
import DoubleBezelCard from "./DoubleBezelCard";
import { BOWLS, HOUSE_RULES, SIDES, type Bowl } from "./data";

const TABS = [
  { id: "bowls", label: "Signature Bowls" },
  { id: "sides", label: "Sides & Matcha" },
] as const;

const EYEBROW = "font-mono text-[8px] tracking-widest text-kiri-accent uppercase";
const NOTE = "font-mono text-[9px] leading-relaxed text-kiri-muted";

function Spec({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="font-mono text-[8px] tracking-widest text-kiri-muted uppercase">{label}</dt>
      <dd className="mt-1 flex items-center gap-2 font-cabinet text-sm font-bold">{children}</dd>
    </div>
  );
}

function BowlDetail({ bowl, onSelect }: { bowl: Bowl; onSelect: (bowl: Bowl) => void }) {
  return (
    <DoubleBezelCard className="md:col-span-8 md:row-span-2">
      <div className="mb-6 flex items-start justify-between border-b border-white/5 pb-4">
        <div>
          <span lang="ja" className="font-mono text-[9px] tracking-[0.2em] text-kiri-accent">{bowl.jpName}</span>
          <h3 className="mt-1 font-cabinet text-3xl font-extrabold tracking-tight">{bowl.name}</h3>
        </div>
        <span className="font-mono text-2xl font-bold text-kiri-accent">{bowl.price}</span>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="flex flex-col justify-between">
          <p className="mb-6 font-mono text-[11px] leading-relaxed text-kiri-muted">{bowl.description}</p>
          <dl className="space-y-4">
            <Spec label="Broth Structure">
              <Droplet size={12} aria-hidden className="text-kiri-accent" />
              {bowl.broth}
            </Spec>
            <Spec label="Fermentation Base (Tare)">{bowl.tare}</Spec>
            <Spec label="Finishing Aromatic Oil">{bowl.oil}</Spec>
            <Spec label="Core Toppings">
              <span className="font-mono text-[10px] leading-relaxed font-normal text-kiri-muted">{bowl.toppings}</span>
            </Spec>
          </dl>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-white/5 bg-black/25 p-6">
          <div>
            <h4 className="mb-4 border-b border-white/5 pb-2.5 font-mono text-[9px] tracking-wider text-kiri-accent uppercase">
              Precision Metrics
            </h4>
            <dl className="space-y-4">
              {Object.entries(bowl.metrics).map(([label, value]) => (
                <div key={label} className="flex items-center justify-between font-mono">
                  <dt className="text-[9px] text-kiri-muted">{label}</dt>
                  <dd className="text-[11px] font-bold">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="mt-8 flex gap-2 border-t border-white/5 pt-4">
            {BOWLS.map((option, i) => (
              <button
                key={option.name}
                type="button"
                aria-pressed={option === bowl}
                onClick={() => onSelect(option)}
                className={`flex-1 cursor-pointer rounded-lg border py-2 font-mono text-[8px] tracking-wider uppercase transition-colors duration-300 ${
                  option === bowl ? "border-kiri-accent bg-kiri-accent/10 text-kiri-accent" : "border-white/5 text-kiri-muted hover:border-white/15"
                }`}
              >
                Bowl {i + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
    </DoubleBezelCard>
  );
}

function BowlCard({ bowl, onSelect }: { bowl: Bowl; onSelect: (bowl: Bowl) => void }) {
  const { title, teaser, label, Icon } = bowl.card;
  return (
    <button
      type="button"
      onClick={() => onSelect(bowl)}
      className="flex cursor-pointer rounded-[2rem] text-left transition-transform duration-500 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kiri-accent md:col-span-4"
    >
      <DoubleBezelCard className="w-full transition-colors duration-500 hover:border-kiri-accent/30">
        <div className="mb-4 flex items-start justify-between">
          <span className={EYEBROW}>BOWL 0{BOWLS.indexOf(bowl) + 1}</span>
          <span className="font-mono text-[10px] text-kiri-muted">{bowl.price}</span>
        </div>
        <h3 className="font-cabinet text-xl font-bold">{title}</h3>
        <p className={`mt-2 flex-1 ${NOTE}`}>{teaser}</p>
        <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3 font-mono text-[9px] text-kiri-accent">
          {label}
          <Icon size={12} aria-hidden />
        </div>
      </DoubleBezelCard>
    </button>
  );
}

function RitualCard() {
  return (
    <DoubleBezelCard className="md:col-span-4">
      <div className="mb-6 flex items-start justify-between">
        <span className={EYEBROW}>OUR RITUAL</span>
        <Compass size={14} aria-hidden className="text-kiri-accent" />
      </div>
      <h3 className="mb-3 font-cabinet text-lg font-bold">The Sound of Mist</h3>
      <p className={`mb-4 ${NOTE}`}>
        To honor the chef's craft and cultivate deep focus, our counter operates in silent dining mode. We ask that
        conversations be put aside while the broth remains hot.
      </p>
      <ol className="list-inside list-[upper-roman] space-y-2 rounded-xl border border-white/5 bg-black/20 p-3 font-mono text-[8px] text-kiri-muted marker:font-bold marker:text-kiri-accent">
        {HOUSE_RULES.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ol>
    </DoubleBezelCard>
  );
}

function IngredientsCard() {
  return (
    <DoubleBezelCard className="md:col-span-4">
      <div>
        <span className={`mb-4 block ${EYEBROW}`}>INGREDIENTS</span>
        <h3 className="mb-2 font-cabinet text-lg font-bold">Negi & Rye</h3>
        <p className={NOTE}>
          We fly in Negi green onions from Kyoto weekly and source stone-milled rye grains directly from Hokkaido.
        </p>
      </div>
      <img
        src="/images/noodle-place/kiri_ramen_interior.webp"
        alt="The counter, with a cook at work"
        width={1024}
        height={1024}
        loading="lazy"
        decoding="async"
        className="mt-6 h-28 w-full rounded-xl object-cover opacity-60 grayscale transition duration-700 hover:grayscale-0"
      />
    </DoubleBezelCard>
  );
}

export default function Menu() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("bowls");
  const [bowl, setBowl] = useState(BOWLS[0]);
  const [shoyu, tonkotsu, miso] = BOWLS;

  return (
    <section className="relative border-t border-white/5 bg-gradient-to-b from-[#121212] to-[#151515] px-6 py-24 md:px-16 md:py-36 lg:px-24">
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-16 flex flex-col items-center text-center">
          <h2 className="mb-4 font-cabinet text-4xl font-extrabold tracking-tight md:text-5xl">The Seasonal Bowls</h2>
          <p className="max-w-[48ch] font-mono text-[10px] leading-relaxed tracking-wide text-kiri-muted md:text-[11px]">
            Our menu is limited to three core recipes, curated daily to preserve absolute precision. Hand-folded local rye
            noodles paired with slow-steeped stocks.
          </p>
          <div className="mt-8 flex rounded-full border border-white/10 bg-white/5 p-1">
            {TABS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={tab === id}
                onClick={() => setTab(id)}
                className={`cursor-pointer rounded-full px-6 py-2 font-mono text-[9px] tracking-widest uppercase transition-colors duration-300 ${
                  tab === id ? "bg-kiri-clay" : "text-kiri-muted hover:text-kiri-paper"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {tab === "bowls" ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
            <BowlDetail bowl={bowl} onSelect={setBowl} />
            <BowlCard bowl={tonkotsu} onSelect={setBowl} />
            <BowlCard bowl={miso} onSelect={setBowl} />
            <RitualCard />
            <BowlCard bowl={shoyu} onSelect={setBowl} />
            <IngredientsCard />
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {SIDES.map(({ name, price, description }) => (
              <li key={name} className="flex">
                <DoubleBezelCard className="w-full">
                  <div className="mb-2 flex items-start justify-between border-b border-white/5 pb-2">
                    <h3 className="font-cabinet text-xl font-bold">{name}</h3>
                    <span className="font-mono text-xs font-bold text-kiri-accent">{price}</span>
                  </div>
                  <p className="font-mono text-[10px] leading-relaxed text-kiri-muted">{description}</p>
                </DoubleBezelCard>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

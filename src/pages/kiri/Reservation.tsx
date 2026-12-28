import { useId, useState, type FormEvent, type ReactNode } from "react";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle, Clock, Users } from "lucide-react";
import DoubleBezelCard from "./DoubleBezelCard";
import { SEATINGS } from "./data";

const FIELD =
  "w-full rounded-xl border border-white/10 bg-[#121212] px-4 py-3 text-sm text-kiri-paper transition-colors placeholder:text-kiri-muted focus:border-kiri-accent focus:outline-none [color-scheme:dark]";

function Field({ label, children }: { label: string; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-mono text-[8px] tracking-widest text-kiri-muted uppercase">
        {label}
      </label>
      {children(id)}
    </div>
  );
}

function Fact({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <li className="flex items-center gap-3">
      <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-kiri-accent">
        {icon}
      </span>
      <div>
        <h3 className="font-cabinet text-[11px] font-bold">{title}</h3>
        <p className="font-mono text-[9px] text-kiri-muted">{children}</p>
      </div>
    </li>
  );
}

/** Today in the visitor's own time zone, as a date input wants it. */
const today = () => new Date().toLocaleDateString("sv-SE");

const EMPTY = { name: "", guests: "2", date: "", time: "19:00" };

/** A demo: the form behaves like a real one, but nothing is sent anywhere. */
export default function Reservation() {
  const [form, setForm] = useState(EMPTY);
  const [requested, setRequested] = useState(false);
  const set = (key: keyof typeof EMPTY) => (e: { target: { value: string } }) =>
    setForm((current) => ({ ...current, [key]: e.target.value }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault(); // the browser already checked the required fields
    setRequested(true);
  };

  return (
    <section className="relative border-t border-white/5 bg-[#0d0d0d] px-6 py-24 md:px-16 md:py-36 lg:px-24">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_bottom,rgba(200,90,50,0.05)_0%,transparent_50%)]" />

      <div className="relative mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-12 lg:grid-cols-2">
        <div>
          <h2 className="mb-4 font-cabinet text-4xl font-extrabold tracking-tight md:text-5xl">Request a Seat</h2>
          <p className="mb-6 max-w-[44ch] font-mono text-[10px] leading-relaxed tracking-wide text-kiri-muted md:text-[11px]">
            Due to our limited 8-seat counter capacity, we operate strictly on reservation request blocks. Enter your
            details below; our hosts will confirm seat availability via SMS.
          </p>
          <ul className="space-y-4">
            <Fact icon={<Users size={12} aria-hidden />} title="Counter Seats">
              Seating blocks are strictly capped at 2 people max.
            </Fact>
            <Fact icon={<Clock size={12} aria-hidden />} title="Dining Window">
              45 minutes per dining seating block.
            </Fact>
          </ul>
        </div>

        <DoubleBezelCard>
          {requested ? (
            <motion.div role="status" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="py-12 text-center">
              <CheckCircle size={44} aria-hidden className="mx-auto mb-6 text-kiri-accent" />
              <h3 className="mb-2 font-cabinet text-2xl font-bold">Request Received</h3>
              <p className="mx-auto max-w-[32ch] font-mono text-[10px] leading-relaxed text-kiri-muted">
                Thank you, {form.name}. If a seat opens for {form.guests} {form.guests === "1" ? "guest" : "guests"} on{" "}
                {form.date} at {form.time}, we will send a confirmation text message.
              </p>
              <button
                type="button"
                onClick={() => setRequested(false)}
                className="mt-8 cursor-pointer font-mono text-[9px] tracking-widest text-kiri-accent uppercase hover:underline"
              >
                Submit another request
              </button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <Field label="Guest name">
                {(id) => <input id={id} type="text" required autoComplete="name" placeholder="e.g. Kenji Sato" value={form.name} onChange={set("name")} className={FIELD} />}
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Party size">
                  {(id) => (
                    <select id={id} value={form.guests} onChange={set("guests")} className={FIELD}>
                      <option value="1">1 Seat</option>
                      <option value="2">2 Seats (Max)</option>
                    </select>
                  )}
                </Field>
                <Field label="Seating date">
                  {(id) => <input id={id} type="date" required min={today()} value={form.date} onChange={set("date")} className={FIELD} />}
                </Field>
              </div>
              <Field label="Preferred seating block">
                {(id) => (
                  <select id={id} value={form.time} onChange={set("time")} className={FIELD}>
                    {SEATINGS.map((time) => (
                      <option key={time} value={time}>{time} Seating Block</option>
                    ))}
                  </select>
                )}
              </Field>

              <button
                type="submit"
                className="group flex w-full cursor-pointer items-center justify-between gap-4 rounded-full bg-kiri-clay px-6 py-3.5 font-mono text-[10px] font-bold tracking-widest shadow-md transition duration-300 hover:brightness-110 active:scale-[0.98]"
              >
                REQUEST COUNTER SEAT
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-black/15 transition-transform group-hover:translate-x-1">
                  <ArrowRight size={10} aria-hidden />
                </span>
              </button>
              <p className="flex items-center justify-center gap-1.5 pt-2 font-mono text-[7px] tracking-wider text-kiri-muted uppercase">
                <CheckCircle size={10} aria-hidden className="text-kiri-accent" />
                No booking fee · SMS status verification
              </p>
            </form>
          )}
        </DoubleBezelCard>
      </div>
    </section>
  );
}

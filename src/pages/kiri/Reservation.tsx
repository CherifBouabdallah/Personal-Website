import { useId, useMemo, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { EASE_ENTER, useMotionPrefs } from "../../lib/motion";
import { MAX_SEATS, SEAT_COUNT, SEATINGS } from "./data";

const DAYS = 7;

/** The coming week, from tomorrow. */
function nextDays() {
  return Array.from({ length: DAYS }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i + 1);
    return {
      key: date.toDateString(),
      weekday: date.toLocaleDateString("en-US", { weekday: "short" }),
      day: date.getDate(),
      long: date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }),
    };
  });
}

/** Which seats are gone: made up, but always the same for the same evening. */
function takenSeats(day: string, time: string) {
  let hash = 7;
  for (const char of day + time) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  const taken = new Set<number>();
  for (let seat = 0; seat < SEAT_COUNT; seat++) {
    hash = (hash * 1103515245 + 12345) >>> 0;
    if ((hash >>> 16) % 100 < 45) taken.add(seat);
  }
  if (taken.size > SEAT_COUNT - MAX_SEATS) taken.delete([...taken][0]);
  return taken;
}

const CHOICE = "cursor-pointer border px-4 py-3 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kiri-accent";
const chosen = (on: boolean) => (on ? "border-kiri-paper bg-kiri-paper text-[#110F0D]" : "border-kiri-paper/20 hover:border-kiri-paper/60");

/** The counter from above: a slab of wood, eight stools. */
function Counter({ taken, picked, onToggle }: { taken: Set<number>; picked: number[]; onToggle: (seat: number) => void }) {
  return (
    <div role="group" aria-label="Seats at the counter">
      <div aria-hidden className="flex h-16 items-center justify-around border border-[#5b3d28] bg-[repeating-linear-gradient(92deg,#3b2618_0_38px,#352115_38px_41px,#402a1b_41px_90px)] sm:h-20">
        {Array.from({ length: SEAT_COUNT }, (_, seat) => (
          <motion.span
            key={seat}
            initial={false}
            animate={{ scale: taken.has(seat) || picked.includes(seat) ? 1 : 0, opacity: taken.has(seat) ? 0.45 : 1 }}
            transition={{ type: "spring", stiffness: 320, damping: 20 }}
            className="h-7 w-7 rounded-full border-[3px] border-[#14110f] bg-[#c98b4a] sm:h-11 sm:w-11 sm:border-[5px]"
          />
        ))}
      </div>
      <div className="mt-3 flex justify-around">
        {Array.from({ length: SEAT_COUNT }, (_, seat) => {
          const gone = taken.has(seat);
          const mine = picked.includes(seat);
          return (
            <button
              key={seat}
              type="button"
              disabled={gone}
              aria-pressed={mine}
              aria-label={`Seat ${seat + 1}${gone ? ", taken" : ""}`}
              onClick={() => onToggle(seat)}
              className={`h-9 w-9 rounded-full border-2 text-sm font-bold transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kiri-accent sm:h-14 sm:w-14 sm:text-base ${
                gone
                  ? "border-transparent bg-kiri-paper/10 text-transparent"
                  : mine
                    ? "cursor-pointer border-kiri-clay bg-kiri-clay"
                    : "cursor-pointer border-kiri-paper/45 hover:-translate-y-1 hover:border-kiri-paper"
              }`}
            >
              {seat + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** A demo: it behaves like a real booking, but nothing is sent anywhere. */
export default function Reservation() {
  const { reduced } = useMotionPrefs();
  const nameId = useId();
  const days = useMemo(nextDays, []);
  const [day, setDay] = useState(days[1]);
  const [time, setTime] = useState("19:00");
  const [picked, setPicked] = useState<number[]>([]);
  const [name, setName] = useState("");
  const [booked, setBooked] = useState(false);
  const taken = useMemo(() => takenSeats(day.key, time), [day, time]);
  const seats = [...picked].sort((a, b) => a - b).map((seat) => seat + 1).join(" & ");

  const toggle = (seat: number) =>
    setPicked((current) => (current.includes(seat) ? current.filter((s) => s !== seat) : [...current, seat].slice(-MAX_SEATS)));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (picked.length) setBooked(true);
  };

  if (booked) {
    return (
      <motion.div
        role="status"
        initial={reduced ? false : { opacity: 0, y: 30, rotate: -1.5 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ duration: 0.8, ease: EASE_ENTER }}
        className="mx-auto max-w-lg bg-kiri-paper p-8 text-[#110F0D] sm:p-10"
      >
        <p className="font-cabinet text-4xl font-extrabold tracking-tight">See you at the counter, {name}.</p>
        <dl className="mt-8 border-t border-[#110F0D]/20 text-[15px]">
          {[["Evening", day.long], ["Seating", time], [picked.length > 1 ? "Seats" : "Seat", seats]].map(([label, value]) => (
            <div key={label} className="flex justify-between border-b border-[#110F0D]/20 py-3">
              <dt className="opacity-70">{label}</dt>
              <dd className="font-bold">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-sm opacity-75">Kiri is a design study: nothing was sent, and sadly there is no soup.</p>
        <button
          type="button"
          onClick={() => {
            setBooked(false);
            setPicked([]);
          }}
          className="mt-6 cursor-pointer border-b-2 border-[#110F0D] pb-0.5 text-sm font-bold"
        >
          Book another evening
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-10">
      <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:gap-12">
        <fieldset>
          <legend className="mb-3 text-[15px] text-kiri-muted">Evening</legend>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
            {days.map((option) => (
              <button
                key={option.key}
                type="button"
                aria-pressed={option === day}
                onClick={() => {
                  setDay(option);
                  setPicked([]);
                }}
                className={`${CHOICE} ${chosen(option === day)}`}
              >
                <span className="block text-xs opacity-75">{option.weekday} </span>
                <span className="font-cabinet text-2xl font-bold">{option.day}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-3 text-[15px] text-kiri-muted">Seating</legend>
          <div className="grid grid-cols-4 gap-2 lg:h-[calc(100%-2.2rem)]">
            {SEATINGS.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={option === time}
                onClick={() => {
                  setTime(option);
                  setPicked([]);
                }}
                className={`${CHOICE} font-cabinet text-lg font-bold ${chosen(option === time)}`}
              >
                {option}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <Counter taken={taken} picked={picked} onToggle={toggle} />

      <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor={nameId} className="mb-2 block text-[15px] text-kiri-muted">
            Your name
          </label>
          <input
            id={nameId}
            type="text"
            required
            autoComplete="given-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border-b-2 border-kiri-paper/30 bg-transparent py-2 font-cabinet text-2xl font-bold transition-colors focus:border-kiri-accent focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={!picked.length}
          className="cursor-pointer bg-kiri-clay px-8 py-4 font-cabinet text-lg font-bold transition duration-200 hover:brightness-110 active:translate-y-px disabled:cursor-not-allowed disabled:bg-kiri-paper/10 disabled:text-kiri-paper/60"
        >
          {picked.length ? `Hold seat ${seats}` : "Pick a seat"}
        </button>
      </div>
    </form>
  );
}

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";

interface TerminalProps {
  /** Runs one command; returns what to print, or null to clear the screen. */
  onCommand: (command: string) => string | null;
}

export default function Terminal({ onCommand }: TerminalProps) {
  const [lines, setLines] = useState<{ command?: string; output: string }[]>([{ output: "Vortex OS. Type help." }]);
  const [value, setValue] = useState("");
  const past = useRef<string[]>([]);
  const recall = useRef(0);
  const screenRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    screenRef.current?.scrollTo(0, screenRef.current.scrollHeight);
  }, [lines]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const command = value.trim();
    setValue("");
    if (!command) return;
    past.current.push(command);
    recall.current = past.current.length;
    const output = onCommand(command);
    setLines((current) => (output === null ? [] : [...current.slice(-40), { command, output }]));
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    recall.current = Math.max(0, Math.min(past.current.length, recall.current + (e.key === "ArrowUp" ? -1 : 1)));
    setValue(past.current[recall.current] ?? "");
  };

  return (
    <div
      ref={screenRef}
      data-lenis-prevent
      onClick={() => inputRef.current?.focus({ preventScroll: true })}
      className="h-60 overflow-y-auto p-4 font-[family-name:var(--mono)] text-[13px] leading-relaxed"
    >
      <div role="log">
        {lines.map(({ command, output }, i) => (
          <div key={i}>
            {command && <p><span className="text-[var(--accent)]">~ </span>{command}</p>}
            {output && <p className="whitespace-pre-wrap text-[var(--paper)]/75">{output}</p>}
          </div>
        ))}
      </div>
      <form onSubmit={submit} className="flex gap-2">
        <span aria-hidden className="text-[var(--accent)]">~</span>
        <input
          ref={inputRef}
          aria-label="Command"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          className="min-w-0 flex-1 bg-transparent caret-[var(--accent)] outline-none"
        />
      </form>
    </div>
  );
}

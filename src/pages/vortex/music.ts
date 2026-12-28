/**
 * "Calm Horizons", composed while you listen: slow chords that breathe in and
 * out, and single notes that fall on them at random. Nothing is recorded, so
 * nothing is downloaded and it never plays the same way twice.
 */
const CHORDS = [
  [45, 52, 59, 61, 64], // A
  [42, 49, 57, 61, 64], // F#m
  [38, 50, 57, 61, 66], // D
  [40, 52, 56, 59, 66], // E
];
const NOTES = [69, 71, 73, 76, 78, 81, 83, 85];
const CHORD_S = 7;
const VOLUME = 0.5;

const hertz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

export function createMusic() {
  const context = new AudioContext();
  const master = context.createGain();
  master.gain.value = 0;
  const analyser = context.createAnalyser();
  analyser.fftSize = 64;
  analyser.smoothingTimeConstant = 0.85;
  const limiter = context.createDynamicsCompressor();
  master.connect(limiter).connect(analyser).connect(context.destination);

  // A long, dark echo for the single notes.
  const echo = context.createDelay(2);
  echo.delayTime.value = 0.62;
  const feedback = context.createGain();
  feedback.gain.value = 0.55;
  const dull = context.createBiquadFilter();
  dull.frequency.value = 1500;
  echo.connect(dull).connect(feedback).connect(echo);
  echo.connect(master);

  let timer = 0;
  let nextChord = 0;
  let nextNote = 0;
  let step = 0;

  const chord = (at: number) => {
    const filter = context.createBiquadFilter();
    filter.frequency.setValueAtTime(260, at);
    filter.frequency.linearRampToValueAtTime(900, at + CHORD_S * 0.5);
    filter.frequency.linearRampToValueAtTime(260, at + CHORD_S * 1.4);
    const swell = context.createGain();
    swell.gain.setValueAtTime(0, at);
    swell.gain.linearRampToValueAtTime(0.075, at + CHORD_S * 0.45);
    swell.gain.linearRampToValueAtTime(0, at + CHORD_S * 1.4);
    filter.connect(swell).connect(master);
    for (const note of CHORDS[step++ % CHORDS.length]) {
      for (const detune of [-7, 6]) {
        const voice = context.createOscillator();
        voice.type = "sawtooth";
        voice.frequency.value = hertz(note);
        voice.detune.value = detune;
        voice.connect(filter);
        voice.start(at);
        voice.stop(at + CHORD_S * 1.45);
      }
    }
  };

  const note = (at: number) => {
    const voice = context.createOscillator();
    voice.type = "triangle";
    voice.frequency.value = hertz(NOTES[Math.floor(Math.random() * NOTES.length)]);
    const pluck = context.createGain();
    pluck.gain.setValueAtTime(0, at);
    pluck.gain.linearRampToValueAtTime(0.09, at + 0.02);
    pluck.gain.exponentialRampToValueAtTime(0.0004, at + 1.8);
    voice.connect(pluck);
    pluck.connect(master);
    pluck.connect(echo);
    voice.start(at);
    voice.stop(at + 1.9);
  };

  const schedule = () => {
    const horizon = context.currentTime + 0.6;
    while (nextChord < horizon) {
      chord(nextChord);
      nextChord += CHORD_S;
    }
    while (nextNote < horizon) {
      note(nextNote);
      nextNote += [0.62, 1.24, 1.24, 2.48, 3.72][Math.floor(Math.random() * 5)];
    }
  };

  return {
    analyser,
    play() {
      void context.resume();
      clearInterval(timer);
      nextChord = Math.max(nextChord, context.currentTime + 0.05);
      nextNote = Math.max(nextNote, context.currentTime + 1.5);
      schedule();
      timer = window.setInterval(schedule, 200);
      master.gain.cancelScheduledValues(context.currentTime);
      master.gain.setTargetAtTime(VOLUME, context.currentTime, 0.5);
    },
    pause() {
      clearInterval(timer);
      master.gain.cancelScheduledValues(context.currentTime);
      master.gain.setTargetAtTime(0, context.currentTime, 0.15);
    },
    close() {
      clearInterval(timer);
      void context.close();
    },
  };
}

export type Music = ReturnType<typeof createMusic>;

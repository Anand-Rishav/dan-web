// One stereo noise source feeds both the mountain wind and the passing mist.
// No audio work runs until the visitor presses the sound button.
export function createAlpineSound(context: AudioContext) {
  const master = context.createGain();
  master.gain.value = 0;
  master.connect(context.destination);

  const noise = context.createBuffer(2, context.sampleRate * 4, context.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const samples = noise.getChannelData(channel);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }
  const air = context.createBufferSource();
  air.buffer = noise;
  air.loop = true;

  function band(frequency: number, resonance: number) {
    const filter = context.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = frequency;
    filter.Q.value = resonance;
    const level = context.createGain();
    level.gain.value = 0;
    air.connect(filter).connect(level).connect(master);
    return { frequency: filter.frequency, gain: level.gain };
  }

  const wind = band(320, 0.85);
  const mist = band(950, 0.65);
  // Slowly shifting resonances keep the short noise buffer from audibly repeating.
  const breeze = context.createOscillator();
  breeze.frequency.value = 0.093;
  const depth = context.createGain();
  depth.gain.value = 70;
  breeze.connect(depth).connect(wind.frequency);
  breeze.start();
  air.start();

  // A short, dark echo sits behind the struck notes, never the wind.
  const echo = context.createDelay();
  const reflection = context.createGain();
  echo.delayTime.value = 0.31;
  reflection.gain.value = 0.16;
  echo.connect(reflection).connect(master);
  reflection.connect(echo);

  let lastNote = -1;
  function chime(hz: number, reverse = false) {
    const now = context.currentTime;
    if (now - lastNote < 0.17) return;
    lastNote = now;
    // A felt attack, a slightly detuned octave and a quiet glass overtone.
    for (const [ratio, amplitude, length] of [
      [1, 0.083, 2.7],
      [2.003, 0.023, 1.5],
      [3.01, 0.009, 0.85],
    ]) {
      const tone = context.createOscillator();
      const voice = context.createGain();
      tone.frequency.value = hz * ratio;
      const attack = reverse ? 0.14 : 0.038;
      voice.gain.setValueAtTime(0, now);
      voice.gain.linearRampToValueAtTime(amplitude * (reverse ? 0.72 : 1), now + attack);
      voice.gain.exponentialRampToValueAtTime(0.00001, now + length);
      tone.connect(voice).connect(master);
      voice.connect(echo);
      tone.start(now);
      tone.stop(now + length);
    }
  }

  function mix(mountain: number, night: number, speed: number) {
    const now = context.currentTime;
    wind.frequency.setTargetAtTime(360 - 155 * night, now, 0.14);
    wind.gain.setTargetAtTime(mountain * (0.21 - 0.09 * night), now, 0.18);
    // Motion generates a short swell which dies away even if scrolling stops.
    mist.frequency.setTargetAtTime(650 + 850 * speed, now, 0.09);
    mist.gain.cancelScheduledValues(now);
    mist.gain.setTargetAtTime(0.105 * speed, now, 0.065);
    mist.gain.setTargetAtTime(0, now + 0.075, 0.22);
  }

  function audible(enabled: boolean) {
    master.gain.setTargetAtTime(enabled ? 0.86 : 0, context.currentTime, enabled ? 0.09 : 0.018);
  }

  function stop() {
    audible(false);
    window.setTimeout(() => void context.close(), 140);
  }

  return { context, mix, chime, audible, stop };
}

export type AlpineSound = ReturnType<typeof createAlpineSound>;

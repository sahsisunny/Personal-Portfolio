"use client";

export interface SoundHandle {
  stop: () => void;
}

/**
 * Generates a short white-noise buffer once per playback for exhaust puffs,
 * gear-shift metallic click, and Doppler wind flyby.
 */
function createNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

/**
 * Creates a gentle soft-clip saturation curve so exhaust harmonics sound
 * warm and throaty on both laptop speakers and headphones instead of buzzy.
 */
function createWarmClipCurve(drive = 2.6): Float32Array<ArrayBuffer> {
  const samples = 256;
  const curve = new Float32Array(new ArrayBuffer(samples * 4));
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    curve[i] = Math.tanh(x * drive);
  }
  return curve;
}

/**
 * Piecewise-linear RPM curve (0 = idle, 1 = redline) matching the visual
 * HUD bike acceleration, gear-shift dips, and final surge.
 */
function getTargetRpm(t: number, durationSec: number): number {
  const p = Math.max(0, Math.min(1, t / durationSec));
  if (p < 0.14) return 0.12 + (p / 0.14) * 0.18;          // Ignition settle
  if (p < 0.36) return 0.3 + ((p - 0.14) / 0.22) * 0.56;  // 1st gear pull
  if (p < 0.44) return 0.86 - ((p - 0.36) / 0.08) * 0.42; // Shift 1 -> 2 dip
  if (p < 0.72) return 0.44 + ((p - 0.44) / 0.28) * 0.5;  // 2nd gear surge
  if (p < 0.79) return 0.94 - ((p - 0.72) / 0.07) * 0.26; // Shift 2 -> 3 quick blip
  if (p < 0.92) return 0.68 + ((p - 0.79) / 0.13) * 0.32; // 3rd gear redline flyby
  return 1.0 - ((p - 0.92) / 0.08) * 0.22;                // Doppler pass-by tail
}

/**
 * Synthesizes a clean, futuristic motorcycle launch sound purely with Web Audio:
 * 1. Crisp cockpit ignition power-up chime
 * 2. Discrete single-cylinder combustion thump pulses (tuned for laptop speakers too)
 * 3. Subtle warm low-mid exhaust harmonic bed through soft saturation
 * 4. Two metallic mechanical gear-shift clicks synced to the visual shifts
 * 5. Sleek futuristic turbine/electric shimmer + highway Doppler whoosh
 *
 * Must be invoked directly inside a user click gesture so browsers allow playback.
 */
export function playFuturisticBikeSound(durationSec = 2.05): SoundHandle | null {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    if (ctx.state === "suspended") {
      void ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const end = now + durationSec;
    const noiseBuffer = createNoiseBuffer(ctx, Math.min(durationSec + 0.3, 3));

    // Studio-safe compressor -> master gain so output stays punchy with zero clipping
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-16, now);
    compressor.knee.setValueAtTime(14, now);
    compressor.ratio.setValueAtTime(4, now);
    compressor.attack.setValueAtTime(0.004, now);
    compressor.release.setValueAtTime(0.12, now);

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.42, now + 0.06);
    master.gain.setValueAtTime(0.42, end - 0.42);
    master.gain.exponentialRampToValueAtTime(0.0001, end);

    compressor.connect(master);
    master.connect(ctx.destination);

    // ── Layer 1: Futuristic Cockpit Ignition Boot Chime (0.00s → 0.28s) ──
    const chimeOsc = ctx.createOscillator();
    const chimeGain = ctx.createGain();
    chimeOsc.type = "triangle";
    chimeOsc.frequency.setValueAtTime(320, now);
    chimeOsc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
    chimeOsc.frequency.exponentialRampToValueAtTime(1174, now + 0.22);
    chimeGain.gain.setValueAtTime(0.0001, now);
    chimeGain.gain.linearRampToValueAtTime(0.08, now + 0.03);
    chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
    chimeOsc.connect(chimeGain);
    chimeGain.connect(compressor);
    chimeOsc.start(now);
    chimeOsc.stop(now + 0.32);

    // ── Layer 2: Discrete Single-Cylinder Exhaust Firing Pulses ──
    // Real engines fire in discrete punchy thumps rather than a smooth sine tremolo.
    const pulseBus = ctx.createGain();
    pulseBus.gain.setValueAtTime(0.85, now);

    const shaper = ctx.createWaveShaper();
    shaper.curve = createWarmClipCurve(2.2);

    const exhaustFilter = ctx.createBiquadFilter();
    exhaustFilter.type = "lowpass";
    exhaustFilter.Q.setValueAtTime(1.8, now);
    exhaustFilter.frequency.setValueAtTime(520, now);
    exhaustFilter.frequency.exponentialRampToValueAtTime(920, now + durationSec * 0.72);
    exhaustFilter.frequency.exponentialRampToValueAtTime(1250, now + durationSec * 0.9);
    exhaustFilter.frequency.exponentialRampToValueAtTime(540, end);

    pulseBus.connect(shaper);
    shaper.connect(exhaustFilter);
    exhaustFilter.connect(compressor);

    let cursor = 0.06;
    while (cursor < durationSec - 0.12) {
      const rpm = getTargetRpm(cursor, durationSec);
      const p = cursor / durationSec;
      const inClutchDip = (p > 0.36 && p < 0.43) || (p > 0.72 && p < 0.78);

      // Firing frequency: ~10 pulses/sec at idle up to ~28 pulses/sec near redline
      const fireHz = 9.5 + rpm * 18.5;
      const interval = 1 / fireHz;
      const startTime = now + cursor;
      const hitAmp = inClutchDip ? 0.18 : 0.34 + rpm * 0.24;

      // Low-mid chesty thump tuned around 90–175Hz so laptop speakers carry it cleanly
      const thump = ctx.createOscillator();
      const thumpGain = ctx.createGain();
      thump.type = "triangle";
      const baseHz = 95 + rpm * 85;
      thump.frequency.setValueAtTime(baseHz * 1.45, startTime);
      thump.frequency.exponentialRampToValueAtTime(baseHz * 0.56, startTime + Math.min(interval * 0.75, 0.06));
      thumpGain.gain.setValueAtTime(0.0001, startTime);
      thumpGain.gain.linearRampToValueAtTime(hitAmp, startTime + 0.004);
      thumpGain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.min(interval * 0.85, 0.07));
      thump.connect(thumpGain);
      thumpGain.connect(pulseBus);
      thump.start(startTime);
      thump.stop(startTime + 0.08);

      // Tiny crisp exhaust bark/puff per stroke
      const puff = ctx.createBufferSource();
      puff.buffer = noiseBuffer;
      const puffFilter = ctx.createBiquadFilter();
      puffFilter.type = "bandpass";
      puffFilter.frequency.setValueAtTime(220 + rpm * 420, startTime);
      puffFilter.Q.setValueAtTime(1.4, startTime);
      const puffGain = ctx.createGain();
      puffGain.gain.setValueAtTime(0.0001, startTime);
      puffGain.gain.linearRampToValueAtTime(hitAmp * 0.28, startTime + 0.003);
      puffGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.032);
      puff.connect(puffFilter);
      puffFilter.connect(puffGain);
      puffGain.connect(pulseBus);
      puff.start(startTime, Math.random() * 0.4, 0.04);

      cursor += interval;
    }

    // ── Layer 3: Sleek Metallic Gear-Shift Clicks (1→2 & 2→3) ──
    const shiftTimes = [durationSec * 0.37, durationSec * 0.73];
    for (const shiftSec of shiftTimes) {
      const t = now + shiftSec;
      const clickNoise = ctx.createBufferSource();
      clickNoise.buffer = noiseBuffer;
      const clickFilter = ctx.createBiquadFilter();
      clickFilter.type = "bandpass";
      clickFilter.frequency.setValueAtTime(1650, t);
      clickFilter.Q.setValueAtTime(3.6, t);
      const clickGain = ctx.createGain();
      clickGain.gain.setValueAtTime(0.0001, t);
      clickGain.gain.linearRampToValueAtTime(0.28, t + 0.004);
      clickGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
      clickNoise.connect(clickFilter);
      clickFilter.connect(clickGain);
      clickGain.connect(compressor);
      clickNoise.start(t, 0.1, 0.07);
    }

    // ── Layer 4: Subtle Futuristic Turbine / Cyberbike Harmonic Whine ──
    const turbine = ctx.createOscillator();
    const turbineGain = ctx.createGain();
    const turbineFilter = ctx.createBiquadFilter();
    turbine.type = "sine";
    turbineFilter.type = "bandpass";
    turbineFilter.Q.setValueAtTime(2.5, now);

    turbine.frequency.setValueAtTime(210, now);
    turbine.frequency.exponentialRampToValueAtTime(520, now + durationSec * 0.36);
    turbine.frequency.exponentialRampToValueAtTime(360, now + durationSec * 0.44);
    turbine.frequency.exponentialRampToValueAtTime(760, now + durationSec * 0.72);
    turbine.frequency.exponentialRampToValueAtTime(610, now + durationSec * 0.79);
    turbine.frequency.exponentialRampToValueAtTime(1040, now + durationSec * 0.92);
    turbine.frequency.exponentialRampToValueAtTime(420, end);

    turbineFilter.frequency.setValueAtTime(450, now);
    turbineFilter.frequency.exponentialRampToValueAtTime(1400, now + durationSec * 0.9);
    turbineFilter.frequency.exponentialRampToValueAtTime(550, end);

    turbineGain.gain.setValueAtTime(0.0001, now);
    turbineGain.gain.linearRampToValueAtTime(0.045, now + 0.25);
    turbineGain.gain.linearRampToValueAtTime(0.08, now + durationSec * 0.85);
    turbineGain.gain.exponentialRampToValueAtTime(0.0001, end);

    turbine.connect(turbineFilter);
    turbineFilter.connect(turbineGain);
    turbineGain.connect(compressor);
    turbine.start(now);
    turbine.stop(end);

    // ── Layer 5: Highway Doppler Wind Whoosh ──
    const wind = ctx.createBufferSource();
    wind.buffer = noiseBuffer;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = "bandpass";
    windFilter.Q.setValueAtTime(0.95, now);
    windFilter.frequency.setValueAtTime(280, now);
    windFilter.frequency.exponentialRampToValueAtTime(1500, now + durationSec * 0.84);
    windFilter.frequency.exponentialRampToValueAtTime(360, end);

    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.0001, now);
    windGain.gain.linearRampToValueAtTime(0.08, now + 0.35);
    windGain.gain.linearRampToValueAtTime(0.22, now + durationSec * 0.82);
    windGain.gain.exponentialRampToValueAtTime(0.0001, end);

    wind.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(compressor);
    wind.start(now);
    wind.stop(end);

    let closed = false;
    const cleanup = () => {
      if (closed) return;
      closed = true;
      void ctx.close().catch(() => {});
    };

    const closeTimer = window.setTimeout(cleanup, Math.ceil((durationSec + 0.2) * 1000));

    return {
      stop: () => {
        window.clearTimeout(closeTimer);
        if (closed) return;
        try {
          const t = ctx.currentTime;
          master.gain.cancelScheduledValues(t);
          master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), t);
          master.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
          window.setTimeout(cleanup, 240);
        } catch {
          cleanup();
        }
      },
    };
  } catch {
    return null;
  }
}

/**
 * Plays a crisp, ultra-subtle futuristic HUD relay click when toggling
 * interactive checkboxes on the /rides checklist.
 */
export function playHudTick(active: boolean): void {
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(active ? 520 : 420, now);
    osc.frequency.exponentialRampToValueAtTime(active ? 980 : 280, now + 0.065);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.065, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 140);
  } catch {
    // Ignore audio errors silently
  }
}

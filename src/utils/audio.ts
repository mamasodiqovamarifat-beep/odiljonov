class AudioEngine {
  private ctx: AudioContext | null = null;
  private soundEnabled: boolean = true;
  
  // Oscillators and gains
  private engineOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private subOsc: OscillatorNode | null = null;
  private subGain: GainNode | null = null;
  
  private screechNoise: AudioBufferSourceNode | null = null;
  private screechGain: GainNode | null = null;
  private nitroGain: GainNode | null = null;
  private nitroNoise: AudioBufferSourceNode | null = null;

  // Background procedural music state
  private musicInterval: any = null;
  private musicTempo: number = 130; // BPM
  private currentStep: number = 0;
  private isMusicPlaying: boolean = false;
  private musicTargetIntensity: "chill" | "intro" | "dynamic" | "climax" = "chill";

  constructor() {
    // Initialized on first user interaction
  }

  public init() {
    if (this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.soundEnabled = localStorage.getItem("turbo_sound_enabled") !== "false";
      
      this.setupEngineSynth();
      this.setupScreechSynth();
      this.setupNitroSynth();
      this.startProceduralMusic();
    } catch (e) {
      console.warn("Could not bootstrap Web Audio API:", e);
    }
  }

  public setEnabled(enabled: boolean) {
    this.soundEnabled = enabled;
    localStorage.setItem("turbo_sound_enabled", enabled ? "true" : "false");
    
    if (!enabled) {
      if (this.engineGain) this.engineGain.gain.setValueAtTime(0, this.ctx?.currentTime || 0);
      if (this.subGain) this.subGain.gain.setValueAtTime(0, this.ctx?.currentTime || 0);
      if (this.screechGain) this.screechGain.gain.setValueAtTime(0, this.ctx?.currentTime || 0);
      if (this.nitroGain) this.nitroGain.gain.setValueAtTime(0, this.ctx?.currentTime || 0);
    }
  }

  public isEnabled(): boolean {
    return this.soundEnabled;
  }

  private setupEngineSynth() {
    if (!this.ctx) return;
    const ctx = this.ctx;

    // 1. Sawtooth core engine pitch
    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const gain = ctx.createGain();
    const subGain = ctx.createGain();

    osc.type = "sawtooth";
    sub.type = "triangle";

    osc.frequency.setValueAtTime(45, ctx.currentTime);
    sub.frequency.setValueAtTime(22.5, ctx.currentTime); // Sub-bass octave below

    // Filter for deep muscle exhaust tone
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(320, ctx.currentTime);

    const subFilter = ctx.createBiquadFilter();
    subFilter.type = "lowpass";
    subFilter.frequency.setValueAtTime(90, ctx.currentTime);

    gain.gain.setValueAtTime(0.0, ctx.currentTime);
    subGain.gain.setValueAtTime(0.0, ctx.currentTime);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    sub.connect(subFilter);
    subFilter.connect(subGain);
    subGain.connect(ctx.destination);

    osc.start(0);
    sub.start(0);

    this.engineOsc = osc;
    this.engineGain = gain;
    this.subOsc = sub;
    this.subGain = subGain;
  }

  private setupScreechSynth() {
    if (!this.ctx) return;
    const ctx = this.ctx;

    // Generate White Noise Buffer
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    // Bandpass filter centered at 1400Hz to make it squeal like hot tires
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1400, ctx.currentTime);
    filter.Q.setValueAtTime(3.0, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(0);

    this.screechNoise = source;
    this.screechGain = gain;
  }

  private setupNitroSynth() {
    if (!this.ctx) return;
    const ctx = this.ctx;

    // Separate White Noise source for rocket fire
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    // Highpass filter for rocket hiss
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(800, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(0);

    this.nitroNoise = source;
    this.nitroGain = gain;
  }

  // Set real-time engine pitch parameters from the 3D car simulator
  public setCarSynth(speed: number, accelerating: boolean, drifting: boolean, nitroActive: boolean) {
    if (!this.ctx || !this.soundEnabled) return;
    const ctx = this.ctx;

    // 1. Map Speed (0-350) + Accelerating to Engine RPM Pitch
    const speedRatio = speed / 300;
    
    // Simulate gear ratios (V8 shifting intervals)
    let gearFactor = 1.0;
    if (speedRatio > 0.8) gearFactor = 0.85;
    else if (speedRatio > 0.6) gearFactor = 0.9;
    else if (speedRatio > 0.4) gearFactor = 0.95;
    else if (speedRatio > 0.2) gearFactor = 1.05;

    const rpmFreq = 42 + (speedRatio * 180 * gearFactor) + (accelerating ? 45 : 0) + (nitroActive ? 60 : 0);
    
    this.engineOsc?.frequency.setTargetAtTime(rpmFreq, ctx.currentTime, 0.08);
    this.subOsc?.frequency.setTargetAtTime(rpmFreq / 2, ctx.currentTime, 0.1);

    // 2. Adjust engine volume
    const targetEngVol = 0.04 + (accelerating ? 0.08 : 0.01) + (nitroActive ? 0.04 : 0);
    this.engineGain?.gain.setTargetAtTime(targetEngVol, ctx.currentTime, 0.1);
    this.subGain?.gain.setTargetAtTime(targetEngVol * 1.5, ctx.currentTime, 0.12);

    // 3. Tires screaming when drifting
    const targetScreechVol = (drifting && speed > 25) ? 0.06 : 0;
    this.screechGain?.gain.setTargetAtTime(targetScreechVol, ctx.currentTime, 0.05);

    // 4. Nitro roaring
    const targetNitroVol = nitroActive ? 0.08 : 0;
    this.nitroGain?.gain.setTargetAtTime(targetNitroVol, ctx.currentTime, 0.1);

    // Exhaust pop randomized crackles when letting go of the gas pedal!
    if (!accelerating && speed > 50 && Math.random() > 0.94) {
      this.playExhaustPop();
    }
  }

  public playExhaustPop() {
    if (!this.ctx || !this.soundEnabled) return;
    const ctx = this.ctx;
    const popOsc = ctx.createOscillator();
    const popGain = ctx.createGain();

    popOsc.type = "sawtooth";
    popOsc.frequency.setValueAtTime(140 + Math.random() * 120, ctx.currentTime);
    
    // Quick ramp down
    popOsc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.12);
    popGain.gain.setValueAtTime(0.12, ctx.currentTime);
    popGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);

    popOsc.connect(popGain);
    popGain.connect(ctx.destination);
    popOsc.start();
    popOsc.stop(ctx.currentTime + 0.15);
  }

  public playCrashSound(severity: "soft" | "medium" | "hard") {
    if (!this.ctx || !this.soundEnabled) return;
    const ctx = this.ctx;
    
    const noiseLength = severity === "hard" ? 0.45 : severity === "medium" ? 0.28 : 0.15;
    const volume = severity === "hard" ? 0.35 : severity === "medium" ? 0.18 : 0.08;

    // Create noise source buffer
    const bufferSize = ctx.sampleRate * noiseLength;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(severity === "hard" ? 180 : 350, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + noiseLength);

    noiseSource.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    
    noiseSource.start();
  }

  public playVictoryTheme() {
    this.musicTargetIntensity = "chill";
    if (!this.ctx || !this.soundEnabled) return;
    const ctx = this.ctx;
    
    const notes = [261.63, 329.63, 392.00, 523.25, 392.00, 523.25, 659.25]; // C E G C G C E major chords
    notes.forEach((pitch, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(pitch, ctx.currentTime + i * 0.12);
      
      gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.12);
      gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + i * 0.12 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * 0.12 + 0.5);

      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(ctx.currentTime + i * 0.12);
      osc.stop(ctx.currentTime + i * 0.12 + 0.6);
    });
  }

  public playDefeatTheme() {
    this.musicTargetIntensity = "chill";
    if (!this.ctx || !this.soundEnabled) return;
    const ctx = this.ctx;

    const notes = [196.00, 185.00, 164.81, 130.81]; // slow sad descending minor run
    notes.forEach((pitch, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(pitch, ctx.currentTime + i * 0.28);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(150, ctx.currentTime + i * 0.28);

      gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.28);
      gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + i * 0.28 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + i * 0.28 + 0.8);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + i * 0.28);
      osc.stop(ctx.currentTime + i * 0.28 + 0.9);
    });
  }

  public setMusicIntensity(intensity: "chill" | "intro" | "dynamic" | "climax") {
    this.musicTargetIntensity = intensity;
    if (intensity === "chill") this.musicTempo = 115;
    else if (intensity === "intro") this.musicTempo = 125;
    else if (intensity === "dynamic") this.musicTempo = 138;
    else if (intensity === "climax") this.musicTempo = 148;
  }

  // Start complete procedural loop of high energy Phonk & Bass electronic tracks! Only uses local oscillators!
  private startProceduralMusic() {
    if (this.isMusicPlaying) return;
    this.isMusicPlaying = true;
    
    const playNote = (pitch: number, type: "sine" | "triangle" | "sawtooth", duration: number, vol: number, filterFreq: number = 2000) => {
      if (!this.ctx || !this.soundEnabled) return;
      const ctx = this.ctx;
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = type;
      osc.frequency.setValueAtTime(pitch, ctx.currentTime);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(filterFreq, ctx.currentTime);

      gain.gain.setValueAtTime(vol, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + duration - 0.01);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    };

    const playBassDrum = (vol: number) => {
      if (!this.ctx || !this.soundEnabled) return;
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(150, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(35, ctx.currentTime + 0.12);

      gain.gain.setValueAtTime(vol, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.18);
    };

    const playHat = (vol: number) => {
      if (!this.ctx || !this.soundEnabled) return;
      const ctx = this.ctx;
      
      const bufferSize = ctx.sampleRate * 0.05;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.setValueAtTime(6000, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vol, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + 0.04);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      source.start();
    };

    const stepDuration = () => 60 / this.musicTempo / 4; // 16th notes duration

    const runSeq = () => {
      if (!this.ctx) return;
      
      const step = this.currentStep;
      const intensity = this.musicTargetIntensity;
      
      if (intensity === "chill") {
        // Light Chill Phonk Pattern
        if (step % 4 === 0) playBassDrum(0.06);
        if (step % 4 === 2) playHat(0.02);

        // Synth melody C-Minor pentatonic
        const melody = [130.81, 0, 146.83, 155.56, 0, 196.00, 155.56, 0, 146.83, 130.81, 0, 196.00, 220.00, 0, 0, 0];
        const pitch = melody[step % 16];
        if (pitch > 0 && Math.random() > 0.3) {
          playNote(pitch * 2, "triangle", 0.2, 0.015, 600);
        }
      } 
      else if (intensity === "intro") {
        // Heavy tension build up before racing starts
        if (step % 2 === 0) playBassDrum(0.08);
        if (step % 4 === 2) playHat(0.05);

        // Bassline low drones
        const bassNotes = [55.00, 55.00, 58.27, 58.27, 65.41, 65.41, 48.99, 48.99];
        const bassPitch = bassNotes[Math.floor(step / 2) % bassNotes.length];
        playNote(bassPitch, "sawtooth", 0.1, 0.04, 180);
      } 
      else if (intensity === "dynamic") {
        // Energetic racing techno/phonk track
        if (step % 4 === 0 || step % 8 === 6) playBassDrum(0.1);
        if (step % 2 === 1) playHat(0.04);

        // Fast high-pitch pluck
        const melody = [261.63, 293.66, 311.13, 349.23, 392.00, 311.13, 293.66, 392.00];
        const pitch = melody[step % melody.length];
        playNote(pitch, "sawtooth", 0.12, 0.02, 800);
        
        // Extra fast sub-bass pulses
        if (step % 2 === 0) {
          playNote(65.41, "triangle", 0.15, 0.05, 120);
        }
      } 
      else if (intensity === "climax") {
        // High Speed climax track near the finish line
        playBassDrum(0.12);
        playHat(0.06);

        // Screaming synth plucks
        const riff = [523.25, 587.33, 622.25, 698.46, 783.99, 622.25, 587.33, 783.99];
        const pitch = riff[step % riff.length];
        playNote(pitch * 1.5, "sawtooth", 0.08, 0.025, 1800);

        // Rapid ticking sub-basses
        playNote(77.78, "triangle", 0.08, 0.06, 200);
      }

      this.currentStep = (this.currentStep + 1) % 64;
      
      const nextTime = stepDuration() * 1000;
      this.musicInterval = setTimeout(runSeq, nextTime);
    };

    runSeq();
  }

  public stopProceduralMusicGlobal() {
    if (this.musicInterval) clearTimeout(this.musicInterval);
    this.isMusicPlaying = false;
  }
}

export const GlobalAudio = new AudioEngine();
export default GlobalAudio;

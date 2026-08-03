// Web Audio API Procedural Music Synthesizer
// Elegant note compositions, custom instrument oscillators, and stable scheduling.

export type SynthInstrument = 'celeste' | 'chime' | 'ambient' | 'arcade';

export interface SynthNote {
  note: string;
  duration: number; // in beats (e.g., 1 is a quarter note, 0.5 is eighth, etc.)
}

const NOTE_MAP: Record<string, number> = {
  'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11
};

export function noteToFreq(noteStr: string): number {
  if (!noteStr || noteStr === 'REST' || noteStr === 'R') return 0;
  
  const match = noteStr.match(/^([A-G]#?)(\d)$/);
  if (!match) return 0;
  
  const name = match[1];
  const octave = parseInt(match[2], 10);
  const semitone = NOTE_MAP[name];
  
  // Midi note number: C4 is 60.
  const midi = 12 * (octave + 1) + semitone;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Composition Sequences
export const MELODIES: Record<string, { title: string; bpm: number; notes: SynthNote[] }> = {
  birthday: {
    title: 'Happy Birthday to You',
    bpm: 120,
    notes: [
      { note: 'C4', duration: 0.5 }, { note: 'C4', duration: 0.5 },
      { note: 'D4', duration: 1.0 }, { note: 'C4', duration: 1.0 },
      { note: 'F4', duration: 1.0 }, { note: 'E4', duration: 2.0 },
      
      { note: 'C4', duration: 0.5 }, { note: 'C4', duration: 0.5 },
      { note: 'D4', duration: 1.0 }, { note: 'C4', duration: 1.0 },
      { note: 'G4', duration: 1.0 }, { note: 'F4', duration: 2.0 },
      
      { note: 'C4', duration: 0.5 }, { note: 'C4', duration: 0.5 },
      { note: 'C5', duration: 1.0 }, { note: 'A4', duration: 1.0 },
      { note: 'F4', duration: 1.0 }, { note: 'E4', duration: 1.0 }, { note: 'D4', duration: 2.0 },
      
      { note: 'A#4', duration: 0.5 }, { note: 'A#4', duration: 0.5 },
      { note: 'A4', duration: 1.0 }, { note: 'F4', duration: 1.0 },
      { note: 'G4', duration: 1.0 }, { note: 'F4', duration: 2.5 },
      { note: 'REST', duration: 1.0 }
    ]
  },
  christmas: {
    title: 'Jingle Bells Sparkle',
    bpm: 140,
    notes: [
      { note: 'E4', duration: 1.0 }, { note: 'E4', duration: 1.0 }, { note: 'E4', duration: 2.0 },
      { note: 'E4', duration: 1.0 }, { note: 'E4', duration: 1.0 }, { note: 'E4', duration: 2.0 },
      { note: 'E4', duration: 1.0 }, { note: 'G4', duration: 1.0 }, { note: 'C4', duration: 1.5 }, { note: 'D4', duration: 0.5 },
      { note: 'E4', duration: 4.0 },
      { note: 'F4', duration: 1.0 }, { note: 'F4', duration: 1.0 }, { note: 'F4', duration: 1.5 }, { note: 'F4', duration: 0.5 },
      { note: 'F4', duration: 1.0 }, { note: 'E4', duration: 1.0 }, { note: 'E4', duration: 1.0 }, { note: 'E4', duration: 0.5 }, { note: 'E4', duration: 0.5 },
      { note: 'E4', duration: 1.0 }, { note: 'D4', duration: 1.0 }, { note: 'D4', duration: 1.0 }, { note: 'E4', duration: 1.0 },
      { note: 'D4', duration: 2.0 }, { note: 'G4', duration: 2.0 },
      { note: 'REST', duration: 1.0 }
    ]
  },
  wedding: {
    title: 'Pachelbel Canon in D (Serene)',
    bpm: 75,
    notes: [
      { note: 'F#4', duration: 2.0 }, { note: 'E4', duration: 2.0 },
      { note: 'D4', duration: 2.0 }, { note: 'C#4', duration: 2.0 },
      { note: 'B3', duration: 2.0 }, { note: 'A3', duration: 2.0 },
      { note: 'B3', duration: 2.0 }, { note: 'C#4', duration: 2.0 },
      
      { note: 'F#5', duration: 2.0 }, { note: 'E5', duration: 2.0 },
      { note: 'D5', duration: 2.0 }, { note: 'C#5', duration: 2.0 },
      { note: 'B4', duration: 2.0 }, { note: 'A4', duration: 2.0 },
      { note: 'B4', duration: 2.0 }, { note: 'C#5', duration: 2.0 },
      { note: 'REST', duration: 1.0 }
    ]
  },
  anniversary: {
    title: 'Clair de Lune (Romance)',
    bpm: 70,
    notes: [
      { note: 'G#4', duration: 1.5 }, { note: 'F4', duration: 0.5 }, { note: 'D#4', duration: 2.0 },
      { note: 'A#4', duration: 1.5 }, { note: 'G#4', duration: 0.5 }, { note: 'F#4', duration: 2.0 },
      { note: 'C5', duration: 2.0 }, { note: 'A#4', duration: 2.0 },
      { note: 'G#4', duration: 4.0 },
      
      { note: 'G#5', duration: 1.5 }, { note: 'F5', duration: 0.5 }, { note: 'D#5', duration: 2.0 },
      { note: 'A#5', duration: 1.5 }, { note: 'G#5', duration: 0.5 }, { note: 'F#5', duration: 2.0 },
      { note: 'C6', duration: 2.0 }, { note: 'A#5', duration: 2.0 },
      { note: 'G#5', duration: 4.0 },
      { note: 'REST', duration: 1.0 }
    ]
  },
  congratulations: {
    title: 'Beethoven Ode to Joy',
    bpm: 125,
    notes: [
      { note: 'E4', duration: 1.0 }, { note: 'E4', duration: 1.0 }, { note: 'F4', duration: 1.0 }, { note: 'G4', duration: 1.0 },
      { note: 'G4', duration: 1.0 }, { note: 'F4', duration: 1.0 }, { note: 'E4', duration: 1.0 }, { note: 'D4', duration: 1.0 },
      { note: 'C4', duration: 1.0 }, { note: 'C4', duration: 1.0 }, { note: 'D4', duration: 1.0 }, { note: 'E4', duration: 1.0 },
      { note: 'E4', duration: 1.5 }, { note: 'D4', duration: 0.5 }, { note: 'D4', duration: 2.0 },
      
      { note: 'E4', duration: 1.0 }, { note: 'E4', duration: 1.0 }, { note: 'F4', duration: 1.0 }, { note: 'G4', duration: 1.0 },
      { note: 'G4', duration: 1.0 }, { note: 'F4', duration: 1.0 }, { note: 'E4', duration: 1.0 }, { note: 'D4', duration: 1.0 },
      { note: 'C4', duration: 1.0 }, { note: 'C4', duration: 1.0 }, { note: 'D4', duration: 1.0 }, { note: 'E4', duration: 1.0 },
      { note: 'D4', duration: 1.5 }, { note: 'C4', duration: 0.5 }, { note: 'C4', duration: 2.0 },
      { note: 'REST', duration: 1.0 }
    ]
  },
  getwell: {
    title: 'Gymnopédie No. 1 (Therapeutic)',
    bpm: 65,
    notes: [
      { note: 'F#4', duration: 3.0 }, { note: 'A4', duration: 3.0 }, { note: 'G5', duration: 6.0 },
      { note: 'F#4', duration: 3.0 }, { note: 'A4', duration: 3.0 }, { note: 'E5', duration: 6.0 },
      { note: 'D4', duration: 3.0 }, { note: 'F#4', duration: 3.0 }, { note: 'C#5', duration: 6.0 },
      { note: 'B3', duration: 3.0 }, { note: 'D4', duration: 3.0 }, { note: 'F#4', duration: 3.0 }, { note: 'A4', duration: 3.0 },
      { note: 'G4', duration: 6.0 },
      { note: 'REST', duration: 1.0 }
    ]
  },
  goodluck: {
    title: 'Bright Morning Hope',
    bpm: 110,
    notes: [
      { note: 'C4', duration: 1.0 }, { note: 'E4', duration: 1.0 }, { note: 'G4', duration: 1.0 }, { note: 'C5', duration: 1.0 },
      { note: 'E5', duration: 2.0 }, { note: 'D5', duration: 1.0 }, { note: 'C5', duration: 1.0 },
      { note: 'A4', duration: 2.0 }, { note: 'C5', duration: 2.0 },
      { note: 'G4', duration: 4.0 },
      
      { note: 'F4', duration: 1.0 }, { note: 'A4', duration: 1.0 }, { note: 'C5', duration: 1.0 }, { note: 'F5', duration: 1.0 },
      { note: 'E5', duration: 2.0 }, { note: 'D5', duration: 1.0 }, { note: 'C5', duration: 1.0 },
      { note: 'D5', duration: 4.0 },
      { note: 'REST', duration: 1.0 }
    ]
  },
  thankyou: {
    title: 'Warm Sweet Gratitude',
    bpm: 85,
    notes: [
      { note: 'G4', duration: 1.5 }, { note: 'E4', duration: 0.5 }, { note: 'C4', duration: 2.0 },
      { note: 'A4', duration: 1.5 }, { note: 'F4', duration: 0.5 }, { note: 'D4', duration: 2.0 },
      { note: 'B4', duration: 1.5 }, { note: 'G4', duration: 0.5 }, { note: 'E4', duration: 2.0 },
      { note: 'C5', duration: 4.0 },
      
      { note: 'C5', duration: 1.0 }, { note: 'D5', duration: 1.0 }, { note: 'E5', duration: 2.0 },
      { note: 'F5', duration: 1.0 }, { note: 'E5', duration: 1.0 }, { note: 'D5', duration: 2.0 },
      { note: 'C5', duration: 4.0 },
      { note: 'REST', duration: 1.0 }
    ]
  },
  graduation: {
    title: 'Pomp and Circumstance',
    bpm: 80,
    notes: [
      { note: 'G4', duration: 2.0 }, { note: 'F#4', duration: 1.0 }, { note: 'G4', duration: 1.0 },
      { note: 'A4', duration: 3.0 }, { note: 'E4', duration: 1.0 },
      { note: 'F#4', duration: 2.0 }, { note: 'D4', duration: 2.0 },
      { note: 'G4', duration: 4.0 },
      
      { note: 'B4', duration: 2.0 }, { note: 'A4', duration: 1.0 }, { note: 'B4', duration: 1.0 },
      { note: 'C5', duration: 3.0 }, { note: 'G4', duration: 1.0 },
      { note: 'A4', duration: 2.0 }, { note: 'F#4', duration: 2.0 },
      { note: 'G4', duration: 4.0 },
      { note: 'REST', duration: 1.0 }
    ]
  },
  lofi: {
    title: 'Lofi Chill Lullaby',
    bpm: 75,
    notes: [
      { note: 'C4', duration: 2.0 }, { note: 'E4', duration: 2.0 }, { note: 'G4', duration: 2.0 }, { note: 'B4', duration: 2.0 },
      { note: 'A4', duration: 2.0 }, { note: 'C5', duration: 2.0 }, { note: 'E5', duration: 2.0 }, { note: 'G5', duration: 2.0 },
      { note: 'F4', duration: 2.0 }, { note: 'A4', duration: 2.0 }, { note: 'C5', duration: 2.0 }, { note: 'E5', duration: 2.0 },
      { note: 'G4', duration: 2.0 }, { note: 'B4', duration: 2.0 }, { note: 'D5', duration: 2.0 }, { note: 'F#5', duration: 2.0 },
      { note: 'REST', duration: 1.0 }
    ]
  },
  acoustic: {
    title: 'Acoustic Sunrise Folk',
    bpm: 95,
    notes: [
      { note: 'G3', duration: 1.0 }, { note: 'D4', duration: 1.0 }, { note: 'G4', duration: 1.0 }, { note: 'B4', duration: 1.0 },
      { note: 'D5', duration: 2.0 }, { note: 'B4', duration: 1.0 }, { note: 'G4', duration: 1.0 },
      { note: 'C4', duration: 1.0 }, { note: 'E4', duration: 1.0 }, { note: 'G4', duration: 1.0 }, { note: 'C5', duration: 1.0 },
      { note: 'E5', duration: 2.0 }, { note: 'C5', duration: 1.0 }, { note: 'G4', duration: 1.0 },
      { note: 'REST', duration: 1.0 }
    ]
  },
  piano: {
    title: 'Romantic Piano Romance',
    bpm: 68,
    notes: [
      { note: 'F#4', duration: 2.0 }, { note: 'A4', duration: 1.0 }, { note: 'C#5', duration: 1.0 }, { note: 'E5', duration: 4.0 },
      { note: 'D5', duration: 2.0 }, { note: 'F#5', duration: 2.0 }, { note: 'A5', duration: 4.0 },
      { note: 'G#5', duration: 2.0 }, { note: 'E5', duration: 2.0 }, { note: 'C#5', duration: 4.0 },
      { note: 'B4', duration: 2.0 }, { note: 'G#4', duration: 2.0 }, { note: 'E4', duration: 4.0 },
      { note: 'REST', duration: 1.0 }
    ]
  },
  ocean: {
    title: 'Gentle Ocean Harp & Waves',
    bpm: 60,
    notes: [
      { note: 'C4', duration: 1.0 }, { note: 'E4', duration: 1.0 }, { note: 'G4', duration: 1.0 }, { note: 'B4', duration: 1.0 },
      { note: 'D5', duration: 1.0 }, { note: 'F#5', duration: 1.0 }, { note: 'A5', duration: 2.0 },
      { note: 'G5', duration: 2.0 }, { note: 'E5', duration: 2.0 }, { note: 'C5', duration: 4.0 },
      { note: 'REST', duration: 1.0 }
    ]
  },
  festive: {
    title: 'Festive Celebration Chimes',
    bpm: 130,
    notes: [
      { note: 'C5', duration: 1.0 }, { note: 'C5', duration: 0.5 }, { note: 'D5', duration: 0.5 }, { note: 'E5', duration: 1.0 }, { note: 'C5', duration: 1.0 },
      { note: 'E5', duration: 1.0 }, { note: 'C5', duration: 1.0 }, { note: 'E5', duration: 2.0 },
      { note: 'G5', duration: 2.0 }, { note: 'F5', duration: 1.0 }, { note: 'E5', duration: 1.0 }, { note: 'D5', duration: 2.0 },
      { note: 'REST', duration: 1.0 }
    ]
  }
};

// Procedural Audio Engine representation
export class MelodicSynthesizer {
  private ctx: AudioContext | null = null;
  private rootGain: GainNode | null = null;
  private isSynthesizing: boolean = false;
  
  public getAudioContext(): AudioContext | null {
    return this.ctx;
  }

  public getRootGain(): GainNode | null {
    return this.rootGain;
  }
  
  private bpm: number = 100;
  private notes: SynthNote[] = [];
  private currentNoteIndex: number = 0;
  private nextNoteTime: number = 0;
  private timerId: any = null;
  
  private activeInstrument: SynthInstrument = 'celeste';
  private masterVolume: number = 0.5;
  private onNoteTriggerCallback?: (noteName: string, durationMs: number) => void;

  constructor() {}

  // Initialize browser AudioContext lazily after user interaction to bypass browser block rules safely
  private initContext() {
    if (!this.ctx) {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtxClass();
      
      // Main gain
      this.rootGain = this.ctx.createGain();
      this.rootGain.gain.setValueAtTime(this.masterVolume, this.ctx.currentTime);
      this.rootGain.connect(this.ctx.destination);
    }
    
    // Resume context if paused by browser autoplay security guard rails
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setVolume(vol: number) {
    this.masterVolume = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.rootGain) {
      this.rootGain.gain.setValueAtTime(this.masterVolume, this.ctx.currentTime);
    }
  }

  public setInstrument(inst: SynthInstrument) {
    this.activeInstrument = inst;
  }

  public setOnNoteTrigger(cb: (noteName: string, durationMs: number) => void) {
    this.onNoteTriggerCallback = cb;
  }

  public playMelody(occasionId: string, instrument: SynthInstrument = 'celeste') {
    this.initContext();
    this.stop(); // Clear any existing scheduler loop
    
    const composition = MELODIES[occasionId] || MELODIES.birthday;
    this.bpm = composition.bpm;
    this.notes = composition.notes;
    this.activeInstrument = instrument;
    
    this.currentNoteIndex = 0;
    this.isSynthesizing = true;
    
    if (this.ctx) {
      this.nextNoteTime = this.ctx.currentTime + 0.1;
      this.schedulerLoop();
    }
  }

  // Stable Web Audio scheduler loop avoiding drifting using lookahead
  private schedulerLoop() {
    if (!this.isSynthesizing || !this.ctx) return;

    const scheduleAheadTime = 0.15; // Schedule 150ms ahead
    const lookaheadInterval = 40; // Poll every 40ms

    while (this.nextNoteTime < this.ctx.currentTime + scheduleAheadTime) {
      this.scheduleNextNote(this.nextNoteTime);
      this.advanceNote();
    }

    this.timerId = setTimeout(() => this.schedulerLoop(), lookaheadInterval);
  }

  private advanceNote() {
    if (this.notes.length === 0) return;
    
    const currentNote = this.notes[this.currentNoteIndex];
    const beatDuration = 60.0 / this.bpm; // duration of 1 beat in seconds
    const durationSeconds = currentNote.duration * beatDuration;
    
    this.nextNoteTime += durationSeconds;
    
    // Infinite loopable compositions
    this.currentNoteIndex = (this.currentNoteIndex + 1) % this.notes.length;
  }

  private scheduleNextNote(time: number) {
    if (!this.ctx || !this.rootGain || this.notes.length === 0) return;
    
    const currentNote = this.notes[this.currentNoteIndex];
    if (currentNote.note === 'REST' || currentNote.note === 'R') {
      return;
    }

    const freq = noteToFreq(currentNote.note);
    if (freq <= 0) return;

    const beatDuration = 60.0 / this.bpm;
    const durationSeconds = currentNote.duration * beatDuration;

    // Trigger visual note effects if callback is attached
    if (this.onNoteTriggerCallback) {
      // Call relative callback in next JS tick
      setTimeout(() => {
        if (this.isSynthesizing) {
          this.onNoteTriggerCallback?.(currentNote.note, durationSeconds * 1000);
        }
      }, Math.max(0, (time - this.ctx!.currentTime) * 1000));
    }

    // Spawn precise oscillator notes based on selected visual instrument
    this.triggerOscillator(freq, time, durationSeconds);
  }

  private triggerOscillator(freq: number, startTime: number, duration: number) {
    if (!this.ctx || !this.rootGain) return;

    const osc1 = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();

    osc1.connect(oscGain);
    oscGain.connect(this.rootGain);

    osc1.frequency.setValueAtTime(freq, startTime);

    switch (this.activeInstrument) {
      case 'celeste': // Beautiful Music Box Chimes (Sine Wave, Fast Decay)
        osc1.type = 'sine';
        
        oscGain.gain.setValueAtTime(0, startTime);
        oscGain.gain.linearRampToValueAtTime(0.8, startTime + 0.015);
        oscGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration * 1.5);
        break;

      case 'chime': // Soft Chime Bells (Triangle Blend / Cozy vibe)
        osc1.type = 'triangle';
        
        oscGain.gain.setValueAtTime(0, startTime);
        oscGain.gain.linearRampToValueAtTime(0.7, startTime + 0.02);
        oscGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration * 1.2);
        
        // Add subtle harmonic octave above
        const subOsc = this.ctx.createOscillator();
        const subGain = this.ctx.createGain();
        subOsc.connect(subGain);
        subGain.connect(this.rootGain);
        subOsc.frequency.setValueAtTime(freq * 2, startTime);
        subOsc.type = 'sine';
        subGain.gain.setValueAtTime(0, startTime);
        subGain.gain.linearRampToValueAtTime(0.2, startTime + 0.02);
        subGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration * 0.8);
        
        subOsc.start(startTime);
        subOsc.stop(startTime + duration * 0.9);
        break;

      case 'ambient': // Warm Melancholic Organ Pads (Triangle waves, slow attack)
        osc1.type = 'triangle';
        
        oscGain.gain.setValueAtTime(0, startTime);
        oscGain.gain.linearRampToValueAtTime(0.4, startTime + 0.15); // gentle swell
        oscGain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
        break;

      case 'arcade': // 8-Bit Chiptunes (Square Wave, rapid decay)
        osc1.type = 'square';
        
        oscGain.gain.setValueAtTime(0, startTime);
        oscGain.gain.linearRampToValueAtTime(0.3, startTime + 0.01);
        oscGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration * 0.7);
        break;
    }

    osc1.start(startTime);
    osc1.stop(startTime + duration * 2);
  }

  public pause() {
    this.stop();
  }

  public stop() {
    this.isSynthesizing = false;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  public isPlaying(): boolean {
    return this.isSynthesizing;
  }
}

// Global single instances keep AudioContext lifecycle clean
export const globalSynth = new MelodicSynthesizer();

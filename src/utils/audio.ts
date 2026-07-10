/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class AudioSynth {
  private ctx: AudioContext | null = null;
  private isSoundEnabled = true;
  private isMusicEnabled = true;
  private musicInterval: any = null;
  private currentSource: OscillatorNode | null = null;

  init() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setSoundEnabled(enabled: boolean) {
    this.isSoundEnabled = enabled;
  }

  setMusicEnabled(enabled: boolean) {
    this.isMusicEnabled = enabled;
    if (!enabled) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
  }

  private createOscillator(type: OscillatorType, freq: number, duration: number, gainVals: number[], freqVals?: number[]): { osc: OscillatorNode; gainNode: GainNode } | null {
    if (!this.isSoundEnabled) return null;
    this.init();
    if (!this.ctx) return null;

    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    if (freqVals && freqVals.length > 0) {
      const step = duration / freqVals.length;
      freqVals.forEach((val, idx) => {
        osc.frequency.exponentialRampToValueAtTime(val, this.ctx!.currentTime + idx * step);
      });
    }

    gainNode.gain.setValueAtTime(gainVals[0], this.ctx.currentTime);
    if (gainVals.length > 1) {
      gainNode.gain.exponentialRampToValueAtTime(gainVals[1], this.ctx.currentTime + duration);
    } else {
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);
    }

    osc.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    return { osc, gainNode };
  }

  playLaser() {
    const sound = this.createOscillator('sawtooth', 880, 0.12, [0.15, 0.01], [880, 110]);
    if (sound) {
      sound.osc.start();
      sound.osc.stop(this.ctx!.currentTime + 0.15);
    }
  }

  playHit() {
    const sound = this.createOscillator('triangle', 300, 0.08, [0.1, 0.01], [300, 150]);
    if (sound) {
      sound.osc.start();
      sound.osc.stop(this.ctx!.currentTime + 0.08);
    }
  }

  playExplosion() {
    const sound = this.createOscillator('sawtooth', 180, 0.4, [0.3, 0.001], [180, 40]);
    if (sound) {
      sound.osc.start();
      sound.osc.stop(this.ctx!.currentTime + 0.45);
    }
    // Layer a lower rumble
    const rumble = this.createOscillator('triangle', 90, 0.5, [0.3, 0.001], [90, 20]);
    if (rumble) {
      rumble.osc.start();
      rumble.osc.stop(this.ctx!.currentTime + 0.55);
    }
  }

  playPowerUp() {
    this.init();
    if (!this.isSoundEnabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // Arpeggio C, E, G, C, E, G, C
    notes.forEach((freq, index) => {
      const osc = this.ctx!.createOscillator();
      const gainNode = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + index * 0.05);
      gainNode.gain.setValueAtTime(0.08, now + index * 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + index * 0.05 + 0.2);
      osc.connect(gainNode);
      gainNode.connect(this.ctx!.destination);
      osc.start(now + index * 0.05);
      osc.stop(now + index * 0.05 + 0.25);
    });
  }

  playSelect() {
    const sound = this.createOscillator('sine', 600, 0.05, [0.12, 0.01], [600, 800]);
    if (sound) {
      sound.osc.start();
      sound.osc.stop(this.ctx!.currentTime + 0.06);
    }
  }

  playJump() {
    const sound = this.createOscillator('sine', 200, 0.15, [0.15, 0.01], [200, 600]);
    if (sound) {
      sound.osc.start();
      sound.osc.stop(this.ctx!.currentTime + 0.15);
    }
  }

  playSlide() {
    const sound = this.createOscillator('triangle', 400, 0.2, [0.1, 0.01], [400, 200]);
    if (sound) {
      sound.osc.start();
      sound.osc.stop(this.ctx!.currentTime + 0.2);
    }
  }

  playCoin() {
    const sound = this.createOscillator('sine', 987.77, 0.1, [0.12, 0.01], [987.77, 1318.51]); // B5 to E6 chime
    if (sound) {
      sound.osc.start();
      sound.osc.stop(this.ctx!.currentTime + 0.1);
    }
  }

  playBean() {
    const sound = this.createOscillator('sine', 1174.66, 0.08, [0.1, 0.01], [1174.66, 1567.98]); // D6 to G6 fast chirp
    if (sound) {
      sound.osc.start();
      sound.osc.stop(this.ctx!.currentTime + 0.08);
    }
  }

  playStartGame() {
    this.init();
    if (!this.isSoundEnabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const chords = [
      [220, 277.18, 329.63], // A major
      [293.66, 349.23, 440], // D minor
      [329.63, 415.30, 493.88], // E major
      [440, 554.37, 659.25]  // A major high
    ];
    chords.forEach((chord, chordIdx) => {
      chord.forEach((freq) => {
        const osc = this.ctx!.createOscillator();
        const gainNode = this.ctx!.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + chordIdx * 0.25);
        gainNode.gain.setValueAtTime(0.06, now + chordIdx * 0.25);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + chordIdx * 0.25 + 0.3);
        osc.connect(gainNode);
        gainNode.connect(this.ctx!.destination);
        osc.start(now + chordIdx * 0.25);
        osc.stop(now + chordIdx * 0.25 + 0.35);
      });
    });
  }

  startMusic() {
    this.stopMusic();
    if (!this.isMusicEnabled) return;
    this.init();
    if (!this.ctx) return;

    let step = 0;
    // Simple 8-step techno bassline loop
    // A minor / C major feel
    const scale = [110, 110, 130, 110, 146, 146, 130, 165]; // Frequencies in Hz (A2, C3, D3, E3)
    
    this.musicInterval = setInterval(() => {
      if (!this.isMusicEnabled || !this.ctx) return;
      
      const now = this.ctx.currentTime;
      const freq = scale[step % scale.length];
      
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      // Create that groovy pulse
      osc.frequency.exponentialRampToValueAtTime(freq / 2, now + 0.15);
      
      gainNode.gain.setValueAtTime(0.07, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      
      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);
      
      osc.start(now);
      osc.stop(now + 0.2);
      
      // Every 4th beat, add a small hi-hat synthesized bleep
      if (step % 4 === 2) {
        const hat = this.ctx.createOscillator();
        const hatGain = this.ctx.createGain();
        hat.type = 'sawtooth';
        hat.frequency.setValueAtTime(10000, now);
        hatGain.gain.setValueAtTime(0.005, now);
        hatGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
        hat.connect(hatGain);
        hatGain.connect(this.ctx.destination);
        hat.start(now);
        hat.stop(now + 0.05);
      }
      
      step++;
    }, 250); // 120 BPM (quarter notes or eighth notes)
  }

  stopMusic() {
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }
}

export const audioSynth = new AudioSynth();

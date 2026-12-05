/**
 * ============================================================================
 * 5. ПРОЦЕДУРНЫЙ АУДИО-ДВИЖОК НА ЧИСТОМ WEB AUDIO API (БЕЗ ВНЕШНИХ ФАЙЛОВ)
 * - Тиканье фитиля с ростом высоты тона перед детонацией
 * - Многослойный басовый грохот взрыва (суб-бас + фильтрованный шум)
 * - Электрический треск разрядов для Стихии Молнии (Уровень 2 и 3)
 * - Звонкие аккорды подбора бонусов и активации щита/портала
 * - Динамический фоновый synth-пульс, темп (BPM) которого ускоряется вместе с этапом и комбо
 * - Полное глушение при сворачивании вкладки / рекламе / кнопке Mute
 * ============================================================================
 */

class ProceduralAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  public userMuted: boolean = false;
  private systemMuted: boolean = false; // Для рекламы и сворачивания вкладки (visibilitychange / blur)
  private musicActive: boolean = false;
  private bpm: number = 116;
  private stepIndex: number = 0;
  private nextNoteTime: number = 0;
  private timerId: number | null = null;
  private intensityTier: 1 | 2 | 3 = 1;

  public unlockAndStart(): void {
    if (typeof window === 'undefined') return;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.isEffectivelyMuted() ? 0 : 0.42;
        this.masterGain.connect(this.ctx.destination);
        this.createNoiseBuffer();
      }
      if (this.ctx.state === 'suspended' && !this.isEffectivelyMuted()) {
        this.ctx.resume().catch(() => {});
      }
      this.syncGain();
      if (!this.musicActive) {
        this.startMusicLoop();
      }
    } catch {
      // Safe fallback if browser blocks AudioContext
    }
  }

  private createNoiseBuffer(): void {
    if (!this.ctx) return;
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 1.2;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
  }

  public isEffectivelyMuted(): boolean {
    return this.userMuted || this.systemMuted;
  }

  public toggleUserMute(): boolean {
    this.userMuted = !this.userMuted;
    if (!this.userMuted) {
      this.unlockAndStart();
    }
    this.syncGain();
    return this.userMuted;
  }

  public setSystemMute(muted: boolean): void {
    this.systemMuted = muted;
    this.syncGain();
    if (this.ctx) {
      if (this.isEffectivelyMuted() && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      } else if (!this.isEffectivelyMuted() && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }
  }

  private syncGain(): void {
    if (!this.ctx || !this.masterGain) return;
    const target = this.isEffectivelyMuted() ? 0.0001 : 0.42;
    try {
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.02);
    } catch {
      this.masterGain.gain.value = target;
    }
  }

  /**
   * Обновляет BPM и интенсивность синтезаторного ритма в зависимости от этапа и Перегрузки
   */
  public setTempoAndTier(stage: number, tier: number, enraged: boolean): void {
    this.intensityTier = tier >= 14 ? 3 : tier >= 8 ? 2 : 1;
    const baseBpm = 114 + Math.min(stage - 1, 8) * 3;
    const tierBonus = Math.min(34, Math.floor((tier - 1) * 1.8));
    const rageBonus = enraged ? 6 : 0;
    this.bpm = Math.min(176, baseBpm + tierBonus + rageBonus);
  }

  public startMusicLoop(): void {
    if (this.timerId !== null) return;
    this.musicActive = true;
    if (this.ctx) {
      this.nextNoteTime = this.ctx.currentTime + 0.05;
    }
    this.timerId = window.setInterval(() => this.scheduleMusicStep(), 35);
  }

  public stopMusicLoop(): void {
    this.musicActive = false;
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private scheduleMusicStep(): void {
    if (!this.ctx || !this.masterGain || !this.musicActive || this.isEffectivelyMuted()) return;
    if (this.ctx.state !== 'running') return;

    const secondsPerBeat = 60.0 / this.bpm;
    const stepDuration = secondsPerBeat / 4; // 16th notes

    while (this.nextNoteTime < this.ctx.currentTime + 0.1) {
      this.triggerSequencerNote(this.stepIndex, this.nextNoteTime, stepDuration);
      this.nextNoteTime += stepDuration;
      this.stepIndex = (this.stepIndex + 1) % 16;
    }
  }

  private triggerSequencerNote(step: number, time: number, dur: number): void {
    if (!this.ctx || !this.masterGain) return;

    // Kick on 0, 4, 8, 12
    if (step % 4 === 0) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(115, time);
      osc.frequency.exponentialRampToValueAtTime(36, time + 0.11);
      gain.gain.setValueAtTime(0.24, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(time);
      osc.stop(time + 0.13);
    }

    // Driving Cyberpunk Bassline (D minor / F / G / A# progression)
    const bassFreqsTier1 = [73.42, 73.42, 146.83, 73.42, 87.31, 87.31, 110.0, 98.0];
    const bassFreqsOverload = [73.42, 146.83, 110.0, 146.83, 116.54, 174.61, 130.81, 164.81];
    const pattern = this.intensityTier >= 2 ? bassFreqsOverload : bassFreqsTier1;

    if (step % 2 === 0 || this.intensityTier === 3) {
      const freq = pattern[Math.floor(step / 2) % pattern.length];
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = this.intensityTier >= 2 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, time);

      filter.type = 'lowpass';
      const cutoff = this.intensityTier === 3 ? 1100 : this.intensityTier === 2 ? 750 : 480;
      filter.frequency.setValueAtTime(cutoff, time);
      filter.frequency.exponentialRampToValueAtTime(160, time + dur * 0.9);

      gain.gain.setValueAtTime(0.11, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + dur * 0.92);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(time);
      osc.stop(time + dur * 0.95);
    }

    // Synth Lead Arpeggio on Overload Tier 2 & 3
    if (this.intensityTier >= 2 && (step % 3 === 0 || (this.intensityTier === 3 && step % 2 === 1))) {
      const arpNotes = [587.33, 698.46, 880.0, 1046.5, 880.0, 698.46];
      const note = arpNotes[step % arpNotes.length];
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(note, time);
      gain.gain.setValueAtTime(0.035, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + dur * 0.7);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(time);
      osc.stop(time + dur * 0.75);
    }
  }

  /**
   * Звук установки бомбы и тиканья фитиля (progress: 0..1)
   */
  public playFuseTick(progress: number = 0): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    const baseFreq = 520 + progress * 620;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.35, now + 0.045);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  /**
   * Басовый грохот взрыва + электрический треск (20 уровней: Ур. 19 Чёрная Молния, Ур. 20 Астральный Шторм)
   */
  public playExplosion(tier: number): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;
    const isAstral = tier >= 20;
    const isBlack = tier === 19;
    const isHeavy = tier >= 14;

    // 1. Sub-bass punch
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    const startFreq = isAstral ? 215 : isBlack ? 195 : isHeavy ? 160 : 118 + tier * 2.5;
    const endFreq = isAstral || isBlack ? 18 : 24;
    const dur = isAstral ? 0.72 : isBlack ? 0.66 : isHeavy ? 0.5 : 0.35 + tier * 0.008;
    sub.frequency.setValueAtTime(startFreq, now);
    sub.frequency.exponentialRampToValueAtTime(endFreq, now + dur);

    subGain.gain.setValueAtTime(isAstral || isBlack ? 0.6 : isHeavy ? 0.5 : 0.38, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    sub.connect(subGain);
    subGain.connect(this.masterGain);
    sub.start(now);
    sub.stop(now + dur + 0.02);

    // 2. Noise blast rumble
    if (this.noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(isAstral ? 2800 : isBlack ? 2300 : isHeavy ? 1800 : 1000 + tier * 55, now);
      filter.frequency.exponentialRampToValueAtTime(isBlack ? 85 : 140, now + dur);

      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(isAstral || isBlack ? 0.46 : isHeavy ? 0.38 : 0.28, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.masterGain);
      noise.start(now);
      noise.stop(now + dur);
    }

    // 3. Signature harmonic layer by tier
    if (tier >= 9) {
      this.playElectricZap();
    }
    if (isBlack) {
      this.playDarkLightningSnap();
    } else if (isAstral) {
      this.playAstralSparkle();
    }
  }

  /**
   * Сейсмический гипер-взрыв Царь-Бомбы (каждая 10-я бомба, пробивающая от стены до стены!)
   */
  public playTsarExplosion(): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;

    // 1. Глубочайший сейсмический саб-бас
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(22, now + 0.85);
    subGain.gain.setValueAtTime(0.62, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.88);
    sub.connect(subGain);
    subGain.connect(this.masterGain);
    sub.start(now);
    sub.stop(now + 0.9);

    // 2. Металлический пробойный удар (sawtooth)
    const punch = this.ctx.createOscillator();
    const punchGain = this.ctx.createGain();
    punch.type = 'sawtooth';
    punch.frequency.setValueAtTime(320, now);
    punch.frequency.exponentialRampToValueAtTime(42, now + 0.48);
    punchGain.gain.setValueAtTime(0.32, now);
    punchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    punch.connect(punchGain);
    punchGain.connect(this.masterGain);
    punch.start(now);
    punch.stop(now + 0.52);

    // 3. Широкий грохот ударной волны
    if (this.noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(3200, now);
      filter.frequency.exponentialRampToValueAtTime(75, now + 0.82);

      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.55, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.84);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.masterGain);
      noise.start(now);
      noise.stop(now + 0.86);
    }

    this.playElectricZap();
  }

  /**
   * «Штормовой Апокалипсис» (каждая 50-я бомба): раскат грома Зевса + изящный перелив журчащих молний!
   */
  public playStormApocalypse(): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;

    // 1. Благородный раскат грома Зевса
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(115, now);
    sub.frequency.exponentialRampToValueAtTime(24, now + 1.05);
    subGain.gain.setValueAtTime(0.54, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.08);
    sub.connect(subGain);
    subGain.connect(this.masterGain);
    sub.start(now);
    sub.stop(now + 1.1);

    // 2. Шёлковый грозовой шум (bandpass sweep)
    if (this.noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(1.8, now);
      filter.frequency.setValueAtTime(2800, now);
      filter.frequency.exponentialRampToValueAtTime(320, now + 0.95);
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.38, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.98);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.masterGain);
      noise.start(now);
      noise.stop(now + 1.0);
    }

    // 3. Изящный каскад журчащих хрустальных молний Зевса
    const notes = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98, 2093.0];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const t = now + idx * 0.055;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, t + 0.14);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  /**
   * Мягкое журчащее потрескивание бегущей молнии Зевса при затекании в закоулки
   */
  public playZeusBabble(): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;
    const baseFreq = 920 + Math.random() * 980;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * (0.72 + Math.random() * 0.65), now + 0.085);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  /**
   * Низкий резонансный треск Чёрной Молнии (Уровень 19)
   */
  public playDarkLightningSnap(): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const offset = 0.05 + i * 0.075;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(420 + i * 160, now + offset);
      osc.frequency.exponentialRampToValueAtTime(52, now + offset + 0.14);
      gain.gain.setValueAtTime(0.22, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.15);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.16);
    }
  }

  /**
   * Искрящийся кристально-астральный перелив переплетающихся молний (Уровень 20)
   */
  public playAstralSparkle(): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;
    const freqs = [987.77, 1318.51, 1567.98, 2093.0];
    freqs.forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const t = now + idx * 0.035;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.25, t + 0.16);
      gain.gain.setValueAtTime(0.13, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.19);
    });
  }

  /**
   * Восходящая фанфара при открытии нового уровня эволюции бомб (1..20)
   */
  public playTierUpFanfare(tier: number): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;
    const pitchBoost = 1 + Math.min(tier, 20) * 0.025;
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((base, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const t = now + idx * 0.055;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(base * pitchBoost, t);
      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.23);
    });
  }

  /**
   * Звонкий кристальный звук подбора Кристалла Энергии
   */
  public playEnergyChime(streak: number = 1): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    const f = 760 + Math.min(streak, 8) * 85;
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.exponentialRampToValueAtTime(f * 1.45, now + 0.1);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  /**
   * Звук тарана разрушаемого блока (1-й удар, 2-й треск, 3-й пролом!)
   */
  public playBlockRam(hitNumber: number): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    if (hitNumber >= 3) {
      // Мощный пролом блока на 3-м ударе
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.22);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.25);

      if (this.noiseBuffer) {
        const noise = this.ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(900, now);
        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.28, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(this.masterGain);
        noise.start(now);
        noise.stop(now + 0.21);
      }
    } else {
      // Упругий удар-треск (1/3 и 2/3)
      osc.type = 'triangle';
      const base = hitNumber === 2 ? 260 : 190;
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(65, now + 0.11);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.13);
    }
  }

  /**
   * Звук активации фазового прохода сквозь стены (10 сек)
   */
  public playPhaseWall(): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;
    const freqs = [330, 495, 660, 990];
    freqs.forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.05;
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.4, t + 0.22);
      gain.gain.setValueAtTime(0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.25);
    });
  }

  /**
   * Высокочастотный электрический разряд дуги Теслы
   */
  public playElectricZap(): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const offset = i * 0.045;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1400 + Math.random() * 900, now + offset);
      osc.frequency.exponentialRampToValueAtTime(320 + Math.random() * 200, now + offset + 0.06);

      gain.gain.setValueAtTime(0.16, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.065);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.07);
    }
  }

  /**
   * Звонкий аккорд подбора бонуса
   */
  public playPowerup(isElementOrShield: boolean = false): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;
    const notes = isElementOrShield ? [523.25, 659.25, 783.99, 1046.5, 1318.5] : [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.045;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }

  /**
   * Звук уничтожения врага
   */
  public playEnemyEliminated(): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.16);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  /**
   * Звук открытия или входа в квантовый портал
   */
  public playPortalWarp(): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(960, now + 0.35);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  /**
   * Звук отражения удара Энергощитом или поражения
   */
  public playShieldBreakOrHit(isGameOver: boolean): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    if (isGameOver) {
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.linearRampToValueAtTime(75, now + 0.48);
      gain.gain.setValueAtTime(0.26, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.52);
    } else {
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.22);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.25);
    }
  }

  /**
   * Устрашающий рёв босса (появление и призыв 3 уродцев каждые 30 сек)
   */
  public playBossRoar(): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc2.type = 'square';
    osc.frequency.setValueAtTime(128, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.55);
    osc2.frequency.setValueAtTime(134, now);
    osc2.frequency.exponentialRampToValueAtTime(48, now + 0.55);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(720, now);
    filter.frequency.exponentialRampToValueAtTime(190, now + 0.55);

    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.6);
    osc2.stop(now + 0.6);
  }

  /**
   * Тяжёлый удар взрывом по боссу
   */
  public playBossHit(): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(64, now + 0.18);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  /**
   * Эпичный звук уничтожения босса
   */
  public playBossDefeated(): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;
    const chord = [261.63, 329.63, 392.0, 523.25, 659.25];
    chord.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const t = now + idx * 0.065;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  /**
   * Квантовый Рывок (Quantum Dash): реактивный форсажный рёв турбины + сверхзвуковой хлопок!
   */
  public playQuantumDash(): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;

    // 1. Разгон реактивной турбины (sawtooth + triangle)
    const turbine = this.ctx.createOscillator();
    const tGain = this.ctx.createGain();
    turbine.type = 'sawtooth';
    turbine.frequency.setValueAtTime(180, now);
    turbine.frequency.exponentialRampToValueAtTime(980, now + 0.12);
    turbine.frequency.exponentialRampToValueAtTime(360, now + 0.34);
    tGain.gain.setValueAtTime(0.18, now);
    tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    turbine.connect(tGain);
    tGain.connect(this.masterGain);
    turbine.start(now);
    turbine.stop(now + 0.38);

    // 2. Сверхзвуковой импульс сопла
    const pulse = this.ctx.createOscillator();
    const pGain = this.ctx.createGain();
    pulse.type = 'sine';
    pulse.frequency.setValueAtTime(420, now);
    pulse.frequency.exponentialRampToValueAtTime(1480, now + 0.14);
    pGain.gain.setValueAtTime(0.22, now);
    pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    pulse.connect(pGain);
    pGain.connect(this.masterGain);
    pulse.start(now);
    pulse.stop(now + 0.22);

    // 3. Реактивный шлейф горящего выхлопа (широкий шум форсажа)
    if (this.noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(0.9, now);
      filter.frequency.setValueAtTime(2600, now);
      filter.frequency.exponentialRampToValueAtTime(320, now + 0.34);
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.32, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.masterGain);
      noise.start(now);
      noise.stop(now + 0.38);
    }
  }

  /**
   * Залп бомбы-ракетницы: свистящий старт 4 реактивных ракет!
   */
  public playRocketLaunch(): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;

    for (let i = 0; i < 2; i++) {
      const t = now + i * 0.045;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(340 + i * 110, t);
      osc.frequency.exponentialRampToValueAtTime(1250 + i * 180, t + 0.22);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.26);
    }

    if (this.noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(1200, now);
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.26, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.masterGain);
      noise.start(now);
      noise.stop(now + 0.34);
    }
  }

  /**
   * Активация Алтаря Стихий на карте
   */
  public playShrineBlessing(): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1567.98];
    notes.forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const t = now + idx * 0.045;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.17, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  /**
   * Детонация реакторной бочки на карте
   */
  public playBarrelBlast(): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(175, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.38);
    gain.gain.setValueAtTime(0.36, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.42);
  }

  /**
   * Нарастающий питч звука при серии результативных подрывов / убийств (+1 полутон за шаг серии)
   */
  public playComboHit(streak: number = 1): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;
    const semitones = Math.min(12, Math.max(0, streak - 1));
    const baseFreq = 392 * Math.pow(2, semitones / 12);
    const notes = [baseFreq, baseFreq * 1.25, baseFreq * 1.5];
    notes.forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const t = now + idx * 0.032;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx === 2 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }

  /**
   * Упругий звук пинка бомбы
   */
  public playBombKick(): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.06);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.14);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  /**
   * Шипение сгорания лута на полу при попадании в чужой или свой взрыв
   */
  public playLootBurn(): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.22);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.25);

    if (this.noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(1800, now);
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.2, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.masterGain);
      noise.start(now);
      noise.stop(now + 0.23);
    }
  }

  /**
   * Предупреждающий сигнал телеграфа атаки босса / элитного врага
   */
  public playTelegraphWarn(): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(960, now + 0.12);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  /**
   * Звонкий срыв телеграфируемой атаки (Контр-оглушение / Stagger)
   */
  public playStaggerBreak(): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;
    const freqs = [587.33, 880, 1174.66];
    freqs.forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const t = now + idx * 0.035;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.19);
    });
  }

  /**
   * Перемещение через квантовый телепорт арены
   */
  public playTeleportWarp(): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(1240, now + 0.16);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  /**
   * Разряд шоковой плиты-ловушки на арене
   */
  public playTrapPulse(): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.2);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.23);
  }

  /**
   * Включение режима Овердрайва за точную серию
   */
  public playOverdriveStart(): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;
    const notes = [440, 554.37, 659.25, 880, 1108.73, 1318.51];
    notes.forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const t = now + idx * 0.036;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.25);
    });
  }

  /**
   * Выбор роглайт-артефакта между этапами
   */
  public playRelicClaimed(): void {
    if (!this.ctx || !this.masterGain || this.isEffectivelyMuted()) return;
    const now = this.ctx.currentTime;
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const t = now + idx * 0.05;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.19, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.34);
    });
  }
}

export const AudioEngine = new ProceduralAudioEngine();

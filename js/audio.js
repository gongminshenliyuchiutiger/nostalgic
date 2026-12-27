/**
 * Web Audio API 懷舊實體「喀喀」機械音效 ＋ 跨世代多設備持續音樂合成引擎
 * - 內建 4 種實體機械按鍵「喀喀」手感音效（琴鍵互鎖、旋鈕棘輪、微動按鈕、塑膠彈簧）
 * - 支援 15+ 種設備專屬持續循環完整編曲（黑膠、真空管收音機4臺、CD、MP3 5首、電視4頻道、Game Boy、電扇風聲）
 */
class RetroAudioEngine {
  constructor() {
    this.ctx = null;
    this.activeMusicTimer = null;
    this.activeAmbientNodes = [];
    this.fanNodes = null;
    this.currentTrackId = null;
    this.step = 0;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playTone(freq, duration, type = 'sine', gainVal = 0.11, delay = 0, slideTo = null) {
    this.ensureContext();
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, gainVal), now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playNoise(duration, filterFreq = 1200, gainVal = 0.1, delay = 0, q = 1.2) {
    this.ensureContext();
    const sampleRate = this.ctx.sampleRate;
    const length = Math.max(64, Math.floor(sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const now = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(q, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, gainVal), now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
  }

  /**
   * 停止目前播放中的設備專屬音樂（平滑切換用）
   */
  stopDeviceMusic() {
    if (this.activeMusicTimer) {
      clearInterval(this.activeMusicTimer);
      this.activeMusicTimer = null;
    }
    this.activeAmbientNodes.forEach((node) => {
      try {
        if (node.stop) node.stop();
        if (node.disconnect) node.disconnect();
      } catch (_) {
        // 忽略已停止的節點
      }
    });
    this.activeAmbientNodes = [];
    this.currentTrackId = null;
  }

  /**
   * 建立連續循環底噪（用於黑膠炒豆暖底噪、AM 廣播、電視雪花、檢驗圖長音）
   */
  startContinuousNoise(filterFreq, gainVal, type = 'bandpass', q = 1.0) {
    this.ensureContext();
    const sampleRate = this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, sampleRate * 2, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = filterFreq;
    filter.Q.value = q;

    const gain = this.ctx.createGain();
    gain.gain.value = gainVal;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start();
    this.activeAmbientNodes.push(src, filter, gain);
  }

  // =========================================================================
  // ★ 一、超有感實體「喀喀」機械按鍵音效家族 ★
  // =========================================================================

  /** 1. 清脆輕巧微動開關「喀噠」聲（UI按鈕、Game Boy、Nokia、BB Call、MP3、NDS） */
  playUiKaka() {
    this.playNoise(0.022, 3400, 0.09, 0, 1.8);
    this.playTone(1150, 0.018, 'triangle', 0.055, 0, 520);
    this.playTone(720, 0.016, 'sine', 0.04, 0.022, 420);
  }

  /** 2. 厚實老電器琴鍵互鎖「喀—咔！」（古早味鐵殼電風扇 0/1/2/3 琴鍵！） */
  playHeavySwitchKaka() {
    // 第一聲：手指壓下前彈開上一顆琴鍵的「喀」
    this.playNoise(0.032, 2200, 0.16, 0, 1.4);
    this.playTone(340, 0.035, 'square', 0.09, 0, 140);
    // 第二聲：0.045秒後卡榫鎖定位的清脆「咔！」
    this.playNoise(0.028, 3600, 0.14, 0.048, 2.0);
    this.playTone(620, 0.03, 'triangle', 0.12, 0.048, 260);
  }

  /** 3. 老式電視／收音機機械棘輪旋鈕轉一格「喀咚！」 */
  playTvDialClunk() {
    this.playNoise(0.035, 1600, 0.15, 0, 1.2);
    this.playTone(220, 0.045, 'sawtooth', 0.11, 0, 95);
    this.playTone(540, 0.025, 'triangle', 0.07, 0.038, 280);
  }

  /** 4. 塑膠彈簧機關鍵「喀—啪嗒！」（機關鉛筆盒、卡帶門蓋） */
  playPlasticLatchClick() {
    this.playNoise(0.024, 3000, 0.13, 0, 1.8);
    this.playTone(480, 0.04, 'triangle', 0.11, 0, 860);
    this.playNoise(0.03, 2400, 0.12, 0.055, 1.5);
  }

  // =========================================================================
  // ★ 二、各設備專屬「持續循環懷舊音樂」播放引擎 ★
  // =========================================================================

  /** 產生溫暖 AM 真空管收音機帶通濾波音色（450–2600Hz 木箱共鳴感！） */
  playRadioTone(freq, duration, type = 'triangle', gainVal = 0.08, delay = 0) {
    this.ensureContext();
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const bp = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1150, now);
    bp.Q.setValueAtTime(0.85, now);

    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, gainVal), now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(bp);
    bp.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  /** 啟動指定設備的真實懷舊持續音樂 */
  playDeviceMusic(trackId) {
    this.ensureContext();
    this.stopDeviceMusic();
    this.currentTrackId = trackId;
    this.step = 0;

    // 音階頻率對照（G3 ~ C6）
    const N = {
      G2: 98.0, A2: 110.0,
      C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
      C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, Gs4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
      C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, B5: 987.77, C6: 1046.5
    };

    const runSeq = (bpm, wave, bassWave, melody, bass, vol = 0.075, extras = null, isAmRadio = false) => {
      const intervalMs = Math.round((60 / bpm / 2) * 1000);
      const tick = () => {
        const i = this.step % melody.length;
        const note = melody[i];
        const bNote = bass ? bass[i % bass.length] : 0;
        if (note > 0) {
          if (isAmRadio) this.playRadioTone(note, (intervalMs / 1000) * 1.35, wave, vol, 0);
          else this.playTone(note, (intervalMs / 1000) * 1.15, wave, vol, 0);
        }
        if (bNote > 0) {
          if (isAmRadio) this.playRadioTone(bNote, (intervalMs / 1000) * 1.7, bassWave, vol * 0.65, 0);
          else this.playTone(bNote, (intervalMs / 1000) * 1.6, bassWave, vol * 0.72, 0);
        }
        if (extras) extras(this.step, intervalMs);
        this.step++;
      };
      tick();
      this.activeMusicTimer = setInterval(tick, intervalMs);
    };

    switch (trackId) {
      // 【4、5年級 真空管收音機 AM 電臺 1：真正原汁原味臺灣名曲《望春風》（鄧雨賢 1933）！】
      // 獨夜無伴守燈下 (5. 5. 6. 1 2 3 2) / 清風對面吹 (3 5 3 2 1 -) / 十七八歲未出嫁 (2 3 5 5 6 5 3) / 看著少年家 (2 1 6. 5. -)
      case 'tuberadio_0':
        this.startContinuousNoise(1600, 0.016, 'bandpass', 1.4);
        runSeq(
          86, 'triangle', 'sine',
          [
            N.G3, 0, N.G3, N.A3, N.C4, 0, N.D4, 0, N.E4, 0, N.D4, 0, N.E4, N.G4, N.E4, N.D4,
            N.C4, 0, 0, 0, N.D4, 0, N.E4, 0, N.G4, 0, N.G4, N.A4, N.G4, 0, N.E4, 0,
            N.D4, N.C4, N.A3, 0, N.G3, 0, 0, 0, N.A4, 0, N.A4, N.G4, N.E4, 0, N.D4, 0,
            N.C4, N.D4, N.E4, N.G4, N.E4, 0, N.D4, 0, N.C4, 0, 0, 0, 0, 0, 0, 0
          ],
          [
            N.C3, 0, 0, 0, N.G3, 0, 0, 0, N.C3, 0, 0, 0, N.G3, 0, 0, 0,
            N.C3, 0, 0, 0, N.G3, 0, 0, 0, N.C3, 0, 0, 0, N.E3, 0, 0, 0,
            N.F3, 0, 0, 0, N.G3, 0, 0, 0, N.A3, 0, 0, 0, N.E3, 0, 0, 0,
            N.F3, 0, N.G3, 0, N.C3, 0, N.G3, 0, N.C3, 0, 0, 0, 0, 0, 0, 0
          ],
          0.11,
          (step) => {
            if (step % 9 === 0) this.playNoise(0.015, 2800, 0.025, 0, 2.0);
          },
          true
        );
        break;

      // 【AM 電臺 2：真正臺灣經典《雨夜花》（鄧雨賢 1934）懷舊真空管播音！】
      // 雨夜花 (3 3 5) 雨夜花 (6 5 3) 受風雨吹落地 (2 3 5 3 2 1)
      case 'tuberadio_1':
        this.startContinuousNoise(1500, 0.018, 'bandpass', 1.4);
        runSeq(
          78, 'triangle', 'sine',
          [
            N.E4, 0, N.E4, N.G4, N.A4, 0, N.G4, N.E4, N.D4, N.E4, N.G4, N.E4, N.D4, 0, N.C4, 0,
            N.E4, 0, N.G4, 0, N.A4, 0, N.C5, N.A4, N.G4, 0, N.E4, N.D4, N.E4, 0, 0, 0
          ],
          [
            N.A3, 0, 0, 0, N.E3, 0, 0, 0, N.D3, 0, N.G3, 0, N.C3, 0, 0, 0,
            N.A3, 0, 0, 0, N.F3, 0, 0, 0, N.E3, 0, N.G3, 0, N.A3, 0, 0, 0
          ],
          0.1,
          null,
          true
        );
        break;

      case 'tuberadio_2': // 70s 校園民歌木吉他分解和弦（AM 暖色濾波）
        this.startContinuousNoise(1900, 0.012, 'bandpass', 1.5);
        runSeq(
          104, 'triangle', 'sine',
          [N.E4, N.G4, N.C5, N.G4, N.E4, N.G4, N.B4, N.G4, N.D4, N.F4, N.A4, N.F4, N.D4, N.G4, N.B4, N.G4],
          [N.C3, 0, 0, 0, N.E3, 0, 0, 0, N.F3, 0, 0, 0, N.G3, 0, 0, 0],
          0.09, null, true
        );
        break;

      case 'tuberadio_3': // 深夜說書古箏雅樂（AM 暖色濾波）
        this.startContinuousNoise(1700, 0.014, 'bandpass', 1.8);
        runSeq(
          76, 'triangle', 'sine',
          [N.D5, 0, N.C5, N.A4, N.G4, 0, N.A4, 0, N.C5, 0, N.D5, N.E5, N.D5, 0, 0, 0],
          [N.D3, 0, 0, 0, N.G3, 0, 0, 0, N.A3, 0, 0, 0, N.D3, 0, 0, 0],
          0.095, null, true
        );
        break;

      // 【4–6年級 黑膠唱片留聲電唱機：《四季紅／懷舊老歌》溫暖 3/4 華爾滋＋炒豆劈啪暖底噪！】
      case 'turntable':
        this.startContinuousNoise(3400, 0.01, 'highpass', 0.8);
        runSeq(
          92, 'sine', 'triangle',
          [N.G4, 0, N.A4, N.C5, 0, N.A4, N.G4, 0, N.E4, N.D4, 0, 0,
           N.E4, 0, N.G4, N.A4, 0, N.G4, N.E4, 0, N.D4, N.C4, 0, 0],
          [N.C3, 0, N.G3, 0, N.G3, 0, N.A3, 0, N.E3, 0, N.E3, 0,
           N.F3, 0, N.C4, 0, N.C4, 0, N.G3, 0, N.D3, 0, N.C3, 0],
          0.082,
          (step) => {
            if (step % 4 === 0) this.playNoise(0.008, 4800, 0.036, Math.random() * 0.15, 2.5);
          }
        );
        break;

      // 【7–8年級 CD 隨身聽 Discman：2003 畢業精選清澈 R&B 鋼琴抒情曲】
      case 'cdplayer':
        runSeq(
          106, 'triangle', 'sine',
          [N.G4, N.A4, N.C5, 0, N.E5, N.D5, N.C5, N.A4, N.G4, 0, N.E4, N.G4, N.A4, 0, 0, 0,
           N.F4, N.A4, N.C5, 0, N.D5, N.C5, N.B4, N.G4, N.C5, 0, N.G4, 0, N.C5, 0, 0, 0],
          [N.C3, 0, 0, N.G3, N.E3, 0, 0, N.B3, N.A3, 0, 0, N.E3, N.F3, 0, 0, N.C3],
          0.075,
          (step) => {
            // 輕快防震清脆 Hi-Hat 節奏
            if (step % 2 === 0) this.playNoise(0.02, 7500, 0.025, 0, 2.0);
          }
        );
        break;

      // 【7–8年級 MP3 隨身聽 5 首經典千禧曲目各自專屬編曲】
      case 'mp3_0': // 01. 雙截棍.mp3 — 中國風嘻哈快節拍！
        runSeq(
          132, 'sawtooth', 'triangle',
          [N.E5, N.E5, N.G5, N.E5, N.D5, N.C5, N.A4, 0, N.C5, N.D5, N.E5, N.G5, N.E5, 0, N.D5, 0],
          [N.A3, 0, N.A3, 0, N.G3, 0, N.E3, 0, N.F3, 0, N.G3, 0, N.A3, 0, N.E3, 0],
          0.055,
          (step) => {
            if (step % 4 === 0) this.playTone(95, 0.09, 'sine', 0.14, 0, 42);
            if (step % 4 === 2) this.playNoise(0.06, 2400, 0.07, 0);
          }
        );
        break;

      case 'mp3_1': // 02. 遇見.mp3 — 清新透明鋼琴進行
        runSeq(
          94, 'sine', 'triangle',
          [N.G4, N.C5, N.B4, N.A4, N.G4, N.E4, N.F4, N.G4, N.A4, N.G4, N.F4, N.E4, N.D4, 0, N.G4, 0],
          [N.C3, 0, N.B3, 0, N.A3, 0, N.G3, 0, N.F3, 0, N.E3, 0, N.D3, 0, N.G3, 0],
          0.078
        );
        break;

      case 'mp3_2': // 03. 勇氣.mp3 — 溫暖流行抒情旋律
        runSeq(
          98, 'triangle', 'sine',
          [N.E4, N.G4, N.A4, N.C5, N.D5, N.C5, N.B4, N.G4, N.A4, N.G4, N.E4, N.D4, N.C4, 0, N.E4, 0],
          [N.C3, 0, 0, 0, N.G3, 0, 0, 0, N.A3, 0, 0, 0, N.F3, 0, N.G3, 0],
          0.078
        );
        break;

      case 'mp3_3': // 04. 溫柔.mp3 — 熱血樂團吉他節奏
        runSeq(
          118, 'sawtooth', 'triangle',
          [N.G4, N.G4, N.A4, N.B4, N.D5, 0, N.C5, N.B4, N.A4, N.G4, N.E4, N.G4, N.A4, 0, 0, 0],
          [N.G3, N.G3, N.D3, N.D3, N.E3, N.E3, N.B3, N.B3, N.C3, N.C3, N.G3, N.G3, N.D3, N.D3, N.D3, 0],
          0.048,
          (step) => {
            if (step % 4 === 0) this.playTone(105, 0.08, 'sine', 0.12, 0, 46);
            if (step % 4 === 2) this.playNoise(0.05, 3200, 0.06, 0);
          }
        );
        break;

      case 'mp3_4': // 05. 十年.mp3 — 深情低音鋼琴抒情
        runSeq(
          82, 'sine', 'sine',
          [N.A4, N.G4, N.E4, 0, N.G4, N.F4, N.D4, 0, N.E4, N.D4, N.C4, N.E4, N.G4, 0, N.D4, 0],
          [N.A3, 0, 0, 0, N.F3, 0, 0, 0, N.C3, 0, 0, 0, N.G3, 0, 0, 0],
          0.08
        );
        break;

      // 【CRT 電視各頻道專屬音軌！】
      case 'tv_0': { // CH-03 老三臺檢驗圖經典柔和 1000Hz 測試長音
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 1000;
        gain.gain.value = 0.016; // 溫和不刺耳
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        this.activeAmbientNodes.push(osc, gain);
        break;
      }

      case 'tv_1': // CH-08 紅白機 8-bit 經典冒險 BGM！
        runSeq(
          144, 'square', 'triangle',
          [N.E5, N.E5, 0, N.E5, 0, N.C5, N.E5, 0, N.G5, 0, 0, 0, N.G4, 0, 0, 0,
           N.C5, 0, 0, N.G4, 0, 0, N.E4, 0, 0, N.A4, 0, N.B4, 0, N.Bb4, N.A4, 0],
          [N.C3, 0, N.G3, 0, N.C3, 0, N.G3, 0, N.G3, 0, N.D3, 0, N.G3, 0, 0, 0],
          0.052
        );
        break;

      case 'tv_2': // VIDEO-1 1995 灌籃高手熱血動畫搖滾 Riff！
        runSeq(
          138, 'sawtooth', 'triangle',
          [N.E5, 0, N.D5, N.E5, N.G5, 0, N.E5, N.D5, N.C5, N.D5, N.E5, 0, N.B4, 0, N.A4, 0,
           N.C5, 0, N.D5, N.E5, N.G5, 0, N.A5, N.G5, N.E5, 0, N.D5, 0, N.E5, 0, 0, 0],
          [N.E3, N.E3, N.E3, 0, N.G3, N.G3, N.D3, 0, N.C3, N.C3, N.G3, 0, N.B3, N.B3, N.E3, 0],
          0.052,
          (step) => {
            if (step % 4 === 0) this.playTone(100, 0.08, 'sine', 0.13, 0, 44);
            if (step % 4 === 2) this.playNoise(0.055, 2800, 0.065, 0);
          }
        );
        break;

      case 'tv_3': // 深夜無訊號真實連續雪花白噪音！
        this.startContinuousNoise(2200, 0.045, 'bandpass', 0.65);
        break;

      // 【Game Boy 俄羅斯方塊 Korobeiniki 經典 8-bit 旋律循環！】
      case 'gameboy':
        runSeq(
          136, 'square', 'triangle',
          [N.E5, 0, N.B4, N.C5, N.D5, 0, N.C5, N.B4, N.A4, 0, N.A4, N.C5, N.E5, 0, N.D5, N.C5,
           N.B4, 0, N.B4, N.C5, N.D5, 0, N.E5, 0, N.C5, 0, N.A4, 0, N.A4, 0, 0, 0],
          [N.E3, N.E4, N.E3, N.E4, N.A3, N.A4, N.A3, N.A4, N.G3, N.G4, N.G3, N.G4, N.A3, N.E3, N.A3, 0],
          0.05
        );
        break;

      // 【大廳溫馨 90s Lo-Fi 背景音樂】
      case 'lofi':
      default: {
        const chords = [
          [349.23, 440.0, 523.25, 659.25],
          [329.63, 392.0, 493.88, 587.33],
          [293.66, 349.23, 440.0, 523.25],
          [261.63, 329.63, 392.0, 493.88]
        ];
        const playBar = () => {
          const chord = chords[this.step % chords.length];
          chord.forEach((freq, idx) => this.playTone(freq, 1.45, 'triangle', 0.042, idx * 0.06));
          this.playTone(chord[0] / 2, 1.5, 'sine', 0.065, 0);
          this.step++;
        };
        playBar();
        this.activeMusicTimer = setInterval(playBar, 1700);
        break;
      }
    }
  }

  /**
   * 獨立控制的古早味電風扇柔和運轉低頻風聲（0:關, 1:弱, 2:中, 3:強）
   */
  setFanLevelAudio(level) {
    this.ensureContext();
    if (this.fanNodes) {
      this.fanNodes.forEach((n) => {
        try {
          if (n.stop) n.stop();
          if (n.disconnect) n.disconnect();
        } catch (_) {}
      });
      this.fanNodes = null;
    }
    if (level <= 0) return;

    const sampleRate = this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, sampleRate * 2, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 180 + level * 110;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.012 * level;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start();
    this.fanNodes = [src, filter, gain];
  }

  // =========================================================================
  // ★ 三、各物件專屬單發事件音效 ★
  // =========================================================================
  playRiceCookerPress() {
    this.playHeavySwitchKaka();
    this.playNoise(1.4, 1800, 0.055, 0.12);
  }
  playRiceCookerPop() {
    this.playTone(320, 0.05, 'triangle', 0.2, 0, 740);
    this.playTone(860, 0.14, 'sine', 0.14, 0.03, 520);
  }
  playTubeRadioTune(stationIdx) {
    this.playTvDialClunk();
    // 經典老式 AM 收音機「沙沙—咻嗚—」調頻外差嘯叫聲！
    this.playNoise(0.36, 2200, 0.11, 0.03, 1.1);
    this.playTone(1800, 0.24, 'sine', 0.045, 0.05, 620);
    this.playTone(720, 0.14, 'sine', 0.035, 0.24, 1450);
    setTimeout(() => {
      if (stationIdx >= 0 && stationIdx < 4) {
        this.playDeviceMusic(`tuberadio_${stationIdx}`);
      }
    }, 340);
  }
  playThermosCork() {
    this.playTone(210, 0.08, 'sine', 0.2, 0, 620);
    this.playNoise(0.75, 2900, 0.05, 0.1);
  }
  playWoodTopSpin() {
    this.playNoise(0.22, 1600, 0.11, 0);
    this.playTone(180, 0.9, 'triangle', 0.075, 0.12, 340);
  }
  playRotaryDial() {
    for (let i = 0; i < 7; i++) {
      this.playTone(900 + (i % 2) * 140, 0.022, 'square', 0.055, i * 0.065);
    }
    for (let r = 0; r < 6; r++) {
      this.playTone(1760, 0.04, 'sine', 0.07, 0.55 + r * 0.07);
      this.playTone(2093, 0.04, 'sine', 0.06, 0.58 + r * 0.07);
    }
  }
  playVinylPlay() {
    this.playUiKaka();
    this.playDeviceMusic('turntable');
  }
  playFanSwitch(level) {
    this.playHeavySwitchKaka();
    this.setFanLevelAudio(level);
  }
  playPinballLaunch() {
    this.playTone(180, 0.14, 'sawtooth', 0.1, 0, 440);
    const dings = [1200, 1560, 1380, 1840, 1480, 2100];
    dings.forEach((f, i) => this.playTone(f, 0.07, 'sine', 0.07, 0.16 + i * 0.13));
  }
  playVhsRewind() {
    this.playPlasticLatchClick();
    this.playTone(220, 0.75, 'sawtooth', 0.05, 0.06, 560);
    this.playTone(560, 0.25, 'triangle', 0.04, 0.82, 180);
  }
  playVhsEject() {
    this.playPlasticLatchClick();
  }
  playPencilWind() {
    for (let i = 0; i < 7; i++) {
      this.playTone(320 + (i % 2) * 65, 0.05, 'triangle', 0.065, i * 0.1);
      this.playNoise(0.055, 2200, 0.032, i * 0.1);
    }
  }
  playTvSwitch(channel) {
    this.playTvDialClunk();
    if (channel === 4) {
      // CRT 關機高壓消逝聲
      this.stopDeviceMusic();
      this.playTone(3800, 0.18, 'sine', 0.045, 0.02, 240);
    } else {
      this.playDeviceMusic(`tv_${channel}`);
    }
  }
  playCdSpin(isPlaying) {
    this.playPlasticLatchClick();
    if (isPlaying) {
      this.playTone(260, 0.35, 'sine', 0.04, 0.05, 780);
      setTimeout(() => this.playDeviceMusic('cdplayer'), 300);
    } else {
      this.stopDeviceMusic();
    }
  }
  playMp3Track(idx) {
    this.playUiKaka();
    this.playDeviceMusic(`mp3_${idx % 5}`);
  }
  playFloppyClick() {
    this.playNoise(0.025, 3200, 0.12, 0, 1.5);
    this.playTone(560, 0.04, 'triangle', 0.14, 0);
    this.playTone(960, 0.05, 'square', 0.06, 0.04);
  }
  /** 5. 復古 IBM 機械鍵盤清脆「喀答！」打字聲 */
  playMechanicalKey(pitchShift = 0) {
    this.playNoise(0.02, 3200 + pitchShift * 180, 0.14, 0, 1.8);
    this.playTone(460 + pitchShift * 25, 0.022, 'triangle', 0.1, 0, 220);
    this.playTone(1280 + pitchShift * 40, 0.014, 'square', 0.04, 0.015, 760);
  }

  /** 6. ★ 經典 3.5 秒完整 56K 撥接網路握手交響曲 (Dial Tone -> DTMF -> Answer -> V.90 嘎滋聲!) ★ */
  playDialupModem() {
    this.ensureContext();
    // Phase 1 (0.00 - 0.35s): 電話撥號長音 Dial Tone (350Hz + 440Hz)
    this.playTone(350, 0.34, 'sine', 0.055, 0);
    this.playTone(440, 0.34, 'sine', 0.055, 0);

    // Phase 2 (0.38 - 1.15s): 7 碼 DTMF 雙音多頻撥號（412-5678）
    const dtmf = [
      [770, 1209], [697, 1209], [697, 1336],
      [770, 1336], [770, 1477], [852, 1209], [852, 1336]
    ];
    dtmf.forEach(([f1, f2], i) => {
      const t = 0.38 + i * 0.105;
      this.playTone(f1, 0.075, 'sine', 0.06, t);
      this.playTone(f2, 0.075, 'sine', 0.06, t);
    });

    // Phase 3 (1.28 - 1.88s): 2100Hz 對方數據機應答尖音
    this.playTone(2100, 0.56, 'sine', 0.05, 1.28);
    this.playTone(1300, 0.12, 'square', 0.035, 1.86);
    this.playTone(2225, 0.12, 'square', 0.035, 1.98);

    // Phase 4 (2.12 - 3.35s): 經典 V.90 「嗶啵—嘎滋嘎滋—嗡嗚嗚—沙————！」握手調變聲！
    const handshakes = [
      [1200, 0.12, 'sawtooth', 0.045, 2.12, 2400],
      [2400, 0.14, 'square', 0.04, 2.24, 980],
      [1650, 0.16, 'sawtooth', 0.045, 2.38, 1950],
      [980, 0.14, 'square', 0.04, 2.54, 1850]
    ];
    handshakes.forEach(([f, d, w, g, del, sl]) => this.playTone(f, d, w, g, del, sl));
    this.playNoise(0.55, 1850, 0.085, 2.52, 0.9);
    this.playNoise(0.45, 2900, 0.065, 2.88, 1.3);
  }
  playMsnDing() {
    this.playTone(880, 0.12, 'triangle', 0.1, 0);
    this.playTone(1318.5, 0.22, 'triangle', 0.1, 0.1);
  }
  /** 經典 MSN Messenger 上線「登楞—登」三音和弦提示音＋來電震動嗡嗡聲 */
  playMsnOnlineAndNudge() {
    this.playUiKaka();
    // MSN 上線三音叮咚（C5 -> E5 -> G5 清脆木琴風）
    this.playTone(523.25, 0.11, 'triangle', 0.09, 0.04);
    this.playTone(659.25, 0.11, 'triangle', 0.09, 0.14);
    this.playTone(783.99, 0.26, 'sine', 0.11, 0.24);
    // 0.6秒後接一個經典 MSN「來電震動」低頻嗡嗡雙震！
    this.playTone(125, 0.16, 'sawtooth', 0.07, 0.62, 165);
    this.playTone(135, 0.18, 'sawtooth', 0.07, 0.82, 110);
  }
  playPagerBeep() {
    this.playUiKaka();
    this.playTone(2250, 0.08, 'square', 0.08, 0.03);
    this.playTone(2250, 0.08, 'square', 0.08, 0.15);
    this.playTone(2650, 0.14, 'square', 0.08, 0.29);
  }
  playNokiaRing() {
    this.playUiKaka();
    // 完整 13 音符經典 Nokia 大華爾滋單音鈴聲！
    const seq = [
      [1318.5, 0.1], [1174.7, 0.1], [739.99, 0.19], [830.61, 0.19],
      [1108.7, 0.1], [987.77, 0.1], [587.33, 0.19], [659.25, 0.19],
      [987.77, 0.1], [880.0, 0.1], [554.37, 0.19], [659.25, 0.19], [880.0, 0.36]
    ];
    let t = 0.04;
    seq.forEach(([f, d]) => {
      this.playTone(f, d, 'square', 0.055, t);
      t += d + 0.015;
    });
  }
  playMouseTwist() {
    this.playPlasticLatchClick();
  }
  playBlowCartridge() {
    this.playNoise(0.38, 950, 0.14, 0);
    this.playNoise(0.35, 1150, 0.12, 0.42);
  }
  playGameboyBlip() {
    this.playUiKaka();
    this.playTone(987.77, 0.07, 'square', 0.08, 0.02);
    this.playTone(1318.51, 0.16, 'square', 0.08, 0.09);
    if (this.currentTrackId !== 'gameboy') {
      setTimeout(() => this.playDeviceMusic('gameboy'), 240);
    }
  }
  playGbMove() {
    this.playTone(620, 0.028, 'square', 0.055, 0, 740);
  }
  playGbRotate() {
    this.playTone(540, 0.04, 'square', 0.065, 0, 920);
    this.playTone(920, 0.045, 'square', 0.055, 0.035, 1180);
  }
  playGbDrop() {
    this.playTone(230, 0.065, 'triangle', 0.12, 0, 95);
    this.playNoise(0.028, 950, 0.08, 0, 1.5);
  }
  playGbLineClear(count = 1) {
    const seq = count >= 4
      ? [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98]
      : [587.33, 783.99, 1046.5, 1318.51];
    seq.forEach((f, i) => this.playTone(f, 0.085, 'square', 0.075, i * 0.055));
  }
  playGbGameOver() {
    const seq = [493.88, 440, 392, 329.63, 246.94];
    seq.forEach((f, i) => this.playTone(f, 0.16, 'sawtooth', 0.07, i * 0.11));
  }
  playSnakeEat() {
    this.playTone(1046.5, 0.055, 'square', 0.07, 0);
    this.playTone(1567.98, 0.095, 'square', 0.07, 0.055);
  }
  playTamagotchi() {
    this.playUiKaka();
    this.playTone(2800, 0.06, 'square', 0.06, 0.02);
    this.playTone(3400, 0.08, 'square', 0.06, 0.11);
    this.playTone(3100, 0.08, 'square', 0.06, 0.21);
  }
  playBeybladeLaunch() {
    for (let i = 0; i < 8; i++) this.playTone(300 + i * 70, 0.03, 'sawtooth', 0.07, i * 0.035);
    this.playTone(620, 0.7, 'triangle', 0.06, 0.3, 380);
  }
  playCardFlip() {
    this.playNoise(0.08, 2800, 0.08, 0);
    this.playTone(587.33, 0.12, 'triangle', 0.09, 0.06);
    this.playTone(880, 0.14, 'triangle', 0.09, 0.14);
    this.playTone(1174.66, 0.25, 'sine', 0.1, 0.22);
  }
  playRamunePop() {
    this.playTone(240, 0.07, 'sine', 0.18, 0, 760);
    this.playNoise(0.65, 4200, 0.09, 0.08);
  }
  playPencilBoxPop() {
    this.playPlasticLatchClick();
  }
  playChuoPoke() {
    // 雙層薄紙手指戳破「啵—唰撕！」真實紙張破裂聲＋開獎叮噹
    this.playNoise(0.06, 2600, 0.2, 0, 1.2);
    this.playNoise(0.14, 1550, 0.16, 0.045, 0.9);
    this.playTone(220, 0.05, 'triangle', 0.13, 0, 95);
    this.playTone(587.33, 0.09, 'triangle', 0.085, 0.13);
    this.playTone(880, 0.16, 'triangle', 0.095, 0.21);
  }
  playNdsOpen() {
    this.playPlasticLatchClick();
    this.playTone(659.25, 0.14, 'sine', 0.09, 0.04);
    this.playTone(1318.5, 0.32, 'triangle', 0.09, 0.13);
  }
  playSpinnerWhir() {
    this.playNoise(0.75, 2600, 0.045, 0);
    this.playTone(420, 0.6, 'sine', 0.03, 0, 680);
  }
  playPhoneUnlock() {
    this.playUiKaka();
    this.playTone(920, 0.04, 'triangle', 0.12, 0.02);
    this.playTone(1480, 0.06, 'sine', 0.11, 0.065);
  }
  playMini4wdMotor() {
    this.playHeavySwitchKaka();
    this.playTone(260, 0.85, 'sawtooth', 0.055, 0.05, 1280);
    this.playTone(520, 0.85, 'triangle', 0.04, 0.05, 1800);
  }
  playVictoryFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => this.playTone(f, 0.22, 'triangle', 0.11, i * 0.12));
  }

  // ===== 新增 20 件經典藏品專屬擬真音效 =====
  playPs1Boot() {
    this.playUiKaka();
    // 神聖空靈的 PS1 開機漸強交響和弦（D-F#-A-C# 復古合成PAD）
    const pad = [146.83, 220, 293.66, 369.99, 440, 587.33];
    pad.forEach((f, i) => this.playTone(f, 1.8, 'triangle', 0.045, 0.06 + i * 0.05));
    [554.37, 739.99, 880].forEach((f, i) => this.playTone(f, 1.3, 'sine', 0.04, 0.85 + i * 0.08));
  }
  playCameraShutter() {
    this.playNoise(0.035, 3400, 0.18, 0, 1.5);
    this.playTone(900, 0.025, 'square', 0.08, 0, 240);
    // 馬達過片 / 吐出相紙聲
    this.playTone(220, 0.45, 'sawtooth', 0.04, 0.08, 320);
  }
  playAlarmBell() {
    for (let i = 0; i < 10; i++) {
      this.playTone(1950, 0.038, 'square', 0.065, i * 0.06);
      this.playTone(2480, 0.038, 'sine', 0.06, i * 0.06 + 0.025);
    }
  }
  playAbacusClack() {
    for (let i = 0; i < 6; i++) {
      this.playNoise(0.018, 2800 + i * 180, 0.13, i * 0.055, 2.2);
      this.playTone(680 + i * 90, 0.022, 'triangle', 0.09, i * 0.055, 360);
    }
  }
  playCorrectionShake() {
    // 搖搖立可白內部小鋼珠經典「喀啦喀啦喀啦」聲！
    for (let i = 0; i < 8; i++) {
      this.playNoise(0.02, 4600, 0.14, i * 0.075, 2.8);
      this.playTone(1850 + (i % 2) * 380, 0.018, 'triangle', 0.08, i * 0.075);
    }
  }
  playIpodWheelClick() {
    // iPod Classic 轉盤招牌「嗒、嗒、嗒、嗒」清脆鍵盤音＋輕快流行旋律
    for (let i = 0; i < 6; i++) {
      this.playNoise(0.01, 4200, 0.12, i * 0.06, 3.0);
      this.playTone(1600, 0.012, 'sine', 0.06, i * 0.06);
    }
    setTimeout(() => this.playDeviceMusic('cdplayer'), 400);
  }
  playRubikTurn() {
    this.playNoise(0.04, 1900, 0.15, 0, 1.6);
    this.playTone(340, 0.05, 'triangle', 0.11, 0, 520);
  }
  playSprayMist() {
    this.playNoise(0.32, 5200, 0.12, 0, 0.9);
  }
  playDiceRoll() {
    for (let i = 0; i < 5; i++) {
      this.playNoise(0.02, 2600, 0.12, i * 0.085, 2.0);
      this.playTone(480 + (i % 3) * 140, 0.025, 'triangle', 0.09, i * 0.085);
    }
  }
  playBagCrinkle() {
    this.playNoise(0.16, 3600, 0.13, 0, 1.1);
    this.playNoise(0.14, 4200, 0.1, 0.14, 1.2);
  }
  playSharpenerCrank() {
    for (let i = 0; i < 7; i++) {
      this.playNoise(0.05, 1600, 0.1, i * 0.09, 1.4);
      this.playTone(260 + (i % 2) * 45, 0.06, 'sawtooth', 0.05, i * 0.09);
    }
  }
  playFrogHop() {
    for (let i = 0; i < 3; i++) {
      this.playTone(240, 0.05, 'square', 0.08, i * 0.2, 520);
      this.playNoise(0.025, 2800, 0.12, i * 0.2 + 0.08, 1.8);
    }
  }

  /**
   * 頂部「音樂」按鈕：開關大廳音樂或靜音目前任何正在播放的設備音樂！
   */
  toggleMusic() {
    this.ensureContext();
    if (this.currentTrackId) {
      this.stopDeviceMusic();
      return false;
    }
    this.playDeviceMusic('lofi');
    return true;
  }

  isPlayingAnyMusic() {
    return this.currentTrackId !== null;
  }
}

export const retroAudio = new RetroAudioEngine();

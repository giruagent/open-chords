import { getActiveLocale, t, TUNER_PRESET_I18N } from '../lib/i18n';
import {
  centsBetween,
  detectPitchYin,
  findClosestString,
  frequencyToChromaticNote,
  midiToFrequency,
  TUNING_PRESETS,
  type StringDef,
  type TuningPreset,
} from '../lib/pitch';

function getPresetMeta(preset: TuningPreset) {
  const loc = getActiveLocale();
  const translated = TUNER_PRESET_I18N[preset.id]?.[loc];
  return (
    translated ?? {
      name: preset.name,
      instrument: preset.instrument,
      description: preset.description,
    }
  );
}

type TunerMode = 'auto' | 'chromatic' | 'manual';

interface WakeLockSentinelLike {
  release: () => Promise<void>;
  addEventListener: (type: string, listener: () => void) => void;
}

const consoleEl = document.querySelector<HTMLElement>('#tuner-console');
const presetSelect = document.querySelector<HTMLSelectElement>('#tuner-preset');
const presetDescEl = document.querySelector<HTMLElement>('#tuner-preset-desc');
const modeButtons = [...document.querySelectorAll<HTMLButtonElement>('[data-tuner-mode]')];
const a4DownBtn = document.querySelector<HTMLButtonElement>('#tuner-a4-down');
const a4UpBtn = document.querySelector<HTMLButtonElement>('#tuner-a4-up');
const a4Readout = document.querySelector<HTMLButtonElement>('#tuner-a4-readout');
const micBtn = document.querySelector<HTMLButtonElement>('#tuner-mic-btn');
const micLabel = document.querySelector<HTMLElement>('#tuner-mic-label');
const errorBox = document.querySelector<HTMLElement>('#tuner-error');
const needleEl = document.querySelector<SVGGElement>('#tuner-needle');
const noteEl = document.querySelector<HTMLElement>('#tuner-note');
const octaveEl = document.querySelector<HTMLElement>('#tuner-octave');
const freqEl = document.querySelector<HTMLElement>('#tuner-freq');
const centsEl = document.querySelector<HTMLElement>('#tuner-cents');
const targetEl = document.querySelector<HTMLElement>('#tuner-target');
const statusEl = document.querySelector<HTMLElement>('#tuner-status');
const stringsGrid = document.querySelector<HTMLElement>('#tuner-strings-grid');
const resetTunedBtn = document.querySelector<HTMLButtonElement>('#tuner-reset-tuned');

if (consoleEl && presetSelect && micBtn && stringsGrid) {
  let currentPreset: TuningPreset = TUNING_PRESETS[0];
  let mode: TunerMode = 'auto';
  let a4 = 440;
  let lockedStringNumber: number | null = null;
  const tunedStrings = new Set<number>();

  // Check URL query param ?afinacion=...
  const urlParams = new URLSearchParams(window.location.search);
  const requestedPresetId = urlParams.get('afinacion');
  if (requestedPresetId) {
    const found = TUNING_PRESETS.find((p) => p.id === requestedPresetId);
    if (found) {
      currentPreset = found;
      presetSelect.value = found.id;
    }
  }

  // Audio state
  let audioCtx: AudioContext | null = null;
  let analyser: AnalyserNode | null = null;
  let mediaStream: MediaStream | null = null;
  let timeBuffer: Float32Array<ArrayBuffer> | null = null;
  let listening = false;
  let rafId = 0;
  let wakeLock: WakeLockSentinelLike | null = null;

  // Smoothing & hold state
  const freqHistory: number[] = [];
  let smoothedCents = 0;
  let lastValidPitchAt = 0;
  let inTuneSince = 0;
  let inTuneStringNum: number | null = null;

  function ensureAudioContext(): AudioContext | null {
    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtx) {
      audioCtx = new AudioCtx();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  /**
   * Synthesizes a warm, acoustic-like plucked guitar string reference tone using Web Audio API.
   * Works 100% offline with zero external audio assets.
   */
  function playReferenceTone(freq: number) {
    const ctx = ensureAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = 2.4;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.exponentialRampToValueAtTime(0.28, now + 0.015);
    masterGain.gain.exponentialRampToValueAtTime(0.12, now + 0.35);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(4200, freq * 12), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(320, freq * 2.4), now + duration * 0.85);
    filter.Q.value = 1.2;

    const oscMain = ctx.createOscillator();
    oscMain.type = 'triangle';
    oscMain.frequency.setValueAtTime(freq, now);

    const oscHarm = ctx.createOscillator();
    oscHarm.type = 'sine';
    oscHarm.frequency.setValueAtTime(freq * 2, now);

    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(0.22, now);
    harmGain.gain.exponentialRampToValueAtTime(0.01, now + 0.9);

    oscMain.connect(filter);
    oscHarm.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    oscMain.start(now);
    oscHarm.start(now);
    oscMain.stop(now + duration + 0.05);
    oscHarm.stop(now + duration + 0.05);
  }

  async function requestWakeLock() {
    try {
      const nav = navigator as Navigator & {
        wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
      };
      if (!nav.wakeLock || wakeLock) return;
      wakeLock = await nav.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => {
        wakeLock = null;
      });
    } catch {
      // Optional enhancement
    }
  }

  function releaseWakeLock() {
    if (!wakeLock) return;
    wakeLock.release().catch(() => {});
    wakeLock = null;
  }

  function showError(message: string | null) {
    if (!errorBox) return;
    if (!message) {
      errorBox.hidden = true;
      errorBox.textContent = '';
      return;
    }
    errorBox.hidden = false;
    errorBox.textContent = message;
  }

  function setGaugeVisual(
    state: 'idle' | 'listening' | 'in-tune' | 'close' | 'flat' | 'sharp',
    cents = 0,
  ) {
    consoleEl!.dataset.state = state;
    if (needleEl) {
      const clamped = Math.max(-50, Math.min(50, cents));
      // -50 cents -> -65 deg, +50 cents -> +65 deg
      const angle = (clamped / 50) * 65;
      needleEl.style.transform = `rotate(${angle.toFixed(1)}deg)`;
    }
  }

  function setIdleDisplay() {
    setGaugeVisual(listening ? 'listening' : 'idle', 0);
    if (noteEl) noteEl.textContent = '—';
    if (octaveEl) octaveEl.textContent = '';
    if (freqEl) freqEl.textContent = '0.0 Hz';
    if (centsEl) centsEl.textContent = '0¢';
    const meta = getPresetMeta(currentPreset);
    if (targetEl) {
      if (mode === 'manual' && lockedStringNumber !== null) {
        const s = currentPreset.strings.find((st) => st.number === lockedStringNumber);
        if (s) {
          targetEl.textContent = `${t('tuner.stringNum', { n: s.number })} · ${s.note}${s.octave} (${midiToFrequency(s.midi, a4).toFixed(1)} Hz)`;
        }
      } else {
        targetEl.textContent = `${meta.name} · A4 = ${a4} Hz`;
      }
    }
    if (statusEl) {
      statusEl.textContent = listening ? t('tuner.statusListening') : t('tuner.statusIdle');
    }
  }

  function updateModeButtons() {
    for (const btn of modeButtons) {
      const isCurrent = btn.dataset.tunerMode === mode;
      btn.setAttribute('aria-pressed', String(isCurrent));
      btn.classList.toggle('is-active', isCurrent);
    }
  }

  function renderStrings(detectedStringNum: number | null = null) {
    if (!stringsGrid) return;
    stringsGrid.replaceChildren();
    stringsGrid.dataset.count = String(currentPreset.strings.length);

    const meta = getPresetMeta(currentPreset);
    if (presetDescEl) {
      presetDescEl.textContent = `${meta.instrument} · ${meta.description}`;
    }

    for (const s of currentPreset.strings) {
      const freq = midiToFrequency(s.midi, a4);
      const isLocked = mode === 'manual' && lockedStringNumber === s.number;
      const isDetected = detectedStringNum === s.number;
      const isTuned = tunedStrings.has(s.number);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tuner-string-btn';
      if (isLocked) btn.classList.add('is-locked');
      if (isDetected) btn.classList.add('is-detected');
      if (isTuned) btn.classList.add('is-tuned');
      btn.dataset.stringNum = String(s.number);
      btn.setAttribute(
        'aria-label',
        `${t('tuner.stringNum', { n: s.number })}, ${s.note}${s.octave}, ${freq.toFixed(1)} Hz`,
      );

      const numSpan = document.createElement('span');
      numSpan.className = 'tuner-string-num';
      numSpan.textContent = `#${s.number}`;

      const noteSpan = document.createElement('strong');
      noteSpan.className = 'tuner-string-note';
      noteSpan.textContent = s.note;
      const octSup = document.createElement('sup');
      octSup.textContent = String(s.octave);
      noteSpan.appendChild(octSup);

      const freqSpan = document.createElement('span');
      freqSpan.className = 'tuner-string-freq';
      freqSpan.textContent = `${freq.toFixed(1)} Hz`;

      const badgeSpan = document.createElement('span');
      badgeSpan.className = 'tuner-string-badge';
      badgeSpan.textContent = isTuned
        ? t('tuner.badgeTuned')
        : isLocked
          ? t('tuner.badgeTarget')
          : t('tuner.badgeTone');

      btn.append(numSpan, noteSpan, freqSpan, badgeSpan);

      btn.addEventListener('click', () => {
        playReferenceTone(freq);
        if (mode === 'manual') {
          lockedStringNumber = s.number;
          renderStrings(detectedStringNum);
          if (!listening) setIdleDisplay();
        } else {
          if (!listening) {
            if (noteEl) noteEl.textContent = s.note;
            if (octaveEl) octaveEl.textContent = String(s.octave);
            if (freqEl) freqEl.textContent = `${freq.toFixed(1)} Hz`;
            if (centsEl) centsEl.textContent = t('tuner.refTag');
            if (targetEl) {
              targetEl.textContent = `${t('tuner.stringNum', { n: s.number })} · ${currentPreset.shortLabel}`;
            }
            if (statusEl) {
              statusEl.textContent = t('tuner.statusPlayingRef', { note: `${s.note}${s.octave}` });
            }
          }
        }
      });

      stringsGrid.appendChild(btn);
    }

    if (resetTunedBtn) {
      resetTunedBtn.hidden = tunedStrings.size === 0;
    }
  }

  function updateStringHighlights(detectedStringNum: number | null) {
    if (!stringsGrid) return;
    for (const btn of stringsGrid.querySelectorAll<HTMLButtonElement>('.tuner-string-btn')) {
      const num = Number(btn.dataset.stringNum);
      btn.classList.toggle('is-detected', detectedStringNum === num);
      btn.classList.toggle('is-tuned', tunedStrings.has(num));
      const badge = btn.querySelector<HTMLElement>('.tuner-string-badge');
      if (badge) {
        const isLocked = mode === 'manual' && lockedStringNumber === num;
        badge.textContent = tunedStrings.has(num)
          ? t('tuner.badgeTuned')
          : isLocked
            ? t('tuner.badgeTarget')
            : t('tuner.badgeTone');
      }
    }
    if (resetTunedBtn) {
      resetTunedBtn.hidden = tunedStrings.size === 0;
    }
  }

  function median(values: number[]): number {
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
  }

  function processAudioFrame() {
    if (!listening || !analyser || !audioCtx || !timeBuffer) return;

    analyser.getFloatTimeDomainData(timeBuffer);
    const detection = detectPitchYin(timeBuffer, audioCtx.sampleRate, {
      minFreq: 55,
      maxFreq: 1100,
      rmsThreshold: 0.011,
      yinThreshold: 0.16,
    });

    const now = performance.now();

    if (detection && detection.clarity >= 0.8) {
      lastValidPitchAt = now;
      freqHistory.push(detection.frequency);
      if (freqHistory.length > 5) freqHistory.shift();

      const stableFreq = median(freqHistory);

      let displayNote = '';
      let displayOctave = '';
      let targetFreq = stableFreq;
      let rawCents = 0;
      let matchedString: StringDef | null = null;

      if (mode === 'chromatic') {
        const match = frequencyToChromaticNote(stableFreq, a4);
        displayNote = match.name;
        displayOctave = String(match.octave);
        targetFreq = match.targetFreq;
        rawCents = match.cents;
      } else if (mode === 'manual' && lockedStringNumber !== null) {
        const locked =
          currentPreset.strings.find((s) => s.number === lockedStringNumber) ??
          currentPreset.strings[0];
        matchedString = locked;
        displayNote = locked.note;
        displayOctave = String(locked.octave);
        targetFreq = midiToFrequency(locked.midi, a4);
        rawCents = centsBetween(stableFreq, targetFreq);
      } else {
        const closest = findClosestString(stableFreq, currentPreset.strings, a4);
        matchedString = closest.stringDef;
        displayNote = closest.stringDef.note;
        displayOctave = String(closest.stringDef.octave);
        targetFreq = closest.targetFreq;
        rawCents = closest.cents;
      }

      if (Math.abs(rawCents - smoothedCents) > 35) {
        smoothedCents = rawCents;
      } else {
        smoothedCents = smoothedCents * 0.68 + rawCents * 0.32;
      }

      const absCents = Math.abs(smoothedCents);
      let state: 'in-tune' | 'close' | 'flat' | 'sharp';
      let hint = '';

      if (absCents <= 5) {
        state = 'in-tune';
        hint = t('tuner.statusInTune');
      } else if (smoothedCents < 0) {
        state = absCents <= 15 ? 'close' : 'flat';
        hint = absCents <= 15 ? t('tuner.statusCloseFlat') : t('tuner.statusFlat');
      } else {
        state = absCents <= 15 ? 'close' : 'sharp';
        hint = absCents <= 15 ? t('tuner.statusCloseSharp') : t('tuner.statusSharp');
      }

      if (matchedString && absCents <= 5) {
        if (inTuneStringNum !== matchedString.number) {
          inTuneStringNum = matchedString.number;
          inTuneSince = now;
        } else if (now - inTuneSince >= 700) {
          tunedStrings.add(matchedString.number);
        }
      } else {
        inTuneStringNum = null;
        inTuneSince = 0;
      }

      setGaugeVisual(state, smoothedCents);
      if (noteEl) noteEl.textContent = displayNote;
      if (octaveEl) octaveEl.textContent = displayOctave;
      if (freqEl) freqEl.textContent = `${stableFreq.toFixed(1)} Hz`;
      if (centsEl) {
        const rounded = Math.round(smoothedCents);
        const sign = rounded > 0 ? '+' : '';
        centsEl.textContent = rounded === 0 ? '0¢' : `${sign}${rounded}¢`;
      }
      if (targetEl) {
        targetEl.textContent = matchedString
          ? `${t('tuner.stringNum', { n: matchedString.number })} · ${t('tuner.targetFreq', { hz: targetFreq.toFixed(1) })}`
          : `${t('tuner.modeChromatic')} · ${t('tuner.targetFreq', { hz: targetFreq.toFixed(1) })}`;
      }
      if (statusEl) statusEl.textContent = hint;

      updateStringHighlights(matchedString?.number ?? null);
    } else if (lastValidPitchAt > 0 && now - lastValidPitchAt > 1400) {
      freqHistory.length = 0;
      inTuneStringNum = null;
      smoothedCents *= 0.85;
      setGaugeVisual('listening', smoothedCents);
      if (statusEl) statusEl.textContent = t('tuner.statusListeningHold');
      updateStringHighlights(null);
    }

    rafId = window.requestAnimationFrame(processAudioFrame);
  }

  async function startMic() {
    showError(null);

    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
      showError(t('tuner.errUnsupported'));
      return;
    }

    const ctx = ensureAudioContext();
    if (!ctx) {
      showError(t('tuner.errNoWebAudio'));
      return;
    }

    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
        video: false,
      });

      const source = ctx.createMediaStreamSource(mediaStream);
      analyser = ctx.createAnalyser();
      analyser.fftSize = 4096;
      analyser.smoothingTimeConstant = 0;
      source.connect(analyser);

      timeBuffer = new Float32Array(new ArrayBuffer(analyser.fftSize * 4));
      freqHistory.length = 0;
      smoothedCents = 0;
      lastValidPitchAt = 0;
      listening = true;

      micBtn!.setAttribute('aria-pressed', 'true');
      micBtn!.classList.add('is-live');
      if (micLabel) micLabel.textContent = t('tuner.micStop');

      setIdleDisplay();
      requestWakeLock();
      rafId = window.requestAnimationFrame(processAudioFrame);
    } catch (err) {
      const name = err instanceof DOMException ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        showError(t('tuner.errDenied'));
      } else if (name === 'NotFoundError') {
        showError(t('tuner.errNotFound'));
      } else {
        showError(t('tuner.errGeneric'));
      }
      stopMic();
    }
  }

  function stopMic() {
    listening = false;
    window.cancelAnimationFrame(rafId);
    rafId = 0;

    if (mediaStream) {
      for (const track of mediaStream.getTracks()) {
        track.stop();
      }
      mediaStream = null;
    }
    analyser = null;
    timeBuffer = null;
    freqHistory.length = 0;
    inTuneStringNum = null;

    releaseWakeLock();

    micBtn!.setAttribute('aria-pressed', 'false');
    micBtn!.classList.remove('is-live');
    if (micLabel) micLabel.textContent = t('tuner.micStart');

    setIdleDisplay();
    updateStringHighlights(null);
  }

  micBtn.addEventListener('click', () => {
    if (listening) {
      stopMic();
    } else {
      startMic();
    }
  });

  presetSelect.addEventListener('change', () => {
    const next = TUNING_PRESETS.find((p) => p.id === presetSelect.value);
    if (!next) return;
    currentPreset = next;
    tunedStrings.clear();
    lockedStringNumber = next.strings[0]?.number ?? null;
    renderStrings(null);
    if (!listening) setIdleDisplay();

    const params = new URLSearchParams(window.location.search);
    if (next.id === 'estandar') {
      params.delete('afinacion');
    } else {
      params.set('afinacion', next.id);
    }
    const qs = params.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`);
  });

  for (const btn of modeButtons) {
    btn.addEventListener('click', () => {
      const nextMode = btn.dataset.tunerMode as TunerMode | undefined;
      if (!nextMode) return;
      mode = nextMode;
      if (mode === 'manual' && lockedStringNumber === null) {
        lockedStringNumber = currentPreset.strings[0]?.number ?? null;
      }
      updateModeButtons();
      renderStrings(null);
      if (!listening) setIdleDisplay();
    });
  }

  function updateA4(nextA4: number) {
    a4 = Math.max(430, Math.min(450, nextA4));
    if (a4Readout) a4Readout.textContent = `A4 = ${a4} Hz`;
    renderStrings(null);
    if (!listening) setIdleDisplay();
  }

  a4DownBtn?.addEventListener('click', () => updateA4(a4 - 1));
  a4UpBtn?.addEventListener('click', () => updateA4(a4 + 1));
  a4Readout?.addEventListener('click', () => updateA4(440));

  resetTunedBtn?.addEventListener('click', () => {
    tunedStrings.clear();
    renderStrings(null);
  });

  window.addEventListener('open-chords:lang-change', () => {
    if (micLabel) micLabel.textContent = listening ? t('tuner.micStop') : t('tuner.micStart');
    renderStrings(null);
    if (!listening) setIdleDisplay();
    presetSelect.dispatchEvent(new CustomEvent('ss:sync'));
  });

  window.addEventListener('pagehide', () => {
    if (listening) stopMic();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && listening) {
      requestWakeLock();
    }
  });

  updateModeButtons();
  renderStrings(null);
  setIdleDisplay();
  presetSelect.dispatchEvent(new CustomEvent('ss:sync'));
}

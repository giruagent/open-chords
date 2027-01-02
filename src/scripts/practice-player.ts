import { createChordDiagramSvg, getGuitarVoicings } from '../lib/chords';
import { simplifyChord, transposeChordToken } from '../lib/chord-analysis';
import { t } from '../lib/i18n';
import { acquireWakeLockHold, releaseWakeLockHold } from './wake-lock';

interface TimelineCue {
  t: number;
  chord: string;
  section?: string;
}

interface PracticeSection {
  name: string;
  chords: string[];
}

interface PracticePayload {
  title: string;
  artist: string;
  bpm: number;
  youtubeId?: string;
  timeline?: TimelineCue[];
  sections: PracticeSection[];
  mainLoop?: string[];
  preferFlats: boolean;
}

interface MeasureStep {
  chord: string;
  section: string;
  t?: number;
}

interface YTPlayerLike {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  getCurrentTime: () => number;
  getPlayerState: () => number;
  setPlaybackRate: (rate: number) => void;
  destroy: () => void;
}

interface WindowWithYT extends Window {
  YT?: {
    Player: new (
      el: HTMLElement | string,
      opts: Record<string, unknown>,
    ) => YTPlayerLike;
    PlayerState?: { PLAYING: number; PAUSED: number; ENDED: number };
  };
  onYouTubeIframeAPIReady?: () => void;
}

let ytApiPromise: Promise<void> | null = null;
function loadYouTubeApi(): Promise<void> {
  if (ytApiPromise) return ytApiPromise;
  const win = window as WindowWithYT;
  if (win.YT && typeof win.YT.Player === 'function') {
    ytApiPromise = Promise.resolve();
    return ytApiPromise;
  }
  ytApiPromise = new Promise<void>((resolve, reject) => {
    const prev = win.onYouTubeIframeAPIReady;
    win.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve();
    };
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    script.onerror = () => reject(new Error('YouTube API failed to load'));
    document.head.appendChild(script);
  });
  return ytApiPromise;
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export function initPracticePlayer(): void {
  const root = document.querySelector<HTMLElement>('#practice-studio');
  const dataEl = document.querySelector<HTMLScriptElement>('#practice-data');
  if (!root || !dataEl) return;

  let payload: PracticePayload;
  try {
    payload = JSON.parse(dataEl.textContent || '{}') as PracticePayload;
  } catch {
    return;
  }

  // Build flat measure list from sections
  const metronomeSteps: MeasureStep[] = [];
  for (const sec of payload.sections || []) {
    for (const chord of sec.chords) {
      metronomeSteps.push({ chord, section: sec.name });
    }
  }
  const ytSteps: MeasureStep[] =
    payload.timeline && payload.timeline.length > 0
      ? payload.timeline.map((c) => ({
          chord: c.chord,
          section: c.section || '',
          t: c.t,
        }))
      : [];

  if (metronomeSteps.length === 0 && ytSteps.length === 0) {
    root.hidden = true;
    return;
  }

  // UI elements
  const modeBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-practice-mode]')];
  const ytPanel = root.querySelector<HTMLElement>('#practice-yt-panel');
  const ytFacade = root.querySelector<HTMLButtonElement>('#practice-yt-facade');
  const ytSlot = root.querySelector<HTMLElement>('#practice-yt-slot');
  const playBtn = root.querySelector<HTMLButtonElement>('#practice-play-btn');
  const playLabel = root.querySelector<HTMLElement>('#practice-play-label');
  const muteBtn = root.querySelector<HTMLButtonElement>('#practice-mute-btn');
  const speedBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-practice-speed]')];
  const bpmReadout = root.querySelector<HTMLElement>('#practice-bpm-readout');
  const loopABtn = root.querySelector<HTMLButtonElement>('#practice-loop-a');
  const loopBBtn = root.querySelector<HTMLButtonElement>('#practice-loop-b');
  const loopMainBtn = root.querySelector<HTMLButtonElement>('#practice-loop-main');
  const loopClearBtn = root.querySelector<HTMLButtonElement>('#practice-loop-clear');
  const loopStatus = root.querySelector<HTMLElement>('#practice-loop-status');
  const currentChordEl = root.querySelector<HTMLElement>('#practice-current-chord');
  const nextChordEl = root.querySelector<HTMLElement>('#practice-next-chord');
  const sectionEl = root.querySelector<HTMLElement>('#practice-current-section');
  const miniDiagramEl = root.querySelector<HTMLElement>('#practice-mini-diagram');
  const progressBarEl = root.querySelector<HTMLElement>('.practice-chord-progress');
  const progressFillEl = root.querySelector<HTMLElement>('#practice-chord-progress-fill');
  const beatDots = [...root.querySelectorAll<HTMLElement>('[data-beat-dot]')];
  const timelineEl = root.querySelector<HTMLElement>('#practice-timeline');

  // Shared state
  let mode: 'metronome' | 'youtube' = payload.youtubeId ? 'youtube' : 'metronome';
  let semitones = 0;
  let easyMode = false;
  let leftHanded = false;
  try {
    leftHanded = localStorage.getItem('open-chords-lefty') === '1';
  } catch {
    leftHanded = false;
  }

  const baseBpm = payload.bpm && payload.bpm >= 40 ? payload.bpm : 100;
  let speed = 1;
  let muted = false;
  let isPlaying = false;
  let activeIdx = 0;
  let currentBeat = 0;
  let loopA: number | null = null;
  let loopB: number | null = null;
  let metronomeTimer = 0;
  let metronomeProgressRaf = 0;
  let metronomeStepStart = 0;
  let metronomeStepDurationMs = 1000;
  let currentStepProgress = 0;
  let audioCtx: AudioContext | null = null;

  // YouTube state
  let ytPlayer: YTPlayerLike | null = null;
  let ytReady = false;
  let ytSyncRaf = 0;

  function activeSteps(): MeasureStep[] {
    if (mode === 'youtube' && ytSteps.length > 0) return ytSteps;
    return metronomeSteps;
  }

  function formatChord(raw: string): string {
    let c = transposeChordToken(raw, semitones, payload.preferFlats);
    if (easyMode) c = simplifyChord(c);
    return c;
  }

  function playClick(accent: boolean) {
    if (muted) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtx) audioCtx = new AudioCtx();
      if (audioCtx.state === 'suspended') {
        void audioCtx.resume();
      }
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(accent ? 1120 : 740, now);
      gain.gain.setValueAtTime(accent ? 0.22 : 0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    } catch {
      // Ignore audio errors
    }
  }

  function updateBpmReadout() {
    const effBpm = Math.round(baseBpm * speed);
    if (bpmReadout) {
      bpmReadout.textContent = `${effBpm} BPM (${speed}×)`;
    }
    for (const btn of speedBtns) {
      const val = Number(btn.dataset.practiceSpeed);
      const isActive = Math.abs(val - speed) < 0.01;
      btn.setAttribute('aria-pressed', String(isActive));
      btn.classList.toggle('is-active', isActive);
    }
  }

  function updateLoopUi() {
    const steps = activeSteps();
    const hasLoop = loopA !== null && loopB !== null;
    if (loopClearBtn) loopClearBtn.hidden = loopA === null && loopB === null;

    if (loopStatus) {
      if (hasLoop && loopA !== null && loopB !== null) {
        const aStep = steps[loopA];
        const bStep = steps[loopB];
        const label =
          mode === 'youtube' && aStep?.t !== undefined && bStep?.t !== undefined
            ? `A–B: ${formatTime(aStep.t)} → ${formatTime(bStep.t)}`
            : `A–B: #${loopA + 1} → #${loopB + 1}`;
        loopStatus.textContent = label;
        loopStatus.hidden = false;
      } else if (loopA !== null) {
        loopStatus.textContent = `A: #${loopA + 1} …`;
        loopStatus.hidden = false;
      } else {
        loopStatus.hidden = true;
      }
    }

    if (timelineEl) {
      const pills = timelineEl.querySelectorAll<HTMLButtonElement>('.practice-step');
      pills.forEach((pill, i) => {
        const inLoop =
          loopA !== null && loopB !== null && i >= Math.min(loopA, loopB) && i <= Math.max(loopA, loopB);
        pill.classList.toggle('is-in-loop', inLoop);
        pill.classList.toggle('is-loop-a', loopA === i);
        pill.classList.toggle('is-loop-b', loopB === i);
      });
    }
  }

  function renderSpotlight() {
    const steps = activeSteps();
    if (steps.length === 0) return;
    const clampedIdx = Math.max(0, Math.min(steps.length - 1, activeIdx));
    activeIdx = clampedIdx;
    const cur = steps[clampedIdx];
    const nextIdx =
      loopA !== null && loopB !== null && clampedIdx >= Math.max(loopA, loopB)
        ? Math.min(loopA, loopB)
        : (clampedIdx + 1) % steps.length;
    const nxt = steps[nextIdx];

    const curChord = formatChord(cur.chord);
    const nxtChord = nxt ? formatChord(nxt.chord) : '—';

    if (currentChordEl) currentChordEl.textContent = curChord;
    if (nextChordEl) nextChordEl.textContent = nxtChord;
    if (sectionEl) {
      const secText = cur.section || t('practice.measure', { n: clampedIdx + 1 });
      sectionEl.textContent =
        cur.t !== undefined ? `${secText} · ${formatTime(cur.t)}` : secText;
    }

    if (miniDiagramEl) {
      miniDiagramEl.replaceChildren();
      const voicings = getGuitarVoicings(curChord);
      if (voicings[0]) {
        miniDiagramEl.appendChild(createChordDiagramSvg(curChord, voicings[0], { leftHanded }));
      }
    }

    if (timelineEl) {
      const pills = timelineEl.querySelectorAll<HTMLButtonElement>('.practice-step');
      pills.forEach((pill, i) => {
        const active = i === clampedIdx;
        pill.classList.toggle('is-current', active);
        pill.setAttribute('aria-current', active ? 'true' : 'false');
        if (!active) {
          pill.style.removeProperty('--step-progress');
        }
        if (active && isPlaying) {
          pill.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
      });
    }
  }

  function setChordProgress(progress: number) {
    const clamped = Math.min(1, Math.max(0, Number.isFinite(progress) ? progress : 0));
    currentStepProgress = clamped;

    if (progressFillEl) {
      progressFillEl.style.transform = `scaleX(${clamped.toFixed(4)})`;
      progressFillEl.classList.toggle('is-ending', isPlaying && clamped >= 0.85);
    }
    if (progressBarEl) {
      progressBarEl.setAttribute('aria-valuenow', String(Math.round(clamped * 100)));
    }
    if (timelineEl) {
      const currentPill = timelineEl.querySelector<HTMLElement>('.practice-step.is-current');
      if (currentPill) {
        currentPill.style.setProperty('--step-progress', clamped.toFixed(4));
      }
    }
  }

  function renderTimeline() {
    if (!timelineEl) return;
    const steps = activeSteps();
    timelineEl.replaceChildren();

    let lastSec = '';
    steps.forEach((step, idx) => {
      if (step.section && step.section !== lastSec) {
        lastSec = step.section;
        const tag = document.createElement('span');
        tag.className = 'practice-sec-tag';
        tag.textContent = step.section;
        timelineEl.appendChild(tag);
      }

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'practice-step';
      btn.dataset.stepIndex = String(idx);

      const chordSpan = document.createElement('span');
      chordSpan.className = 'practice-step-chord';
      chordSpan.textContent = formatChord(step.chord);
      btn.appendChild(chordSpan);

      if (step.t !== undefined) {
        const timeSpan = document.createElement('span');
        timeSpan.className = 'practice-step-time';
        timeSpan.textContent = formatTime(step.t);
        btn.appendChild(timeSpan);
      }

      btn.addEventListener('click', () => {
        activeIdx = idx;
        currentBeat = 0;
        renderSpotlight();
        setChordProgress(0);
        if (mode === 'metronome' && isPlaying) {
          stopMetronome();
          scheduleMetronomeTick();
          metronomeProgressRaf = window.requestAnimationFrame(tickMetronomeProgress);
        } else if (mode === 'youtube' && ytPlayer && ytReady && step.t !== undefined) {
          ytPlayer.seekTo(step.t, true);
        }
      });
      timelineEl.appendChild(btn);
    });

    updateLoopUi();
    renderSpotlight();
    setChordProgress(0);
  }

  function updateBeatDots(beat: number) {
    beatDots.forEach((dot, i) => {
      dot.classList.toggle('is-lit', isPlaying && mode === 'metronome' && i === beat);
    });
  }

  function setPlayingUi(playing: boolean) {
    isPlaying = playing;
    if (playBtn) {
      playBtn.setAttribute('aria-pressed', String(playing));
      playBtn.classList.toggle('is-playing', playing);
    }
    if (playLabel) {
      playLabel.textContent = playing ? t('chart.pause') : t('practice.play');
    }
    if (playing) {
      void acquireWakeLockHold('practice');
    } else {
      void releaseWakeLockHold('practice');
      updateBeatDots(-1);
    }
  }

  function stopMetronome() {
    window.clearTimeout(metronomeTimer);
    metronomeTimer = 0;
    window.cancelAnimationFrame(metronomeProgressRaf);
    metronomeProgressRaf = 0;
  }

  function tickMetronomeProgress() {
    if (!isPlaying || mode !== 'metronome') return;
    const elapsed = performance.now() - metronomeStepStart;
    setChordProgress(metronomeStepDurationMs > 0 ? elapsed / metronomeStepDurationMs : 0);
    metronomeProgressRaf = window.requestAnimationFrame(tickMetronomeProgress);
  }

  function scheduleMetronomeTick() {
    if (!isPlaying || mode !== 'metronome') return;
    const steps = activeSteps();
    if (steps.length === 0) return;

    const beatMs = Math.max(180, Math.round((60000 / baseBpm) / speed));
    playClick(currentBeat === 0);
    updateBeatDots(currentBeat);
    if (currentBeat === 0) {
      renderSpotlight();
      metronomeStepDurationMs = beatMs * 4;
      metronomeStepStart = performance.now();
      setChordProgress(0);
    }

    metronomeTimer = window.setTimeout(() => {
      if (!isPlaying || mode !== 'metronome') return;
      currentBeat += 1;
      if (currentBeat >= 4) {
        currentBeat = 0;
        const start = loopA !== null && loopB !== null ? Math.min(loopA, loopB) : 0;
        const end = loopA !== null && loopB !== null ? Math.max(loopA, loopB) : steps.length - 1;
        activeIdx = activeIdx >= end ? start : activeIdx + 1;
      }
      scheduleMetronomeTick();
    }, beatMs);
  }

  function startMetronome() {
    stopMetronome();
    const steps = activeSteps();
    if (loopA !== null && loopB !== null) {
      const start = Math.min(loopA, loopB);
      const end = Math.max(loopA, loopB);
      if (activeIdx < start || activeIdx > end) activeIdx = start;
    }
    currentBeat = 0;
    setPlayingUi(true);
    scheduleMetronomeTick();
    metronomeProgressRaf = window.requestAnimationFrame(tickMetronomeProgress);
  }

  function stopYouTubeSync() {
    window.cancelAnimationFrame(ytSyncRaf);
    ytSyncRaf = 0;
  }

  function pollYouTubeSync() {
    if (!ytPlayer || !ytReady || mode !== 'youtube') return;
    const curTime = ytPlayer.getCurrentTime?.() ?? 0;
    const steps = ytSteps;

    // Enforce A-B loop on YouTube playback
    if (loopA !== null && loopB !== null && steps.length > 0) {
      const startIdx = Math.min(loopA, loopB);
      const endIdx = Math.max(loopA, loopB);
      const startT = steps[startIdx]?.t ?? 0;
      const nextAfterEnd = steps[endIdx + 1]?.t ?? (steps[endIdx]?.t ?? 0) + 4;
      if (curTime >= nextAfterEnd - 0.12) {
        ytPlayer.seekTo(startT, true);
      }
    }

    // Find current chord cue matching curTime and update progress bar
    if (steps.length > 0) {
      let found = 0;
      for (let i = 0; i < steps.length; i += 1) {
        if ((steps[i].t ?? 0) <= curTime + 0.1) {
          found = i;
        } else {
          break;
        }
      }
      if (found !== activeIdx) {
        activeIdx = found;
        renderSpotlight();
      }
      const stepStart = steps[found]?.t ?? 0;
      const fallbackDur = (60 / baseBpm) * 4;
      const stepEnd = steps[found + 1]?.t ?? stepStart + fallbackDur;
      const stepDur = Math.max(0.25, stepEnd - stepStart);
      setChordProgress((curTime - stepStart) / stepDur);
    }

    if (isPlaying) {
      ytSyncRaf = window.requestAnimationFrame(pollYouTubeSync);
    }
  }

  async function mountYouTubePlayer(autoplay = true): Promise<void> {
    if (!payload.youtubeId || !ytSlot) return;
    if (ytPlayer && ytReady) {
      if (autoplay) ytPlayer.playVideo();
      return;
    }
    if (ytFacade) ytFacade.hidden = true;
    ytSlot.hidden = false;

    const mountNode = document.createElement('div');
    ytSlot.replaceChildren(mountNode);

    try {
      await loadYouTubeApi();
      const win = window as WindowWithYT;
      if (!win.YT) return;

      ytPlayer = new win.YT.Player(mountNode, {
        videoId: payload.youtubeId,
        playerVars: {
          autoplay: autoplay ? 1 : 0,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
        },
        events: {
          onReady: () => {
            ytReady = true;
            ytPlayer?.setPlaybackRate?.(speed);
            if (autoplay) ytPlayer?.playVideo();
          },
          onStateChange: (ev: { data: number }) => {
            const playingCode = win.YT?.PlayerState?.PLAYING ?? 1;
            if (ev.data === playingCode) {
              setPlayingUi(true);
              stopYouTubeSync();
              ytSyncRaf = window.requestAnimationFrame(pollYouTubeSync);
            } else {
              setPlayingUi(false);
              stopYouTubeSync();
            }
          },
        },
      });
    } catch {
      if (ytFacade) ytFacade.hidden = false;
      ytSlot.hidden = true;
    }
  }

  function stopPlayback() {
    stopMetronome();
    stopYouTubeSync();
    if (ytPlayer && ytReady) {
      try {
        ytPlayer.pauseVideo();
      } catch {
        // Ignore
      }
    }
    setPlayingUi(false);
    setChordProgress(0);
  }

  function switchMode(nextMode: 'metronome' | 'youtube') {
    if (nextMode === 'youtube' && !payload.youtubeId) return;
    stopPlayback();
    mode = nextMode;
    loopA = null;
    loopB = null;
    activeIdx = 0;

    if (ytPanel) ytPanel.hidden = mode !== 'youtube';
    if (muteBtn) muteBtn.hidden = mode === 'youtube';

    for (const btn of modeBtns) {
      const active = btn.dataset.practiceMode === mode;
      btn.setAttribute('aria-pressed', String(active));
      btn.classList.toggle('is-active', active);
    }

    renderTimeline();
  }

  function selectMainLoop(targetSpeed = 0.75, autoStart = true) {
    const steps = activeSteps();
    const targetLoop = payload.mainLoop;
    let foundStart = 0;
    let foundEnd = Math.min(3, Math.max(0, steps.length - 1));

    if (targetLoop && targetLoop.length >= 2) {
      for (let i = 0; i <= steps.length - targetLoop.length; i += 1) {
        const matches = targetLoop.every((c, off) => steps[i + off]?.chord === c);
        if (matches) {
          foundStart = i;
          foundEnd = i + targetLoop.length - 1;
          break;
        }
      }
    }

    speed = targetSpeed;
    updateBpmReadout();
    loopA = foundStart;
    loopB = foundEnd;
    activeIdx = foundStart;
    updateLoopUi();
    renderSpotlight();

    if (mode === 'youtube' && ytPlayer && ytReady) {
      ytPlayer.setPlaybackRate(speed);
      const tStart = steps[foundStart]?.t;
      if (tStart !== undefined) ytPlayer.seekTo(tStart, true);
      if (autoStart) ytPlayer.playVideo();
    } else if (mode === 'metronome' && autoStart) {
      startMetronome();
    } else if (mode === 'youtube' && autoStart) {
      void mountYouTubePlayer(true);
    }
  }

  // Wire controls
  for (const btn of modeBtns) {
    btn.addEventListener('click', () => {
      const m = btn.dataset.practiceMode;
      if (m === 'metronome' || m === 'youtube') switchMode(m);
    });
  }

  ytFacade?.addEventListener('click', () => {
    void mountYouTubePlayer(true);
  });

  playBtn?.addEventListener('click', () => {
    if (mode === 'youtube') {
      if (isPlaying) {
        ytPlayer?.pauseVideo();
      } else {
        void mountYouTubePlayer(true);
      }
    } else if (isPlaying) {
      stopPlayback();
    } else {
      startMetronome();
    }
  });

  muteBtn?.addEventListener('click', () => {
    muted = !muted;
    muteBtn.setAttribute('aria-pressed', String(muted));
    muteBtn.classList.toggle('is-muted', muted);
    muteBtn.textContent = muted ? t('practice.muted') : t('practice.sound');
  });

  for (const btn of speedBtns) {
    btn.addEventListener('click', () => {
      const next = Number(btn.dataset.practiceSpeed);
      if (!Number.isFinite(next) || next <= 0) return;
      speed = next;
      updateBpmReadout();
      if (mode === 'metronome' && isPlaying) {
        const beatMs = Math.max(180, Math.round((60000 / baseBpm) / speed));
        metronomeStepDurationMs = beatMs * 4;
        metronomeStepStart = performance.now() - currentStepProgress * metronomeStepDurationMs;
      } else if (mode === 'youtube' && ytPlayer && ytReady) {
        ytPlayer.setPlaybackRate(speed);
      }
    });
  }

  loopABtn?.addEventListener('click', () => {
    loopA = activeIdx;
    if (loopB !== null && loopB < loopA) loopB = null;
    updateLoopUi();
  });

  loopBBtn?.addEventListener('click', () => {
    if (loopA === null) loopA = Math.max(0, activeIdx - 3);
    loopB = activeIdx;
    updateLoopUi();
  });

  loopMainBtn?.addEventListener('click', () => {
    selectMainLoop(0.75, false);
  });

  loopClearBtn?.addEventListener('click', () => {
    loopA = null;
    loopB = null;
    updateLoopUi();
  });

  // Listen to external triggers from Insights / Practice Plan / Transpose / Easy Mode / Language
  window.addEventListener('open-chords:chords-update', (event) => {
    const detail = (event as CustomEvent<{
      semitones: number;
      easyMode: boolean;
      leftHanded: boolean;
    }>).detail;
    if (!detail) return;
    semitones = detail.semitones;
    easyMode = detail.easyMode;
    leftHanded = detail.leftHanded;
    renderTimeline();
  });

  window.addEventListener('open-chords:practice-loop-main', (event) => {
    const detail = (event as CustomEvent<{ speed?: number }>).detail;
    root.scrollIntoView({ behavior: 'smooth', block: 'start' });
    // Prefer metronome for instant zero-latency loop if YouTube hasn't been mounted yet
    if (mode === 'youtube' && !ytReady) {
      switchMode('metronome');
    }
    selectMainLoop(detail?.speed ?? 0.75, true);
  });

  window.addEventListener('open-chords:lang-change', () => {
    if (playLabel) playLabel.textContent = isPlaying ? t('chart.pause') : t('practice.play');
    if (muteBtn) muteBtn.textContent = muted ? t('practice.muted') : t('practice.sound');
    renderSpotlight();
  });

  window.addEventListener('pagehide', stopPlayback);

  // Initialize UI
  updateBpmReadout();
  switchMode(mode);
}

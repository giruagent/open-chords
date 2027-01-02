/**
 * Open Chords — Interactive Practice Studio & Synced YouTube Player
 *
 * Works on every chart in the catalog:
 *  - Dynamic ACORDES · COMPASES lane with proportional beat cards (4/8 pulsos),
 *    measure numbering, vertical beat gridlines, live fill, and sliding AHORA playhead.
 *  - Mode 1 (100% offline): Web Audio metronome respecting exact beats per chord,
 *    speed control (0.5x – 1x), A–B loop, and live mini SVG chord diagram.
 *  - Mode 2 (when chart has `youtubeId`): Lazy-loaded YouTube IFrame Player facade
 *    (zero YT scripts until user clicks Play) synced to `chordTimeline`, with
 *    ±0.1s sync offset calibration, variable playback speed, and A–B looping.
 */

import { getGuitarVoicings, createChordDiagramSvg } from '../lib/chords';
import { simplifyChord, transposeChordToken } from '../lib/chord-analysis';
import { t } from '../lib/i18n';
import { acquireWakeLockHold, releaseWakeLockHold } from './wake-lock';

interface TimelineCue {
  t: number;
  chord: string;
  beats?: number;
  section?: string;
}

interface SectionData {
  name: string;
  chords: string[];
}

interface PracticePayload {
  title: string;
  artist: string;
  bpm: number;
  youtubeId?: string;
  timeline?: TimelineCue[];
  sections: SectionData[];
  mainLoop?: string[];
  preferFlats: boolean;
}

interface MeasureStep {
  chord: string;
  section: string;
  beats: number;
  measureNum: number;
  t?: number;
}

interface YTPlayerLike {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  getCurrentTime: () => number;
  getDuration?: () => number;
  setPlaybackRate: (rate: number) => void;
  getPlayerState: () => number;
  destroy: () => void;
}

interface WindowWithYT extends Window {
  YT?: {
    Player: new (el: HTMLElement | string, opts: Record<string, unknown>) => YTPlayerLike;
    PlayerState?: { PLAYING: number; PAUSED: number; ENDED: number };
  };
  onYouTubeIframeAPIReady?: () => void;
}

let ytApiPromise: Promise<void> | null = null;

function loadYouTubeApi(): Promise<void> {
  if (ytApiPromise) return ytApiPromise;
  const win = window as WindowWithYT;
  if (win.YT?.Player) return Promise.resolve();

  ytApiPromise = new Promise<void>((resolve, reject) => {
    const prevReady = win.onYouTubeIframeAPIReady;
    win.onYouTubeIframeAPIReady = () => {
      prevReady?.();
      resolve();
    };
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    script.onerror = () => reject(new Error('Failed to load YouTube IFrame API'));
    document.head.appendChild(script);
  });

  return ytApiPromise;
}

function formatTime(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function inferBeats(cue: TimelineCue, nextCue: TimelineCue | undefined, bpm: number): number {
  if (cue.beats && cue.beats >= 1 && cue.beats <= 16) return cue.beats;
  if (nextCue && nextCue.t > cue.t) {
    const rawBeats = ((nextCue.t - cue.t) * bpm) / 60;
    if (rawBeats >= 6.2) return 8;
    if (rawBeats <= 2.5) return 2;
  }
  return 4;
}

export function initPracticePlayer(): void {
  const root = document.getElementById('practice-studio');
  const dataEl = document.getElementById('practice-data');
  if (!root || !dataEl) return;

  let payload: PracticePayload;
  try {
    payload = JSON.parse(dataEl.textContent || '{}') as PracticePayload;
  } catch {
    return;
  }

  const baseBpm = payload.bpm && payload.bpm >= 40 ? payload.bpm : 100;

  // Build timed steps with measure numbers & beat counts
  const ytSteps: MeasureStep[] = [];
  if (payload.timeline && payload.timeline.length > 0) {
    let measureCursor = 1;
    for (let i = 0; i < payload.timeline.length; i += 1) {
      const cue = payload.timeline[i];
      const beats = inferBeats(cue, payload.timeline[i + 1], baseBpm);
      ytSteps.push({
        chord: cue.chord,
        section: cue.section || '',
        beats,
        measureNum: measureCursor,
        t: cue.t,
      });
      measureCursor += Math.max(1, Math.round(beats / 4));
    }
  }

  // Build offline metronome steps: prefer detailed timed beats if provided, else 4-beat sections
  const metronomeSteps: MeasureStep[] = [];
  if (ytSteps.length > 0) {
    for (const s of ytSteps) {
      metronomeSteps.push({ ...s });
    }
  } else {
    let measureCursor = 1;
    for (const sec of payload.sections || []) {
      for (const chord of sec.chords) {
        metronomeSteps.push({
          chord,
          section: sec.name,
          beats: 4,
          measureNum: measureCursor,
        });
        measureCursor += 1;
      }
    }
  }

  if (metronomeSteps.length === 0 && ytSteps.length === 0) {
    root.hidden = true;
    return;
  }

  // UI elements
  const modeBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-practice-mode]')];
  const ytPanel = root.querySelector<HTMLElement>('#practice-yt-panel');
  const ytFacade = root.querySelector<HTMLButtonElement>('#practice-yt-facade');
  const ytSlot = root.querySelector<HTMLElement>('#practice-yt-slot');
  const syncDownBtn = root.querySelector<HTMLButtonElement>('#practice-sync-down');
  const syncUpBtn = root.querySelector<HTMLButtonElement>('#practice-sync-up');
  const syncValEl = root.querySelector<HTMLElement>('#practice-sync-val');
  const restartBtn = root.querySelector<HTMLButtonElement>('#practice-restart-btn');
  const playBtn = root.querySelector<HTMLButtonElement>('#practice-play-btn');
  const playLabel = root.querySelector<HTMLElement>('#practice-play-label');
  const muteBtn = root.querySelector<HTMLButtonElement>('#practice-mute-btn');
  const timeReadout = root.querySelector<HTMLElement>('#practice-time-readout');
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

  let speed = 1;
  let muted = false;
  let isPlaying = false;
  let activeIdx = 0;
  let currentBeat = 0;
  let loopA: number | null = null;
  let loopB: number | null = null;
  let syncOffsetSec = 0;
  let metronomeTimer = 0;
  let metronomeProgressRaf = 0;
  let metronomeStepStart = 0;
  let metronomeStepDurationMs = 1000;
  let currentStepProgress = 0;
  let userDraggingUntil = 0;
  let audioCtx: AudioContext | null = null;

  // YouTube state
  let ytPlayer: YTPlayerLike | null = null;
  let ytReady = false;
  let ytSyncRaf = 0;
  let lastYtRawTime = -1;
  let lastYtPerfNow = 0;

  function activeSteps(): MeasureStep[] {
    if (mode === 'youtube' && ytSteps.length > 0) return ytSteps;
    return metronomeSteps;
  }

  function formatChord(raw: string): string {
    let c = transposeChordToken(raw, semitones, payload.preferFlats);
    if (easyMode) c = simplifyChord(c);
    return c;
  }

  function updateSyncReadout() {
    if (!syncValEl) return;
    const sign = syncOffsetSec > 0.001 ? '+' : '';
    syncValEl.textContent = `${sign}${syncOffsetSec.toFixed(1)}s`;
  }

  function playClick(level: 'downbeat' | 'sub' | 'normal') {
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
      const freq = level === 'downbeat' ? 1140 : level === 'sub' ? 920 : 720;
      const vol = level === 'downbeat' ? 0.22 : level === 'sub' ? 0.16 : 0.11;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(vol, now);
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
            : `A–B: #${aStep?.measureNum ?? loopA + 1} → #${bStep?.measureNum ?? loopB + 1}`;
        loopStatus.textContent = label;
        loopStatus.hidden = false;
      } else if (loopA !== null) {
        const aStep = steps[loopA];
        loopStatus.textContent = `A: #${aStep?.measureNum ?? loopA + 1} …`;
        loopStatus.hidden = false;
      } else {
        loopStatus.hidden = true;
      }
    }

    if (timelineEl) {
      const cards = timelineEl.querySelectorAll<HTMLButtonElement>('.practice-measure');
      cards.forEach((card, i) => {
        const inLoop =
          loopA !== null && loopB !== null && i >= Math.min(loopA, loopB) && i <= Math.max(loopA, loopB);
        card.classList.toggle('is-in-loop', inLoop);
        card.classList.toggle('is-loop-a', loopA === i);
        card.classList.toggle('is-loop-b', loopB === i);
      });
    }
  }

  const PLAYHEAD_ANCHOR = 0.3;
  let lastScrollFrameTs = 0;
  let virtualScrollLeft: number | null = null;

  function scrollActiveCardIntoView(card: HTMLElement, progress = 0) {
    if (!timelineEl) return;
    const now = performance.now();
    if (now < userDraggingUntil) {
      virtualScrollLeft = null;
      lastScrollFrameTs = now;
      return;
    }

    const maxScroll = Math.max(0, timelineEl.scrollWidth - timelineEl.clientWidth);
    const playheadX = card.offsetLeft + card.offsetWidth * progress;
    const desiredScroll = Math.min(maxScroll, Math.max(0, playheadX - timelineEl.clientWidth * PLAYHEAD_ANCHOR));

    if (virtualScrollLeft === null || Math.abs(timelineEl.scrollLeft - virtualScrollLeft) > 3) {
      virtualScrollLeft = timelineEl.scrollLeft;
    }

    const dt = lastScrollFrameTs > 0 ? Math.min(0.05, Math.max(0.004, (now - lastScrollFrameTs) / 1000)) : 0.016;
    lastScrollFrameTs = now;

    const diff = desiredScroll - virtualScrollLeft;
    if (Math.abs(diff) > 0.25) {
      const alpha = 1 - Math.exp(-dt * 8.5);
      virtualScrollLeft += diff * alpha;
      timelineEl.scrollLeft = virtualScrollLeft;
    }
  }

  function updateMeasureBeatHighlight(card: HTMLElement, activeBeatIdx: number) {
    const cols = card.querySelectorAll<HTMLElement>('.measure-beat-col');
    cols.forEach((col, i) => {
      col.classList.toggle('is-beat-active', isPlaying && i === activeBeatIdx);
    });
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
      const currentCard = timelineEl.querySelector<HTMLElement>('.practice-measure.is-current');
      if (currentCard) {
        currentCard.style.setProperty('--step-progress', clamped.toFixed(4));
        const steps = activeSteps();
        const curStep = steps[activeIdx];
        if (curStep) {
          const beatIdx = Math.min(curStep.beats - 1, Math.floor(clamped * curStep.beats));
          updateMeasureBeatHighlight(currentCard, beatIdx);
          if (mode === 'youtube') {
            updateBeatDots(beatIdx % 4);
          }
        }
        if (isPlaying) {
          scrollActiveCardIntoView(currentCard, clamped);
        }
      }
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
      const secText = cur.section || t('practice.measure', { n: cur.measureNum });
      const beatsText = t('practice.beats', { n: cur.beats });
      sectionEl.textContent =
        cur.t !== undefined ? `${secText} · ${beatsText} · ${formatTime(cur.t)}` : `${secText} · ${beatsText}`;
    }

    if (miniDiagramEl) {
      miniDiagramEl.replaceChildren();
      const voicings = getGuitarVoicings(curChord);
      if (voicings[0]) {
        miniDiagramEl.appendChild(createChordDiagramSvg(curChord, voicings[0], { leftHanded }));
      }
    }

    if (timelineEl) {
      const cards = timelineEl.querySelectorAll<HTMLButtonElement>('.practice-measure');
      cards.forEach((card, i) => {
        const active = i === clampedIdx;
        if (active && !card.classList.contains('is-current')) {
          card.style.setProperty('--step-progress', '0');
        }
        card.classList.toggle('is-current', active);
        card.setAttribute('aria-current', active ? 'true' : 'false');
        if (!active) {
          card.style.removeProperty('--step-progress');
          card.querySelectorAll('.measure-beat-col.is-beat-active').forEach((el) => {
            el.classList.remove('is-beat-active');
          });
        } else if (!isPlaying && performance.now() >= userDraggingUntil) {
          const maxScroll = Math.max(0, timelineEl.scrollWidth - timelineEl.clientWidth);
          const targetScroll = Math.min(
            maxScroll,
            Math.max(0, card.offsetLeft - timelineEl.clientWidth * PLAYHEAD_ANCHOR),
          );
          virtualScrollLeft = targetScroll;
          timelineEl.scrollTo({ left: targetScroll, behavior: 'auto' });
        }
      });
    }
  }

  function renderTimeline() {
    if (!timelineEl) return;
    const steps = activeSteps();
    timelineEl.replaceChildren();

    const nowText = t('practice.now');
    let lastSec = '';

    steps.forEach((step, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'practice-measure';
      btn.dataset.stepIndex = String(idx);
      btn.style.setProperty('--beats', String(step.beats));

      const topRow = document.createElement('span');
      topRow.className = 'measure-top';

      const numSpan = document.createElement('span');
      numSpan.className = 'measure-num';
      numSpan.textContent = String(step.measureNum);
      topRow.appendChild(numSpan);

      if (step.section && step.section !== lastSec) {
        lastSec = step.section;
        const secSpan = document.createElement('span');
        secSpan.className = 'measure-sec';
        secSpan.textContent = step.section;
        topRow.appendChild(secSpan);
      }

      const cardInner = document.createElement('span');
      cardInner.className = 'measure-card-inner';

      const fill = document.createElement('span');
      fill.className = 'measure-fill';
      fill.setAttribute('aria-hidden', 'true');
      cardInner.appendChild(fill);

      const grid = document.createElement('span');
      grid.className = 'measure-grid';
      grid.setAttribute('aria-hidden', 'true');
      for (let b = 0; b < step.beats; b += 1) {
        const col = document.createElement('span');
        col.className = `measure-beat-col ${b > 0 && b % 4 === 0 ? 'is-barline' : ''}`;
        grid.appendChild(col);
      }
      cardInner.appendChild(grid);

      const body = document.createElement('span');
      body.className = 'measure-body';
      const chordStrong = document.createElement('strong');
      chordStrong.className = 'measure-chord';
      chordStrong.textContent = formatChord(step.chord);
      const beatsLabel = document.createElement('span');
      beatsLabel.className = 'measure-beats';
      beatsLabel.textContent = t('practice.beats', { n: step.beats });
      body.append(chordStrong, beatsLabel);
      cardInner.appendChild(body);

      const playhead = document.createElement('span');
      playhead.className = 'measure-playhead';
      playhead.setAttribute('aria-hidden', 'true');
      const nowPill = document.createElement('span');
      nowPill.className = 'measure-now-pill';
      nowPill.textContent = nowText;
      const needle = document.createElement('span');
      needle.className = 'measure-needle';
      playhead.append(nowPill, needle);
      cardInner.appendChild(playhead);

      btn.append(topRow, cardInner);

      btn.addEventListener('click', () => {
        userDraggingUntil = 0;
        activeIdx = idx;
        currentBeat = 0;
        renderSpotlight();
        setChordProgress(0);
        if (mode === 'metronome' && isPlaying) {
          stopMetronome();
          scheduleMetronomeTick();
          metronomeProgressRaf = window.requestAnimationFrame(tickMetronomeProgress);
        } else if (mode === 'youtube' && ytPlayer && ytReady && step.t !== undefined) {
          ytPlayer.seekTo(Math.max(0, step.t - syncOffsetSec), true);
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
      dot.classList.toggle('is-lit', isPlaying && i === beat);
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

    const curStep = steps[activeIdx];
    const totalBeats = curStep?.beats ?? 4;
    const beatMs = Math.max(180, Math.round((60000 / baseBpm) / speed));

    playClick(currentBeat === 0 ? 'downbeat' : currentBeat % 4 === 0 ? 'sub' : 'normal');
    updateBeatDots(currentBeat % 4);

    if (currentBeat === 0) {
      renderSpotlight();
      metronomeStepDurationMs = beatMs * totalBeats;
      metronomeStepStart = performance.now();
      setChordProgress(0);
    }

    metronomeTimer = window.setTimeout(() => {
      if (!isPlaying || mode !== 'metronome') return;
      currentBeat += 1;
      if (currentBeat >= totalBeats) {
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
    lastYtRawTime = -1;
  }

  function pollYouTubeSync() {
    if (!ytPlayer || !ytReady || mode !== 'youtube') return;
    const rawTime = ytPlayer.getCurrentTime?.() ?? 0;
    const nowPerf = performance.now();
    if (lastYtRawTime < 0 || Math.abs(rawTime - lastYtRawTime) > 0.002) {
      lastYtRawTime = rawTime;
      lastYtPerfNow = nowPerf;
    }
    const elapsedSinceTick = isPlaying
      ? Math.min(0.35, ((nowPerf - lastYtPerfNow) / 1000) * speed)
      : 0;
    const smoothRawTime = lastYtRawTime + elapsedSinceTick;
    const curTime = Math.max(0, smoothRawTime + syncOffsetSec);
    const totalDur = ytPlayer.getDuration?.() ?? 0;
    const steps = ytSteps;

    if (timeReadout) {
      timeReadout.hidden = false;
      timeReadout.textContent =
        totalDur > 0 ? `${formatTime(rawTime)} / ${formatTime(totalDur)}` : formatTime(rawTime);
    }

    // Enforce A-B loop on YouTube playback
    if (loopA !== null && loopB !== null && steps.length > 0) {
      const startIdx = Math.min(loopA, loopB);
      const endIdx = Math.max(loopA, loopB);
      const startT = steps[startIdx]?.t ?? 0;
      const endStep = steps[endIdx];
      const nextAfterEnd =
        steps[endIdx + 1]?.t ?? (endStep?.t ?? 0) + ((60 / baseBpm) * (endStep?.beats ?? 4));
      if (curTime >= nextAfterEnd - 0.12) {
        ytPlayer.seekTo(Math.max(0, startT - syncOffsetSec), true);
      }
    }

    // Find current chord cue matching curTime and update playhead & progress
    if (steps.length > 0) {
      let found = 0;
      for (let i = 0; i < steps.length; i += 1) {
        if ((steps[i].t ?? 0) <= curTime + 0.08) {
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
      const fallbackDur = (60 / baseBpm) * (steps[found]?.beats ?? 4);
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
    if (timeReadout) timeReadout.hidden = mode !== 'youtube';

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
      if (tStart !== undefined) ytPlayer.seekTo(Math.max(0, tStart - syncOffsetSec), true);
      if (autoStart) ytPlayer.playVideo();
    } else if (mode === 'metronome' && autoStart) {
      startMetronome();
    } else if (mode === 'youtube' && autoStart) {
      void mountYouTubePlayer(true);
    }
  }

  // Pause auto-follow briefly when user drags/scrolls the timeline manually
  const pauseAutoFollow = () => {
    userDraggingUntil = performance.now() + 2500;
  };
  timelineEl?.addEventListener('pointerdown', pauseAutoFollow, { passive: true });
  timelineEl?.addEventListener('touchstart', pauseAutoFollow, { passive: true });
  timelineEl?.addEventListener('wheel', pauseAutoFollow, { passive: true });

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

  syncDownBtn?.addEventListener('click', () => {
    syncOffsetSec = Math.max(-10.0, Math.round((syncOffsetSec - 0.1) * 10) / 10);
    updateSyncReadout();
  });

  syncUpBtn?.addEventListener('click', () => {
    syncOffsetSec = Math.min(10.0, Math.round((syncOffsetSec + 0.1) * 10) / 10);
    updateSyncReadout();
  });

  restartBtn?.addEventListener('click', () => {
    const steps = activeSteps();
    const targetIdx = loopA !== null && loopB !== null ? Math.min(loopA, loopB) : 0;
    userDraggingUntil = 0;
    activeIdx = targetIdx;
    currentBeat = 0;
    renderSpotlight();
    setChordProgress(0);
    if (mode === 'metronome' && isPlaying) {
      stopMetronome();
      scheduleMetronomeTick();
      metronomeProgressRaf = window.requestAnimationFrame(tickMetronomeProgress);
    } else if (mode === 'youtube' && ytPlayer && ytReady) {
      const targetT = steps[targetIdx]?.t ?? 0;
      ytPlayer.seekTo(Math.max(0, targetT - syncOffsetSec), true);
    }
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
        const steps = activeSteps();
        const totalBeats = steps[activeIdx]?.beats ?? 4;
        const beatMs = Math.max(180, Math.round((60000 / baseBpm) / speed));
        metronomeStepDurationMs = beatMs * totalBeats;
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
    if (mode === 'youtube' && !ytReady) {
      switchMode('metronome');
    }
    selectMainLoop(detail?.speed ?? 0.75, true);
  });

  window.addEventListener('open-chords:lang-change', () => {
    if (playLabel) playLabel.textContent = isPlaying ? t('chart.pause') : t('practice.play');
    if (muteBtn) muteBtn.textContent = muted ? t('practice.muted') : t('practice.sound');
    renderTimeline();
  });

  window.addEventListener('pagehide', stopPlayback);

  // Initialize UI
  updateSyncReadout();
  updateBpmReadout();
  switchMode(mode);
}

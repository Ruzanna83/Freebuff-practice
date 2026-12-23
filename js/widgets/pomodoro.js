import * as storage from '../storage.js';

const WORK_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

const FALLBACK = {
  phase: 'work',
  remaining: WORK_SECONDS,
  running: false,
  completed: 0,
};

let state = { ...FALLBACK };
let timerId = null;

function phaseDuration(phase) {
  return phase === 'break' ? BREAK_SECONDS : WORK_SECONDS;
}

function normalize(raw) {
  const phase = raw && raw.phase === 'break' ? 'break' : 'work';
  const max = phaseDuration(phase);
  const remainingValue = raw && Number.isFinite(raw.remaining) ? Math.floor(raw.remaining) : max;
  const completedValue = raw && Number.isFinite(raw.completed) ? Math.floor(raw.completed) : 0;

  return {
    phase,
    remaining: Math.min(max, Math.max(1, remainingValue)),
    running: Boolean(raw && raw.running),
    completed: Math.max(0, completedValue),
  };
}

function save() {
  storage.set('pomodoro', state);
}

function clearTimer() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export default {
  id: 'pomodoro',
  title: 'Таймер Pomodoro',

  init() {
    state = normalize(storage.get('pomodoro', FALLBACK));
  },

  render(container) {
    clearTimer();

    const phaseEl = document.createElement('p');
    phaseEl.className = 'pomodoro-phase';

    const timeEl = document.createElement('p');
    timeEl.className = 'pomodoro-time';

    const countEl = document.createElement('p');
    countEl.className = 'pomodoro-count';

    const controls = document.createElement('div');
    controls.className = 'pomodoro-controls';

    const startBtn = document.createElement('button');
    startBtn.type = 'button';
    startBtn.className = 'pomodoro-start';
    startBtn.textContent = 'Старт';

    const pauseBtn = document.createElement('button');
    pauseBtn.type = 'button';
    pauseBtn.className = 'pomodoro-pause';
    pauseBtn.textContent = 'Пауза';

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'pomodoro-reset';
    resetBtn.textContent = 'Сброс';

    controls.append(startBtn, pauseBtn, resetBtn);
    container.append(phaseEl, timeEl, countEl, controls);

    function paint() {
      const onBreak = state.phase === 'break';
      phaseEl.textContent = onBreak ? 'Отдых' : 'Работа';
      phaseEl.classList.toggle('pomodoro-phase-break', onBreak);
      timeEl.textContent = formatTime(state.remaining);
      countEl.textContent = `Завершено рабочих циклов: ${state.completed}`;
      startBtn.disabled = state.running;
      pauseBtn.disabled = !state.running;
    }

    function finishPhase() {
      if (state.phase === 'work') {
        state.completed += 1;
        state.phase = 'break';
        state.remaining = BREAK_SECONDS;
        return;
      }

      state.phase = 'work';
      state.remaining = WORK_SECONDS;
    }

    function tick() {
      if (!state.running) return;

      state.remaining -= 1;
      if (state.remaining <= 0) finishPhase();
      save();
      paint();
    }

    function startTicking() {
      if (timerId !== null) return;
      timerId = setInterval(tick, 1000);
    }

    function start() {
      if (state.running) return;
      state.running = true;
      save();
      paint();
      startTicking();
    }

    function pause() {
      if (!state.running) return;
      state.running = false;
      clearTimer();
      save();
      paint();
    }

    function reset() {
      clearTimer();
      state.phase = 'work';
      state.remaining = WORK_SECONDS;
      state.running = false;
      save();
      paint();
    }

    startBtn.addEventListener('click', start);
    pauseBtn.addEventListener('click', pause);
    resetBtn.addEventListener('click', reset);

    paint();
    if (state.running) startTicking();
  },
};

/**
 * ============================================================================
 * REPRODUCTOR DE ANIMACIONES (LOOPS) Y SECUENCIADOR PERSONALIZADO
 * Control de ciclos predefinidos y bucles dinámicos en runtime.
 * Modos: 'loop' (continuo), 'pingpong' (ida y vuelta), 'oneshot' (disparo único).
 * ============================================================================
 */

import { state } from './state.js';
import { dom, showToast } from './dom.js';
import { ANIMATION_LOOPS } from './constants.js';
import { selectFrame, registerStopAnimationCallback, registerStartAnimationCallback, renderFramesCatalog } from './catalog.js';

let customLoopQueueRenderer = null;

export function registerCustomLoopQueueRenderer(fn) {
  customLoopQueueRenderer = fn;
}

export function stopAnimationLoop() {
  if (state.loopTimer) {
    clearInterval(state.loopTimer);
    state.loopTimer = null;
  }
  state.activeLoop = null;
  if (dom.btnStopAnim) {
    dom.btnStopAnim.classList.add('hidden');
  }
  document.querySelectorAll('.loop-btn').forEach(btn => {
    btn.classList.remove('border-ctp-blue', 'bg-ctp-blue/15');
  });
  const btnPlayCustom = document.getElementById('btn-play-custom-loop');
  if (btnPlayCustom) {
    btnPlayCustom.classList.remove('bg-ctp-green', 'text-ctp-crust');
    btnPlayCustom.classList.add('bg-ctp-blue', 'text-ctp-crust');
    btnPlayCustom.textContent = 'Reproducir';
  }
  if (state.currentCategory === 'states') {
    renderFramesCatalog();
  }
}

registerStopAnimationCallback(stopAnimationLoop);

export function getNextPingPongIndex(currIdx, dir, length) {
  if (length <= 1) return { nextIdx: 0, nextDir: 1 };
  let next = currIdx + dir;
  let nextDir = dir;
  if (next >= length) {
    next = Math.max(0, length - 2);
    nextDir = -1;
  } else if (next < 0) {
    next = Math.min(length - 1, 1);
    nextDir = 1;
  }
  return { nextIdx: next, nextDir };
}

export function getNextFrameIndex(currIdx, dir, length, mode) {
  if (mode === 'oneshot') {
    const next = currIdx + 1;
    return { nextIdx: next >= length ? length - 1 : next, nextDir: 1, isDone: next >= length };
  }
  if (mode === 'pingpong') {
    const { nextIdx, nextDir } = getNextPingPongIndex(currIdx, dir, length);
    return { nextIdx, nextDir, isDone: false };
  }
  return { nextIdx: (currIdx + 1) % length, nextDir: 1, isDone: false };
}

export function startAnimationLoop(loopName) {
  stopAnimationLoop();
  const sequence = ANIMATION_LOOPS[loopName];
  if (!sequence) return;

  const validFrames = sequence.filter(f => state.atlas.frames[f]);
  if (validFrames.length === 0) {
    showToast('El JSON actual no contiene los frames de este ciclo', 'error');
    return;
  }

  state.activeLoop = loopName;
  state.loopIndex = 0;
  if (dom.btnStopAnim) dom.btnStopAnim.classList.remove('hidden');

  document.querySelectorAll('.loop-btn').forEach(btn => {
    if (btn.dataset.loop === loopName) {
      btn.classList.add('border-ctp-blue', 'bg-ctp-blue/15');
    } else {
      btn.classList.remove('border-ctp-blue', 'bg-ctp-blue/15');
    }
  });

  if (state.currentCategory === 'states') {
    renderFramesCatalog();
  }

  const tick = () => {
    const frameKey = validFrames[state.loopIndex];
    selectFrame(frameKey);
    state.loopIndex = (state.loopIndex + 1) % validFrames.length;
  };

  tick();
  state.loopTimer = setInterval(tick, 1000 / state.fps);
}

registerStartAnimationCallback(startAnimationLoop);

export function startCustomAnimationLoop() {
  const frames = state.customLoop.frames.filter(f => state.atlas.frames[f]);
  if (frames.length === 0) {
    showToast('Añade al menos un fotograma válido a la secuencia', 'error');
    return;
  }

  stopAnimationLoop();
  state.activeLoop = 'custom';
  state.customLoop.currentIndex = 0;
  state.customLoop.pingpongDir = 1;

  if (dom.btnStopAnim) dom.btnStopAnim.classList.remove('hidden');
  const btnPlayCustom = document.getElementById('btn-play-custom-loop');
  if (btnPlayCustom) {
    btnPlayCustom.classList.remove('bg-ctp-blue');
    btnPlayCustom.classList.add('bg-ctp-green');
    btnPlayCustom.textContent = 'En reproducción...';
  }

  const tick = () => {
    const current = state.customLoop.currentIndex;
    selectFrame(frames[current]);

    const { nextIdx, nextDir, isDone } = getNextFrameIndex(
      current,
      state.customLoop.pingpongDir,
      frames.length,
      state.customLoop.mode
    );

    if (isDone) {
      stopAnimationLoop();
      showToast('Secuencia One-shot finalizada', 'info');
      return;
    }

    state.customLoop.currentIndex = nextIdx;
    state.customLoop.pingpongDir = nextDir;
  };

  tick();
  const fps = Math.max(1, Math.min(60, state.customLoop.fps || 8));
  state.loopTimer = setInterval(tick, 1000 / fps);
}

export function addFrameToCustomLoop(frameKey) {
  if (!state.atlas.frames[frameKey]) {
    showToast('El fotograma no existe en el atlas', 'error');
    return;
  }
  state.customLoop.frames.push(frameKey);
  if (customLoopQueueRenderer) customLoopQueueRenderer();
  showToast(`Frame añadido (${state.customLoop.frames.length} en cola)`, 'info');
}

export function removeFrameFromCustomLoop(index) {
  if (index >= 0 && index < state.customLoop.frames.length) {
    state.customLoop.frames.splice(index, 1);
    if (customLoopQueueRenderer) customLoopQueueRenderer();
  }
}

export function clearCustomLoop() {
  state.customLoop.frames = [];
  if (state.activeLoop === 'custom') stopAnimationLoop();
  if (customLoopQueueRenderer) customLoopQueueRenderer();
  showToast('Secuencia personalizada vaciada', 'info');
}

/**
 * Crea un chip de previsualización para un fotograma en la cola de animación.
 */
function createQueueChip(frameKey, idx) {
  const chip = document.createElement('div');
  chip.className = 'flex items-center gap-1.5 px-2 py-1 rounded bg-ctp-surface0 border border-ctp-surface1 shrink-0 text-xs text-ctp-text';

  const canvas = document.createElement('canvas');
  canvas.width = 24;
  canvas.height = 24;
  canvas.className = 'pixelated w-6 h-6 rounded bg-ctp-base border border-ctp-surface1 shrink-0';
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const entry = state.atlas.frames[frameKey];
  if (state.sheetImage && entry) {
    const { x, y, w, h } = entry.frame;
    ctx.drawImage(state.sheetImage, x, y, w, h, 0, 0, 24, 24);
  }

  const label = document.createElement('span');
  label.className = 'font-mono text-[10px] truncate max-w-[80px]';
  label.textContent = `${idx + 1}: ${frameKey.replace('.png', '')}`;

  const delBtn = document.createElement('button');
  delBtn.type = 'button';
  delBtn.className = 'text-ctp-red hover:text-ctp-text text-xs font-bold px-1 rounded transition';
  delBtn.textContent = '×';
  delBtn.title = 'Eliminar fotograma';
  delBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    removeFrameFromCustomLoop(idx);
  });

  chip.appendChild(canvas);
  chip.appendChild(label);
  chip.appendChild(delBtn);
  return chip;
}

/**
 * Renderiza la lista visual de fotogramas en la cola personalizada.
 */
export function renderCustomLoopQueue() {
  if (!dom.customLoopFrames || !dom.customLoopCount) return;
  const frames = state.customLoop.frames;
  dom.customLoopCount.textContent = frames.length;

  if (frames.length === 0) {
    dom.customLoopFrames.innerHTML = '<span class="text-xs text-ctp-subtext0 italic px-2">No hay fotogramas en la secuencia. Haz clic en "+ Añadir Frame".</span>';
    return;
  }

  dom.customLoopFrames.innerHTML = '';
  frames.forEach((frameKey, idx) => {
    dom.customLoopFrames.appendChild(createQueueChip(frameKey, idx));
  });
}

/**
 * Enlaza los eventos de usuario del Secuenciador de Loops Personalizado.
 */
export function initLoopBuilderEvents() {
  registerCustomLoopQueueRenderer(renderCustomLoopQueue);

  if (dom.selectLoopMode) {
    dom.selectLoopMode.addEventListener('change', (e) => {
      state.customLoop.mode = e.target.value;
    });
  }

  if (dom.customFpsSlider) {
    dom.customFpsSlider.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      state.customLoop.fps = val;
      if (dom.customFpsVal) dom.customFpsVal.textContent = `${val} FPS`;
    });
  }

  if (dom.btnAddFrameLoop) {
    dom.btnAddFrameLoop.addEventListener('click', () => {
      if (state.activeFrame) {
        addFrameToCustomLoop(state.activeFrame);
      }
    });
  }

  if (dom.btnClearLoop) {
    dom.btnClearLoop.addEventListener('click', clearCustomLoop);
  }

  if (dom.btnPlayCustomLoop) {
    dom.btnPlayCustomLoop.addEventListener('click', () => {
      if (state.activeLoop === 'custom') {
        stopAnimationLoop();
      } else {
        startCustomAnimationLoop();
      }
    });
  }
}


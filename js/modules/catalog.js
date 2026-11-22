/**
 * ============================================================================
 * CATÁLOGO DE FOTOGRAMAS Y NAVEGACIÓN
 * Filtrado dinámico por categorías (Cuboide o Filas Slicer/Genérico),
 * render de pestañas adaptativas y selección de frame.
 * ============================================================================
 */

import { state, getActiveCharacter } from './state.js';
import { dom, updateHeaderIndicators, updatePresetLoopsVisibility, showToast } from './dom.js';
import { FRAME_LABELS, ANIMATION_LOOPS } from './constants.js';
import { renderMainCanvas } from './renderer.js';

// Import dinámico / referencia a stopAnimationLoop para evitar dependencia circular
let stopAnimationCallback = null;
let startAnimationCallback = null;

export function registerStopAnimationCallback(cb) {
  stopAnimationCallback = cb;
}

export function registerStartAnimationCallback(cb) {
  startAnimationCallback = cb;
}

export const CUBOIDE_CATEGORIES = [
  { id: 'bases', label: 'Poses Base', prefix: 'base_' },
  { id: 'faces', label: 'Expresiones', prefix: 'face_' },
  { id: 'fx', label: 'Efectos (FX)', prefix: 'fx_' },
  { id: 'states', label: 'Secuencias', prefix: 'state_' }
];

/**
 * Determina si el atlas cargado corresponde a la convención procedural de Cuboide.
 */
export function isCuboideAtlas() {
  const allKeys = Object.keys(state.atlas?.frames || {});
  const prefixes = ['base_', 'face_', 'fx_', 'walk_', 'arm_', 'turnaround_', 'state_', 'emotion_'];
  return allKeys.some(k => prefixes.some(p => k.startsWith(p)));
}

/**
 * Agrupa los valores de fila (coordenada Y) únicos de un atlas genérico.
 */
export function getAtlasRowGroups() {
  const allKeys = Object.keys(state.atlas?.frames || {});
  return [...new Set(allKeys.map(k => state.atlas.frames[k]?.frame?.y).filter(y => typeof y === 'number'))].sort((a, b) => a - b);
}

/**
 * Retorna la lista de pestañas aplicables según la estructura del atlas activo.
 */
export function getAvailableCategories() {
  if (isCuboideAtlas()) return CUBOIDE_CATEGORIES;
  const rows = getAtlasRowGroups();
  const tabs = [{ id: 'all', label: 'Todas' }];
  rows.forEach((y, idx) => tabs.push({ id: `row_${idx}`, label: `Fila ${idx}`, y }));
  return tabs;
}

/**
 * Renderiza dinámicamente las pestañas de categorías en el DOM.
 */
export function renderCategoryTabs() {
  const container = dom.catalogTabs || document.getElementById('catalog-tabs');
  if (!container) return;

  const categories = getAvailableCategories();
  const validIds = categories.map(c => c.id);
  if (!validIds.includes(state.currentCategory)) {
    state.currentCategory = validIds[0] || 'bases';
  }

  container.innerHTML = '';
  categories.forEach(cat => {
    const isActive = cat.id === state.currentCategory;
    const btn = document.createElement('button');
    btn.dataset.cat = cat.id;
    btn.className = `cat-tab px-2.5 py-1.5 rounded-lg font-medium transition truncate text-xs ${
      isActive ? 'active bg-ctp-blue text-ctp-crust font-semibold shadow-sm' : 'text-ctp-subtext0 hover:bg-ctp-surface0 hover:text-ctp-text'
    }`;
    btn.textContent = cat.label;
    btn.addEventListener('click', () => {
      if (state.currentCategory === cat.id) return;
      state.currentCategory = cat.id;
      renderFramesCatalog();
    });
    container.appendChild(btn);
  });
}

/**
 * Filtra las claves de fotogramas según la categoría seleccionada.
 */
export function getFramesByCategory(cat) {
  const allKeys = Object.keys(state.atlas?.frames || {});
  if (allKeys.length === 0) return [];

  if (isCuboideAtlas()) {
    if (cat === 'bases') return allKeys.filter(k => state.atlas.frames[k]?.category === 'bases' || k.startsWith('base_') || k.startsWith('walk_') || k.startsWith('arm_') || k.startsWith('turnaround_'));
    if (cat === 'faces') return allKeys.filter(k => state.atlas.frames[k]?.category === 'faces' || k.startsWith('face_') || k.startsWith('emotion_'));
    if (cat === 'fx') return allKeys.filter(k => state.atlas.frames[k]?.category === 'fx' || k.startsWith('fx_'));
    if (cat === 'states') {
      const char = getActiveCharacter();
      const loops = char?.animations ? Object.keys(char.animations) : null;
      return (loops && loops.length > 0) ? loops : Object.keys(ANIMATION_LOOPS);
    }
    return allKeys;
  }

  if (!cat || cat === 'all') return allKeys;
  if (cat.startsWith('row_')) {
    const rowIndex = parseInt(cat.replace('row_', ''), 10);
    const targetY = getAtlasRowGroups()[rowIndex];
    if (typeof targetY === 'number') {
      const filtered = allKeys.filter(k => state.atlas.frames[k]?.frame?.y === targetY);
      if (filtered.length > 0) return filtered;
    }
    return allKeys.filter(k => k.startsWith(`slice_${rowIndex}_`));
  }
  return allKeys;
}

export function selectFrame(frameKey) {
  if (!state.atlas.frames[frameKey]) return;
  state.activeFrame = frameKey;
  renderMainCanvas();
  renderFramesCatalog();
  updateHeaderIndicators();
}

function createThumbnail(entry) {
  const thumb = document.createElement('canvas');
  thumb.width = 32;
  thumb.height = 32;
  thumb.className = 'pixelated w-9 h-9 rounded bg-ctp-base border border-ctp-surface1 shrink-0';
  const tCtx = thumb.getContext('2d');
  tCtx.imageSmoothingEnabled = false;
  if (state.sheetImage && entry?.frame) {
    const { x, y, w, h } = entry.frame;
    tCtx.drawImage(state.sheetImage, x, y, w, h, 0, 0, 32, 32);
  }
  return thumb;
}

function renderFrameCard(key, isSelected, activeStyle, title, subtitle, onClick) {
  const entry = state.atlas.frames[key];
  const card = document.createElement('button');
  card.className = `frame-card flex items-center gap-2.5 p-2 rounded-lg border text-left transition ${
    isSelected ? activeStyle : 'bg-ctp-crust/80 hover:bg-ctp-surface0 border-ctp-surface0'
  }`;
  const thumb = createThumbnail(entry);
  const info = document.createElement('div');
  info.className = 'min-w-0 flex-1';
  info.innerHTML = `
    <div class="text-xs font-medium truncate ${isSelected ? 'font-semibold text-ctp-blue' : 'text-ctp-text'}">${title}</div>
    <div class="text-[10px] text-ctp-subtext0 truncate">${subtitle}</div>
  `;
  card.appendChild(thumb);
  card.appendChild(info);
  card.addEventListener('click', onClick);
  dom.framesGrid.appendChild(card);
}

function renderBasesCatalog(keys) {
  keys.forEach(key => {
    const entry = state.atlas.frames[key];
    const isSelected = key === state.activeFrame;
    const title = FRAME_LABELS[key] || key.replace('.png', '');
    const subtitle = `x:${entry.frame.x}, y:${entry.frame.y}`;
    renderFrameCard(key, isSelected, 'bg-ctp-blue/15 border-ctp-blue ring-1 ring-ctp-blue/50', title, subtitle, () => {
      if (stopAnimationCallback) stopAnimationCallback();
      selectFrame(key);
    });
  });
}

function renderFacesCatalog(keys) {
  keys.forEach(key => {
    const exprId = key.replace('face_', '').replace('emotion_', '').replace('.png', '');
    const isActive = state.layerConfig.enabled && state.layerConfig.expression === exprId;
    const title = FRAME_LABELS[key] || key.replace('.png', '');
    const subtitle = isActive ? 'Activa en maniquí' : 'Clic para aplicar';
    renderFrameCard(key, isActive, 'bg-ctp-mauve/20 border-ctp-mauve ring-1 ring-ctp-mauve/50', title, subtitle, () => {
      state.layerConfig.expression = exprId;
      state.layerConfig.enabled = true;
      if (dom.selectExpression) dom.selectExpression.value = exprId;
      if (state.activeFrame.startsWith('face_') || state.activeFrame.startsWith('fx_')) state.activeFrame = 'base_front.png';
      renderMainCanvas();
      renderFramesCatalog();
      showToast(`Expresión "${title}" aplicada al visor`, 'info');
    });
  });
}

function renderFxControls() {
  const fxControls = [
    { name: 'Sombra en Suelo', desc: 'Sombra elíptica con canal alfa', active: state.layerConfig.showShadow, toggle: () => {
      state.layerConfig.showShadow = !state.layerConfig.showShadow;
      if (dom.toggleShadow) dom.toggleShadow.checked = state.layerConfig.showShadow;
    }},
    { name: 'Partículas y FX', desc: 'Polvo de suelo y destellos', active: state.layerConfig.showFx, toggle: () => {
      state.layerConfig.showFx = !state.layerConfig.showFx;
      if (dom.toggleFx) dom.toggleFx.checked = state.layerConfig.showFx;
    }}
  ];
  fxControls.forEach(ctrl => {
    const card = document.createElement('div');
    card.className = `flex items-center justify-between p-2.5 rounded-lg border transition ${
      ctrl.active ? 'bg-ctp-teal/15 border-ctp-teal/40' : 'bg-ctp-crust/80 border-ctp-surface0'
    }`;
    card.innerHTML = `
      <div class="min-w-0 pr-2">
        <div class="text-xs font-semibold ${ctrl.active ? 'text-ctp-teal' : 'text-ctp-text'}">${ctrl.name}</div>
        <div class="text-[10px] text-ctp-subtext0 truncate">${ctrl.desc}</div>
      </div>
      <button type="button" class="px-2.5 py-1 text-xs rounded font-medium transition ${
        ctrl.active ? 'bg-ctp-teal text-ctp-crust font-semibold' : 'bg-ctp-surface0 text-ctp-subtext1 hover:text-ctp-text'
      }">${ctrl.active ? 'Activo' : 'Inactivo'}</button>
    `;
    card.querySelector('button').addEventListener('click', () => {
      ctrl.toggle();
      renderMainCanvas();
      renderFramesCatalog();
    });
    dom.framesGrid.appendChild(card);
  });
}

function renderFxCatalog(keys) {
  renderFxControls();
  keys.forEach(key => {
    const entry = state.atlas.frames[key];
    const isSelected = key === state.activeFrame;
    const title = FRAME_LABELS[key] || key.replace('.png', '');
    const subtitle = `x:${entry.frame.x}, y:${entry.frame.y}`;
    renderFrameCard(key, isSelected, 'bg-ctp-teal/15 border-ctp-teal ring-1 ring-ctp-teal/50', title, subtitle, () => {
      if (stopAnimationCallback) stopAnimationCallback();
      selectFrame(key);
    });
  });
}

function renderSequencesCatalog() {
  const loops = [
    { key: 'idle', name: 'Reposo (Idle)', desc: 'Respiración suave del maniquí', count: ANIMATION_LOOPS.idle?.length || 2 },
    { key: 'walk', name: 'Caminata Bípeda', desc: 'Ciclo completo de 4 pasos', count: ANIMATION_LOOPS.walk?.length || 4 },
    { key: 'turnaround', name: 'Giro 360°', desc: 'Rotación orbital del personaje', count: ANIMATION_LOOPS.turnaround?.length || 6 },
    { key: 'celebration', name: 'Celebración', desc: 'Salto festivo con brazos en alto', count: ANIMATION_LOOPS.celebration?.length || 4 }
  ];
  loops.forEach(loop => {
    const isPlaying = state.activeLoop === loop.key;
    const card = document.createElement('div');
    card.className = `flex flex-col gap-2 p-3 rounded-lg border transition ${
      isPlaying ? 'bg-ctp-blue/15 border-ctp-blue ring-1 ring-ctp-blue/50' : 'bg-ctp-crust/80 border-ctp-surface0'
    }`;
    card.innerHTML = `
      <div class="flex items-center justify-between">
        <span class="text-xs font-semibold ${isPlaying ? 'text-ctp-blue' : 'text-ctp-text'}">${loop.name}</span>
        <span class="text-[10px] font-mono px-1.5 py-0.5 rounded ${
          isPlaying ? 'bg-ctp-green/20 text-ctp-green font-semibold animate-pulse' : 'bg-ctp-surface0 text-ctp-subtext0'
        }">${isPlaying ? 'Reproduciendo' : `${loop.count} f`}</span>
      </div>
      <p class="text-[11px] text-ctp-subtext0">${loop.desc}</p>
      <div class="pt-1 flex items-center justify-end">
        <button type="button" class="btn-loop-action px-3 py-1 text-xs rounded-md font-semibold transition ${
          isPlaying ? 'bg-ctp-red text-ctp-crust hover:bg-ctp-red/90' : 'bg-ctp-blue text-ctp-crust hover:bg-ctp-blue/90'
        }">${isPlaying ? 'Detener' : 'Reproducir'}</button>
      </div>
    `;
    card.querySelector('.btn-loop-action').addEventListener('click', () => {
      if (isPlaying) {
        if (stopAnimationCallback) stopAnimationCallback();
      } else if (startAnimationCallback) {
        startAnimationCallback(loop.key);
      }
      renderFramesCatalog();
    });
    dom.framesGrid.appendChild(card);
  });
}

/**
 * Renderiza el catálogo de fotogramas según la categoría seleccionada.
 */
export function renderFramesCatalog() {
  renderCategoryTabs();
  updateHeaderIndicators();
  updatePresetLoopsVisibility();

  if (!dom.framesGrid) return;
  dom.framesGrid.innerHTML = '';

  const cat = state.currentCategory;
  if (isCuboideAtlas()) {
    if (cat === 'bases') return renderBasesCatalog(getFramesByCategory('bases'));
    if (cat === 'faces') return renderFacesCatalog(getFramesByCategory('faces'));
    if (cat === 'fx') return renderFxCatalog(getFramesByCategory('fx'));
    if (cat === 'states') return renderSequencesCatalog();
  }

  // Atlas Genérico / Slicer
  renderBasesCatalog(getFramesByCategory(cat));
}

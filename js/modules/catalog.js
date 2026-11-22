/**
 * ============================================================================
 * CATÁLOGO DE FOTOGRAMAS Y NAVEGACIÓN
 * Filtrado dinámico por categorías (Cuboide o Filas Slicer/Genérico),
 * render de pestañas adaptativas y selección de frame.
 * ============================================================================
 */

import { state } from './state.js';
import { dom, updateHeaderIndicators, updatePresetLoopsVisibility } from './dom.js';
import { FRAME_LABELS } from './constants.js';
import { renderMainCanvas } from './renderer.js';

// Import dinámico / referencia a stopAnimationLoop para evitar dependencia circular
let stopAnimationCallback = null;

export function registerStopAnimationCallback(cb) {
  stopAnimationCallback = cb;
}

export const CUBOIDE_CATEGORIES = [
  { id: 'turnaround', label: 'Vistas', prefix: 'turnaround_' },
  { id: 'states', label: 'Estados', prefix: 'state_' },
  { id: 'emotions', label: 'Emociones', prefix: 'emotion_' },
  { id: 'arms', label: 'Brazos', prefix: 'arms_' }
];

/**
 * Determina si el atlas cargado corresponde a la convención procedural de Cuboide.
 */
export function isCuboideAtlas() {
  const allKeys = Object.keys(state.atlas?.frames || {});
  return CUBOIDE_CATEGORIES.some(cat => allKeys.some(k => k.startsWith(cat.prefix)));
}

/**
 * Agrupa los valores de fila (coordenada Y) únicos de un atlas genérico.
 */
export function getAtlasRowGroups() {
  const allKeys = Object.keys(state.atlas?.frames || {});
  const yValues = [...new Set(
    allKeys
      .map(k => state.atlas.frames[k]?.frame?.y)
      .filter(y => typeof y === 'number')
  )].sort((a, b) => a - b);
  return yValues;
}

/**
 * Retorna la lista de pestañas aplicables según la estructura del atlas activo.
 */
export function getAvailableCategories() {
  const allKeys = Object.keys(state.atlas?.frames || {});
  if (isCuboideAtlas()) {
    const presentCuboide = CUBOIDE_CATEGORIES.filter(cat => allKeys.some(k => k.startsWith(cat.prefix)));
    return presentCuboide.length > 0 ? presentCuboide : CUBOIDE_CATEGORIES;
  }

  // Atlas Genérico / Slicer: agrupación automática por filas
  const rows = getAtlasRowGroups();
  const tabs = [{ id: 'all', label: 'Todas' }];
  rows.forEach((y, idx) => {
    tabs.push({ id: `row_${idx}`, label: `Fila ${idx}`, y });
  });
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
    state.currentCategory = validIds[0] || 'turnaround';
  }

  container.innerHTML = '';
  categories.forEach(cat => {
    const isActive = cat.id === state.currentCategory;
    const btn = document.createElement('button');
    btn.dataset.cat = cat.id;
    btn.className = `cat-tab px-2.5 py-1.5 rounded-lg font-medium transition truncate text-xs ${
      isActive
        ? 'active bg-ctp-blue text-ctp-crust font-semibold shadow-sm'
        : 'text-ctp-subtext0 hover:bg-ctp-surface0 hover:text-ctp-text'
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
    const prefixes = {
      turnaround: 'turnaround_',
      states: 'state_',
      emotions: 'emotion_',
      arms: 'arms_'
    };
    const prefix = prefixes[cat];
    if (prefix) {
      const filtered = allKeys.filter(k => k.startsWith(prefix));
      if (filtered.length > 0) return filtered;
    }
    return allKeys;
  }

  // Atlas Genérico o Slicer
  if (!cat || cat === 'all') {
    return allKeys;
  }

  if (cat.startsWith('row_')) {
    const rowIndex = parseInt(cat.replace('row_', ''), 10);
    const rows = getAtlasRowGroups();
    const targetY = rows[rowIndex];

    if (typeof targetY === 'number') {
      const filtered = allKeys.filter(k => state.atlas.frames[k]?.frame?.y === targetY);
      if (filtered.length > 0) return filtered;
    }

    // Fallback por convención slice_r_c
    const slicePrefix = `slice_${rowIndex}_`;
    const sliceFiltered = allKeys.filter(k => k.startsWith(slicePrefix));
    if (sliceFiltered.length > 0) return sliceFiltered;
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

export function renderFramesCatalog() {
  renderCategoryTabs();
  updateHeaderIndicators();
  updatePresetLoopsVisibility();

  if (!dom.framesGrid) return;
  const keys = getFramesByCategory(state.currentCategory);
  dom.framesGrid.innerHTML = '';

  keys.forEach((key) => {
    const entry = state.atlas.frames[key];
    const isSelected = key === state.activeFrame;

    const card = document.createElement('button');
    card.className = `frame-card flex items-center gap-2.5 p-2 rounded-lg border text-left transition ${
      isSelected
        ? 'bg-ctp-blue/15 border-ctp-blue ring-1 ring-ctp-blue/50'
        : 'bg-ctp-crust/80 hover:bg-ctp-surface0 border-ctp-surface0'
    }`;

    // Miniatura en canvas 32x32
    const thumb = document.createElement('canvas');
    thumb.width = 32;
    thumb.height = 32;
    thumb.className = 'pixelated w-9 h-9 rounded bg-ctp-base border border-ctp-surface1 shrink-0';
    const tCtx = thumb.getContext('2d');
    tCtx.imageSmoothingEnabled = false;
    if (state.sheetImage && entry) {
      const { x, y, w, h } = entry.frame;
      tCtx.drawImage(state.sheetImage, x, y, w, h, 0, 0, 32, 32);
    }

    const info = document.createElement('div');
    info.className = 'min-w-0 flex-1';
    const title = FRAME_LABELS[key] || key.replace('.png', '');
    info.innerHTML = `
      <div class="text-xs font-medium truncate ${isSelected ? 'text-ctp-blue font-semibold' : 'text-ctp-text'}">${title}</div>
      <div class="text-[10px] font-mono text-ctp-subtext0 truncate">x:${entry.frame.x}, y:${entry.frame.y}</div>
    `;

    card.appendChild(thumb);
    card.appendChild(info);

    card.addEventListener('click', () => {
      if (stopAnimationCallback) {
        stopAnimationCallback();
      }
      selectFrame(key);
    });

    dom.framesGrid.appendChild(card);
  });
}

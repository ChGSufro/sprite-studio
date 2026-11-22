/**
 * ============================================================================
 * REFERENCIAS DOM Y UTILIDADES DE UI
 * Caché de elementos HTML, sistema de toasts y copiado al portapapeles.
 * ============================================================================
 */

import { state } from './state.js';
import { listCharacters } from './characterRegistry.js';

export const dom = {
  mainCanvas: null,
  minimapCanvas: null,
  logoCanvas: null,
  canvasStage: null,
  canvasInfoBadge: null,
  framesGrid: null,
  jsonPreview: null,
  jsSnippet: null,
  statX: null,
  statY: null,
  statW: null,
  statH: null,
  fpsSlider: null,
  fpsValue: null,
  btnStopAnim: null,
  sourceBadge: null,
  sheetDimensions: null,
  dragOverlay: null,
  dropZoneMain: null,
  pngStatusLabel: null,
  jsonStatusLabel: null,
  toastContainer: null,
  toggleLayers: null,
  selectExpression: null,
  selectSkin: null,
  toggleShadow: null,
  toggleFx: null,
  layersPanel: null,
  slicerCols: null,
  slicerRows: null,
  slicerCellW: null,
  slicerCellH: null,
  slicerOffX: null,
  slicerOffY: null,
  slicerGutX: null,
  slicerGutY: null,
  btnApplySlicer: null,
  btnToggleGuides: null,
  guidesStatusText: null,
  chromaColorPicker: null,
  chromaHexInput: null,
  chromaTolerance: null,
  chromaTolVal: null,
  btnSamplePixelZero: null,
  btnApplyChroma: null,
  selectLoopMode: null,
  customFpsSlider: null,
  customFpsVal: null,
  btnAddFrameLoop: null,
  btnClearLoop: null,
  btnPlayCustomLoop: null,
  customLoopCount: null,
  customLoopFrames: null,
  btnExportPng: null,
  btnExportJson: null,
  headerCellBadge: null,
  atlasMapTitle: null,
  catalogTabs: null,
  cuboidePresetLoopsContainer: null,
  cuboidePresetNotice: null,
  selectActiveCharacter: null,
  btnNewCharacter: null,
  btnExportCharacter: null,
  btnImportCharacter: null,
  inputImportCharacter: null,
  modalNewCharacter: null,
  btnCloseModalChar: null,
  btnCancelNewChar: null,
  formNewCharacter: null,
  newCharId: null,
  newCharName: null,
  newCharWidth: null,
  newCharHeight: null,
  newCharHeadX: null,
  newCharHeadY: null,
  newCharType: null,
  newCharTextureContainer: null,
  newCharFile: null
};

export let mainCtx = null;
export let minimapCtx = null;
export let logoCtx = null;

export function initPhase234DomReferences() {
  dom.slicerCols = document.getElementById('slicer-cols');
  dom.slicerRows = document.getElementById('slicer-rows');
  dom.slicerCellW = document.getElementById('slicer-cell-w');
  dom.slicerCellH = document.getElementById('slicer-cell-h');
  dom.slicerOffX = document.getElementById('slicer-off-x');
  dom.slicerOffY = document.getElementById('slicer-off-y');
  dom.slicerGutX = document.getElementById('slicer-gut-x');
  dom.slicerGutY = document.getElementById('slicer-gut-y');
  dom.btnApplySlicer = document.getElementById('btn-apply-slicer');
  dom.btnToggleGuides = document.getElementById('btn-toggle-guides');
  dom.guidesStatusText = document.getElementById('guides-status-text');

  dom.chromaColorPicker = document.getElementById('chroma-color-picker');
  dom.chromaHexInput = document.getElementById('chroma-hex-input');
  dom.chromaTolerance = document.getElementById('chroma-tolerance');
  dom.chromaTolVal = document.getElementById('chroma-tol-val');
  dom.btnSamplePixelZero = document.getElementById('btn-sample-pixel-zero');
  dom.btnApplyChroma = document.getElementById('btn-apply-chroma');

  dom.selectLoopMode = document.getElementById('select-loop-mode');
  dom.customFpsSlider = document.getElementById('custom-fps-slider');
  dom.customFpsVal = document.getElementById('custom-fps-val');
  dom.btnAddFrameLoop = document.getElementById('btn-add-frame-loop');
  dom.btnClearLoop = document.getElementById('btn-clear-loop');
  dom.btnPlayCustomLoop = document.getElementById('btn-play-custom-loop');
  dom.customLoopCount = document.getElementById('custom-loop-count');
  dom.customLoopFrames = document.getElementById('custom-loop-frames');

  dom.btnExportPng = document.getElementById('btn-export-png');
  dom.btnExportJson = document.getElementById('btn-export-json');
}

export function initCharacterDomReferences() {
  dom.selectActiveCharacter = document.getElementById('select-active-character');
  dom.btnNewCharacter = document.getElementById('btn-new-character');
  dom.btnExportCharacter = document.getElementById('btn-export-character');
  dom.btnImportCharacter = document.getElementById('btn-import-character');
  dom.inputImportCharacter = document.getElementById('input-import-character');
  dom.modalNewCharacter = document.getElementById('modal-new-character');
  dom.btnCloseModalChar = document.getElementById('btn-close-modal-char');
  dom.btnCancelNewChar = document.getElementById('btn-cancel-new-char');
  dom.formNewCharacter = document.getElementById('form-new-character');
  dom.newCharId = document.getElementById('new-char-id');
  dom.newCharName = document.getElementById('new-char-name');
  dom.newCharWidth = document.getElementById('new-char-width');
  dom.newCharHeight = document.getElementById('new-char-height');
  dom.newCharHeadX = document.getElementById('new-char-head-x');
  dom.newCharHeadY = document.getElementById('new-char-head-y');
  dom.newCharType = document.getElementById('new-char-type');
  dom.newCharTextureContainer = document.getElementById('new-char-texture-container');
  dom.newCharFile = document.getElementById('new-char-file');
}

export function populateCharacterDropdown() {
  const select = dom.selectActiveCharacter || document.getElementById('select-active-character');
  if (!select) return;
  const characters = listCharacters();
  select.innerHTML = '';
  characters.forEach(char => {
    const opt = document.createElement('option');
    opt.value = char.id;
    const w = char.meta?.dimensions?.width || 64;
    const h = char.meta?.dimensions?.height || 64;
    opt.textContent = `${char.name} (${w}×${h} px)`;
    if (char.id === state.activeCharacterId) {
      opt.selected = true;
    }
    select.appendChild(opt);
  });
}

export function initDomReferences() {
  dom.mainCanvas = document.getElementById('main-canvas');
  dom.minimapCanvas = document.getElementById('minimap-canvas');
  dom.logoCanvas = document.getElementById('logo-canvas');
  dom.canvasStage = document.getElementById('canvas-stage');
  dom.canvasInfoBadge = document.getElementById('canvas-info-badge');
  dom.framesGrid = document.getElementById('frames-grid');
  dom.jsonPreview = document.getElementById('json-preview');
  dom.jsSnippet = document.getElementById('js-snippet');
  dom.statX = document.getElementById('stat-x');
  dom.statY = document.getElementById('stat-y');
  dom.statW = document.getElementById('stat-w');
  dom.statH = document.getElementById('stat-h');
  dom.fpsSlider = document.getElementById('fps-slider');
  dom.fpsValue = document.getElementById('fps-value');
  dom.btnStopAnim = document.getElementById('btn-stop-anim');
  dom.sourceBadge = document.getElementById('source-badge');
  dom.sheetDimensions = document.getElementById('sheet-dimensions');
  dom.dragOverlay = document.getElementById('drag-overlay');
  dom.dropZoneMain = document.getElementById('drop-zone-main');
  dom.pngStatusLabel = document.getElementById('png-status-label');
  dom.jsonStatusLabel = document.getElementById('json-status-label');
  dom.toastContainer = document.getElementById('toast-container');
  dom.toggleLayers = document.getElementById('toggle-layers');
  dom.selectExpression = document.getElementById('select-expression');
  dom.selectSkin = document.getElementById('select-skin');
  dom.toggleShadow = document.getElementById('toggle-shadow');
  dom.toggleFx = document.getElementById('toggle-fx');
  dom.layersPanel = document.getElementById('layers-panel');
  dom.headerCellBadge = document.getElementById('header-cell-badge');
  dom.atlasMapTitle = document.getElementById('atlas-map-title');
  dom.catalogTabs = document.getElementById('catalog-tabs');
  dom.cuboidePresetLoopsContainer = document.getElementById('cuboide-preset-loops-container');
  dom.cuboidePresetNotice = document.getElementById('cuboide-preset-notice');

  if (dom.mainCanvas) mainCtx = dom.mainCanvas.getContext('2d');
  if (dom.minimapCanvas) minimapCtx = dom.minimapCanvas.getContext('2d');
  if (dom.logoCanvas) logoCtx = dom.logoCanvas.getContext('2d');

  initPhase234DomReferences();
  initCharacterDomReferences();
  populateCharacterDropdown();
}

export function showToast(mensaje, tipo = 'info') {
  const container = dom.toastContainer || document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  const colors = {
    info: 'bg-ctp-surface0 border-ctp-blue text-ctp-text',
    success: 'bg-ctp-surface0 border-ctp-green text-ctp-green',
    error: 'bg-ctp-surface0 border-ctp-red text-ctp-red'
  };
  el.className = `px-3.5 py-2 rounded-lg border shadow-lg text-xs font-medium backdrop-blur-md transition-all duration-300 transform translate-y-2 opacity-0 ${colors[tipo] || colors.info}`;
  el.textContent = mensaje;
  container.appendChild(el);

  requestAnimationFrame(() => {
    el.classList.remove('translate-y-2', 'opacity-0');
  });

  setTimeout(() => {
    el.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => el.remove(), 300);
  }, 2800);
}

export function copyTextToClipboard(text, successMsg) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand('copy');
    showToast(successMsg, 'success');
  } catch (err) {
    showToast('No se pudo copiar al portapapeles', 'error');
  }
  document.body.removeChild(textarea);
}

export function updateHeaderIndicators() {
  const badge = dom.headerCellBadge || document.getElementById('header-cell-badge');
  if (badge) {
    const activeObj = state.atlas?.frames?.[state.activeFrame];
    if (activeObj?.frame) {
      badge.textContent = `${activeObj.frame.w}×${activeObj.frame.h} px`;
    } else if (state.slicer?.cellW && state.slicer?.cellH) {
      badge.textContent = `${state.slicer.cellW}×${state.slicer.cellH} px`;
    } else {
      badge.textContent = '64×64 px';
    }
  }

  const title = dom.atlasMapTitle || document.getElementById('atlas-map-title');
  if (title) {
    if (state.slicer?.cols && state.slicer?.rows) {
      title.textContent = `Mapa del Atlas (${state.slicer.cols}×${state.slicer.rows})`;
    } else if (state.sheetImage) {
      const activeObj = state.atlas?.frames?.[state.activeFrame];
      const cellW = activeObj?.frame?.w || 64;
      const cellH = activeObj?.frame?.h || 64;
      const cols = Math.round(state.sheetImage.width / cellW);
      const rows = Math.round(state.sheetImage.height / cellH);
      if (cols > 0 && rows > 0) {
        title.textContent = `Mapa del Atlas (${cols}×${rows})`;
      } else {
        title.textContent = `Mapa del Atlas (${state.sheetImage.width}×${state.sheetImage.height} px)`;
      }
    } else {
      title.textContent = 'Mapa del Atlas (10×4)';
    }
  }
}

export function updatePresetLoopsVisibility() {
  const container = dom.cuboidePresetLoopsContainer || document.getElementById('cuboide-preset-loops-container');
  const notice = dom.cuboidePresetNotice || document.getElementById('cuboide-preset-notice');
  if (!container) return;

  const allKeys = Object.keys(state.atlas?.frames || {});
  const hasCuboide = allKeys.some(k =>
    k.startsWith('base_') ||
    k.startsWith('face_') ||
    k.startsWith('fx_') ||
    k.startsWith('walk_') ||
    k.startsWith('arm_') ||
    k.startsWith('turnaround_') ||
    k.startsWith('state_') ||
    k.startsWith('emotion_') ||
    k.startsWith('arms_')
  );

  const isExternalSheet = state.isCustomPng || !hasCuboide;

  if (isExternalSheet) {
    container.classList.add('opacity-40', 'pointer-events-none');
    if (notice) notice.classList.remove('hidden');
  } else {
    container.classList.remove('opacity-40', 'pointer-events-none');
    if (notice) notice.classList.add('hidden');
  }
}

export function updateSourceBadge() {
  if (!dom.sourceBadge) return;
  if (state.isCustomPng && state.isCustomJson) {
    dom.sourceBadge.textContent = 'PNG + JSON Personalizados';
    dom.sourceBadge.className = 'text-[10px] font-mono px-2 py-0.5 rounded bg-ctp-green/15 text-ctp-green border border-ctp-green/30';
  } else if (state.isCustomPng) {
    dom.sourceBadge.textContent = 'PNG Personalizado';
    dom.sourceBadge.className = 'text-[10px] font-mono px-2 py-0.5 rounded bg-ctp-blue/15 text-ctp-blue border border-ctp-blue/30';
  } else if (state.isCustomJson) {
    dom.sourceBadge.textContent = 'JSON Personalizado';
    dom.sourceBadge.className = 'text-[10px] font-mono px-2 py-0.5 rounded bg-ctp-peach/15 text-ctp-peach border border-ctp-peach/30';
  } else {
    dom.sourceBadge.textContent = 'Demo Procedural';
    dom.sourceBadge.className = 'text-[10px] font-mono px-2 py-0.5 rounded bg-ctp-teal/15 text-ctp-teal border border-ctp-teal/30';
  }

  updateHeaderIndicators();
  updatePresetLoopsVisibility();
}

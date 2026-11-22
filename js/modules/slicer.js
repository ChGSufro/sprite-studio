/**
 * ============================================================================
 * CALIBRADOR VISUAL Y PARTICIONADOR GEOMÉTRICO (SLICER TOOL)
 * Partición de sprite sheets arbitrarios en celdas regulares con offsets y márgenes.
 * ============================================================================
 */

import { state } from './state.js';
import { renderMainCanvas, renderMinimap } from './renderer.js';
import { renderFramesCatalog } from './catalog.js';
import { dom, showToast } from './dom.js';

/**
 * Valida y normaliza la configuración geométrica del slicer.
 */
export function sanitizeSlicerConfig(rawConfig, imgW, imgH) {
  const cellW = Math.max(1, parseInt(rawConfig.cellW, 10) || 64);
  const cellH = Math.max(1, parseInt(rawConfig.cellH, 10) || 64);
  const offsetX = Math.max(0, parseInt(rawConfig.offsetX, 10) || 0);
  const offsetY = Math.max(0, parseInt(rawConfig.offsetY, 10) || 0);
  const gutterX = Math.max(0, parseInt(rawConfig.gutterX, 10) || 0);
  const gutterY = Math.max(0, parseInt(rawConfig.gutterY, 10) || 0);

  const availableW = Math.max(0, imgW - offsetX);
  const availableH = Math.max(0, imgH - offsetY);

  const maxCols = Math.max(1, Math.floor((availableW + gutterX) / (cellW + gutterX)));
  const maxRows = Math.max(1, Math.floor((availableH + gutterY) / (cellH + gutterY)));

  const cols = Math.min(maxCols, Math.max(1, parseInt(rawConfig.cols, 10) || maxCols));
  const rows = Math.min(maxRows, Math.max(1, parseInt(rawConfig.rows, 10) || maxRows));

  return { cols, rows, cellW, cellH, offsetX, offsetY, gutterX, gutterY };
}

/**
 * Genera el diccionario de fotogramas según la geometría del grid.
 */
export function computeGridFrames(config, imgW, imgH) {
  const frames = {};
  const { cols, rows, cellW, cellH, offsetX, offsetY, gutterX, gutterY } = config;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = offsetX + c * (cellW + gutterX);
      const y = offsetY + r * (cellH + gutterY);

      if (x + cellW > imgW || y + cellH > imgH) continue;

      const frameName = `slice_${r}_${c}.png`;
      frames[frameName] = {
        frame: { x, y, w: cellW, h: cellH },
        rotated: false,
        trimmed: false,
        spriteSourceSize: { x: 0, y: 0, w: cellW, h: cellH },
        sourceSize: { w: cellW, h: cellH }
      };
    }
  }

  return frames;
}

/**
 * Construye una estructura completa de Atlas en formato estándar TexturePacker / Godot.
 */
export function buildAtlasFromGrid(config, imgW, imgH) {
  const frames = computeGridFrames(config, imgW, imgH);
  return {
    frames,
    meta: {
      app: 'Cuboide Sprite Studio - Visual Slicer',
      version: '2.0',
      image: 'spritesheet.png',
      format: 'RGBA8888',
      size: { w: imgW, h: imgH },
      scale: '1'
    }
  };
}

/**
 * Aplica la partición geométrica al estado global y actualiza la UI.
 */
export function applySlicerGrid(rawConfig) {
  if (!state.sheetImage) {
    showToast('No hay una imagen cargada para calibrar', 'error');
    return false;
  }

  const imgW = state.sheetImage.width;
  const imgH = state.sheetImage.height;
  const config = sanitizeSlicerConfig(rawConfig, imgW, imgH);
  const newAtlas = buildAtlasFromGrid(config, imgW, imgH);
  const frameKeys = Object.keys(newAtlas.frames);

  if (frameKeys.length === 0) {
    showToast('La configuración de corte no produce ninguna celda válida', 'error');
    return false;
  }

  state.atlas = newAtlas;
  state.isCustomJson = true;
  state.activeFrame = frameKeys[0];
  state.slicer = { ...config, showGuides: true };

  renderMainCanvas();
  renderFramesCatalog();
  showToast(`Atlas calibrado: ${frameKeys.length} celdas (${config.cols}×${config.rows})`, 'success');
  return true;
}

/**
 * Dibuja las guías de corte superpuestas en el canvas del minimapa.
 */
export function drawSlicerGuides(ctx, config, imgW, imgH) {
  if (!config || !ctx) return;
  const { cols, rows, cellW, cellH, offsetX, offsetY, gutterX, gutterY } = config;

  ctx.save();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(243, 139, 168, 0.85)'; // ctp-red/mauve
  ctx.fillStyle = 'rgba(203, 166, 247, 0.12)';   // ctp-mauve translúcido
  ctx.setLineDash([3, 2]);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = offsetX + c * (cellW + gutterX);
      const y = offsetY + r * (cellH + gutterY);

      if (x + cellW > imgW || y + cellH > imgH) continue;

      ctx.fillRect(x, y, cellW, cellH);
      ctx.strokeRect(x + 0.5, y + 0.5, cellW - 1, cellH - 1);
    }
  }

  ctx.restore();
}

/**
 * Enlaza los eventos de usuario del Calibrador Visual (Slicer).
 */
export function initSlicerEvents() {
  if (dom.btnToggleGuides) {
    dom.btnToggleGuides.addEventListener('click', () => {
      state.slicer.showGuides = !state.slicer.showGuides;
      if (dom.guidesStatusText) {
        dom.guidesStatusText.textContent = state.slicer.showGuides ? 'On' : 'Off';
      }
      renderMinimap();
    });
  }

  if (dom.btnApplySlicer) {
    dom.btnApplySlicer.addEventListener('click', () => {
      const config = {
        cols: dom.slicerCols?.value,
        rows: dom.slicerRows?.value,
        cellW: dom.slicerCellW?.value,
        cellH: dom.slicerCellH?.value,
        offsetX: dom.slicerOffX?.value,
        offsetY: dom.slicerOffY?.value,
        gutterX: dom.slicerGutX?.value,
        gutterY: dom.slicerGutY?.value
      };
      applySlicerGrid(config);
      if (dom.guidesStatusText) {
        dom.guidesStatusText.textContent = state.slicer.showGuides ? 'On' : 'Off';
      }
    });
  }
}


/**
 * ============================================================================
 * EXPORTADOR DE SPRITESHEET Y ATLAS (PNG & JSON)
 * Descarga el spritesheet transparente en PNG nativo y el atlas en JSON estándar.
 * ============================================================================
 */

import { state } from './state.js';
import { renderCompositedFrame } from './compositor.js';
import { dom, showToast } from './dom.js';

/**
 * Despacha la descarga de un recurso (Blob o DataURL) en el navegador.
 */
export function triggerDownload(source, filename) {
  const link = document.createElement('a');
  link.download = filename;
  let objectUrl = null;

  if (source instanceof Blob) {
    objectUrl = URL.createObjectURL(source);
    link.href = objectUrl;
  } else {
    link.href = source;
  }

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  if (objectUrl) {
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }
}

/**
 * Genera un canvas representativo del spritesheet completo (con capas o crudo).
 */
export function createExportCanvas() {
  if (!state.sheetImage) return null;

  const w = state.sheetImage.width || 640;
  const h = state.sheetImage.height || 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const hasLayers = state.layerConfig && state.layerConfig.enabled;
  if (!hasLayers) {
    ctx.drawImage(state.sheetImage, 0, 0);
    return canvas;
  }

  for (const [, entry] of Object.entries(state.atlas.frames)) {
    const { x, y, w: fw, h: fh } = entry.frame;
    const subCanvas = document.createElement('canvas');
    subCanvas.width = fw;
    subCanvas.height = fh;
    const subCtx = subCanvas.getContext('2d');
    subCtx.imageSmoothingEnabled = false;

    renderCompositedFrame(subCtx, fw, fh, entry, state.layerConfig);
    ctx.drawImage(subCanvas, x, y);
  }

  return canvas;
}

/**
 * Empaqueta y descarga el spritesheet como PNG transparente nativo.
 */
export function exportSpritesheetPng(filename = 'spritesheet.png') {
  const canvas = createExportCanvas();
  if (!canvas) {
    showToast('No hay spritesheet disponible para exportar', 'error');
    return;
  }

  if (typeof canvas.toBlob === 'function') {
    canvas.toBlob((blob) => {
      if (blob) {
        triggerDownload(blob, filename);
        showToast('Spritesheet PNG descargado', 'success');
      } else {
        triggerDownload(canvas.toDataURL('image/png'), filename);
        showToast('Spritesheet PNG descargado', 'success');
      }
    }, 'image/png');
  } else {
    triggerDownload(canvas.toDataURL('image/png'), filename);
    showToast('Spritesheet PNG descargado', 'success');
  }
}

/**
 * Empaqueta y descarga el atlas coordinado en formato JSON estándar.
 */
export function exportAtlasJson(filename = 'spritesheet.json') {
  if (!state.atlas || !state.atlas.frames) {
    showToast('No hay atlas disponible para exportar', 'error');
    return;
  }

  const meta = state.atlas.meta || {
    app: 'Cuboide Sprite Studio',
    version: '2.0',
    image: filename.replace(/\.json$/i, '.png'),
    format: 'RGBA8888',
    size: {
      w: state.sheetImage?.width || 640,
      h: state.sheetImage?.height || 256
    },
    scale: '1'
  };

  const payload = {
    frames: state.atlas.frames,
    meta
  };

  const jsonContent = JSON.stringify(payload, null, 2);
  const blob = new Blob([jsonContent], { type: 'application/json' });
  triggerDownload(blob, filename);
  showToast('Atlas JSON descargado', 'success');
}

/**
 * Enlaza los eventos de usuario del Exportador (PNG & JSON).
 */
export function initExporterEvents() {
  if (dom.btnExportPng) {
    dom.btnExportPng.addEventListener('click', () => {
      exportSpritesheetPng();
    });
  }

  if (dom.btnExportJson) {
    dom.btnExportJson.addEventListener('click', () => {
      exportAtlasJson();
    });
  }
}


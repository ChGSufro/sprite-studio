/**
 * ============================================================================
 * SUPRESIÓN CROMÁTICA (CHROMA KEY)
 * Algoritmo euclidiano de distancia cromática para transparencia de fondo.
 * ============================================================================
 */

import { state } from './state.js';
import { renderMainCanvas, renderMinimap } from './renderer.js';
import { renderFramesCatalog } from './catalog.js';
import { dom, showToast } from './dom.js';

/**
 * Convierte un color HEX (#RRGGBB) a objeto { r, g, b }.
 */
export function hexToRgb(hex) {
  const cleanHex = hex.replace('#', '').trim();
  const num = parseInt(cleanHex, 16);
  if (Number.isNaN(num) || cleanHex.length !== 6) {
    return { r: 0, g: 0, b: 0 };
  }
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

/**
 * Convierte valores numéricos R, G, B a formato HEX (#rrggbb).
 */
export function rgbToHex(r, g, b) {
  const toHex = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Muestrea el color del píxel en coordenadas (x, y) de una imagen o canvas.
 */
export function samplePixelColor(source, x = 0, y = 0) {
  if (!source) return { r: 0, g: 0, b: 0, a: 0, hex: '#000000' };

  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(source, x, y, 1, 1, 0, 0, 1, 1);
  const pixel = ctx.getImageData(0, 0, 1, 1).data;

  return {
    r: pixel[0],
    g: pixel[1],
    b: pixel[2],
    a: pixel[3],
    hex: rgbToHex(pixel[0], pixel[1], pixel[2])
  };
}

/**
 * Aplica el filtro euclidiano sobre el buffer ImageData.
 */
export function applyChromaKeyToImageData(imageData, targetRgb, tolerance) {
  const data = imageData.data;
  const len = data.length;
  // Máxima distancia euclidiana en espacio RGB 3D = sqrt(255^2 * 3) ~ 441.673
  const maxDistance = 441.6729559300637;
  const thresholdDist = (Math.max(0, Math.min(100, tolerance)) / 100) * maxDistance;
  const thresholdDistSq = thresholdDist * thresholdDist;

  const tr = targetRgb.r;
  const tg = targetRgb.g;
  const tb = targetRgb.b;

  for (let i = 0; i < len; i += 4) {
    const dr = data[i] - tr;
    const dg = data[i + 1] - tg;
    const db = data[i + 2] - tb;
    const distSq = dr * dr + dg * dg + db * db;

    if (distSq <= thresholdDistSq) {
      data[i + 3] = 0; // Transparencia total
    }
  }

  return imageData;
}

/**
 * Procesa la imagen o canvas fuente y retorna un nuevo canvas con transparencia.
 */
export function processChromaKeySheet(source, targetHex, tolerance) {
  const w = source.width;
  const h = source.height;
  const offCanvas = document.createElement('canvas');
  offCanvas.width = w;
  offCanvas.height = h;
  const ctx = offCanvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(source, 0, 0);

  const imgData = ctx.getImageData(0, 0, w, h);
  const targetRgb = hexToRgb(targetHex);
  applyChromaKeyToImageData(imgData, targetRgb, tolerance);
  ctx.putImageData(imgData, 0, 0);

  return offCanvas;
}

/**
 * Ejecuta la supresión cromática sobre la hoja activa y refresca el estado.
 */
export function executeChromaKey(targetHex, tolerance) {
  if (!state.sheetImage) {
    showToast('No hay una imagen cargada para supresión cromática', 'error');
    return false;
  }

  const processedCanvas = processChromaKeySheet(state.sheetImage, targetHex, tolerance);
  state.sheetImage = processedCanvas;
  state.isCustomPng = true;

  renderMainCanvas();
  renderMinimap();
  renderFramesCatalog();
  showToast(`Chroma Key aplicado (${targetHex}, tol: ${tolerance}%)`, 'success');
  return true;
}

/**
 * Enlaza los eventos de usuario de Supresión Cromática (Chroma Key).
 */
export function initChromaEvents() {
  if (dom.chromaColorPicker && dom.chromaHexInput) {
    dom.chromaColorPicker.addEventListener('input', (e) => {
      dom.chromaHexInput.value = e.target.value;
      state.chroma.targetColor = e.target.value;
    });
    dom.chromaHexInput.addEventListener('input', (e) => {
      let val = e.target.value.trim();
      if (!val.startsWith('#')) val = '#' + val;
      if (/^#[0-9a-f]{6}$/i.test(val)) {
        dom.chromaColorPicker.value = val;
        state.chroma.targetColor = val;
      }
    });
  }

  if (dom.chromaTolerance) {
    dom.chromaTolerance.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      state.chroma.tolerance = val;
      if (dom.chromaTolVal) dom.chromaTolVal.textContent = `${val}%`;
    });
  }

  if (dom.btnSamplePixelZero) {
    dom.btnSamplePixelZero.addEventListener('click', () => {
      const sampled = samplePixelColor(state.sheetImage, 0, 0);
      state.chroma.targetColor = sampled.hex;
      if (dom.chromaColorPicker) dom.chromaColorPicker.value = sampled.hex;
      if (dom.chromaHexInput) dom.chromaHexInput.value = sampled.hex;
      showToast(`Color muestreado en (0,0): ${sampled.hex}`, 'info');
    });
  }

  if (dom.btnApplyChroma) {
    dom.btnApplyChroma.addEventListener('click', () => {
      const color = dom.chromaHexInput?.value || state.chroma.targetColor;
      const tol = state.chroma.tolerance;
      executeChromaKey(color, tol);
    });
  }
}


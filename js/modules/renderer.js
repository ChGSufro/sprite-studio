/**
 * ============================================================================
 * RENDERIZADO EN CANVAS PRINCIPAL, MINI-MAPA Y LOGO
 * Funciones de pintado sobre contextos HTML5 Canvas 2D.
 * ============================================================================
 */

import { state, getActiveCharacter } from './state.js';
import { dom, mainCtx, minimapCtx, logoCtx } from './dom.js';
import { renderCompositedFrame } from './compositor.js';
import { drawSlicerGuides } from './slicer.js';

export function updateJsonInspector(frameEntry) {
  const { x, y, w, h } = frameEntry.frame;
  if (dom.statX) dom.statX.textContent = x;
  if (dom.statY) dom.statY.textContent = y;
  if (dom.statW) dom.statW.textContent = w;
  if (dom.statH) dom.statH.textContent = h;

  const formattedJson = JSON.stringify({ [state.activeFrame]: frameEntry }, null, 2);
  if (dom.jsonPreview) dom.jsonPreview.textContent = formattedJson;

  if (dom.jsSnippet) {
    if (state.layerConfig && state.layerConfig.enabled) {
      const expr = state.layerConfig.expression || 'happy';
      const skin = state.layerConfig.skin || 'default';
      const showShadow = state.layerConfig.showShadow !== false;
      const showFx = state.layerConfig.showFx !== false;

      dom.jsSnippet.textContent =
`// Composición multicapa en Canvas 2D
const { x, y, w, h } = atlas.frames["${state.activeFrame}"].frame;
ctx.imageSmoothingEnabled = false;

// 1. Capa Base (Anatomía)
ctx.drawImage(sheet, x, y, w, h, 0, 0, 256, 256);

// 2. Capa Rostro (Expresión y offset de cabeza)
const headOffsets = getHeadOffsets("${state.activeFrame}");
renderLayerFace(ctx, "${expr}", headOffsets, "${skin}");

// 3. Capa Sombras y Efectos
renderLayerFx(ctx, 256, 256, ${showShadow}, ${showFx}, "${expr}");`;
    } else {
      dom.jsSnippet.textContent =
`const { x, y, w, h } = atlas.frames["${state.activeFrame}"].frame;
ctx.imageSmoothingEnabled = false;
ctx.drawImage(sheet, x, y, w, h, 0, 0, 256, 256);`;
    }
  }
}

export function renderMinimap() {
  if (!state.sheetImage || !dom.minimapCanvas || !minimapCtx) return;
  const imgW = state.sheetImage.width || 640;
  const imgH = state.sheetImage.height || 256;

  dom.minimapCanvas.width = imgW;
  dom.minimapCanvas.height = imgH;
  if (dom.sheetDimensions) {
    dom.sheetDimensions.textContent = `${imgW}×${imgH} px`;
  }

  minimapCtx.clearRect(0, 0, imgW, imgH);
  minimapCtx.imageSmoothingEnabled = false;
  minimapCtx.drawImage(state.sheetImage, 0, 0);

  // Resaltar el frame activo en el minimapa
  const activeObj = state.atlas.frames[state.activeFrame];
  if (activeObj) {
    const { x, y, w, h } = activeObj.frame;
    minimapCtx.strokeStyle = '#89b4fa';
    minimapCtx.lineWidth = 3;
    minimapCtx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
    minimapCtx.fillStyle = 'rgba(137, 180, 250, 0.22)';
    minimapCtx.fillRect(x, y, w, h);
  }

  // Dibujar guías del slicer si están activas
  if (state.slicer && state.slicer.showGuides) {
    drawSlicerGuides(minimapCtx, state.slicer, imgW, imgH);
  }
}

export function renderLogoIcon() {
  if (!state.sheetImage || !dom.logoCanvas || !logoCtx) return;
  const char = getActiveCharacter();
  const w = char?.meta?.dimensions?.width || 64;
  const h = char?.meta?.dimensions?.height || 64;
  logoCtx.clearRect(0, 0, 32, 32);
  logoCtx.imageSmoothingEnabled = false;
  logoCtx.drawImage(state.sheetImage, 0, 0, w, h, 0, 0, 32, 32);
}

export function renderMainCanvas() {
  const frameEntry = state.atlas.frames[state.activeFrame];
  if (!frameEntry || !state.sheetImage || !dom.mainCanvas || !mainCtx) return;

  const { x, y, w, h } = frameEntry.frame;
  const targetW = w * state.zoom;
  const targetH = h * state.zoom;

  if (dom.mainCanvas.width !== targetW || dom.mainCanvas.height !== targetH) {
    dom.mainCanvas.width = targetW;
    dom.mainCanvas.height = targetH;
  }

  mainCtx.clearRect(0, 0, targetW, targetH);
  // Garantizar interpolación Nearest Neighbor estricta
  mainCtx.imageSmoothingEnabled = false;

  if (state.layerConfig && state.layerConfig.enabled) {
    renderCompositedFrame(mainCtx, targetW, targetH, frameEntry, state.layerConfig);
  } else {
    mainCtx.drawImage(
      state.sheetImage,
      x, y, w, h,
      0, 0, targetW, targetH
    );
  }

  // Dibujar cuadrícula de píxeles 1:1 si está activa
  if (state.showGrid && state.zoom >= 2) {
    mainCtx.strokeStyle = 'rgba(137, 180, 250, 0.18)';
    mainCtx.lineWidth = 1;
    mainCtx.beginPath();
    for (let gx = 0; gx <= targetW; gx += state.zoom) {
      mainCtx.moveTo(gx + 0.5, 0);
      mainCtx.lineTo(gx + 0.5, targetH);
    }
    for (let gy = 0; gy <= targetH; gy += state.zoom) {
      mainCtx.moveTo(0, gy + 0.5);
      mainCtx.lineTo(targetW, gy + 0.5);
    }
    mainCtx.stroke();
  }

  if (dom.canvasInfoBadge) {
    const layerSuffix = (state.layerConfig && state.layerConfig.enabled) ? ' • [Capas]' : '';
    dom.canvasInfoBadge.textContent = `${state.activeFrame} • ${targetW}×${targetH} px (${state.zoom}x)${layerSuffix}`;
  }
  updateJsonInspector(frameEntry);
  renderMinimap();
}

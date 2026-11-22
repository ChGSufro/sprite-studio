/**
 * ============================================================================
 * CARGA DE ARCHIVOS EXTERNOS Y RESET PROCEDURAL
 * Lectura de archivos locales PNG / JSON y restauración del demo inicial.
 * ============================================================================
 */

import { state } from './state.js';
import { dom, showToast, updateSourceBadge, updateHeaderIndicators } from './dom.js';
import { DEFAULT_ATLAS_JSON } from './constants.js';
import { generarSpriteSheetProcedural } from './procedural.js';
import { renderLogoIcon, renderMainCanvas } from './renderer.js';
import { renderFramesCatalog } from './catalog.js';
import { stopAnimationLoop } from './animator.js';
import { getCharacter, generateCharacterSpriteSheet } from './characterRegistry.js';

/**
 * Ajusta o escala las coordenadas del atlas si las dimensiones del atlas
 * difieren de las dimensiones reales de la imagen cargada.
 */
export function synchronizeAtlasWithImage() {
  if (!state.sheetImage || !state.atlas || !state.atlas.frames) return;

  const imgW = state.sheetImage.width;
  const imgH = state.sheetImage.height;

  // Determinar el tamaño base de referencia definido en el atlas
  const metaW = state.atlas.meta?.size?.w || (state.isCustomJson ? imgW : 640);
  const metaH = state.atlas.meta?.size?.h || (state.isCustomJson ? imgH : 256);

  if (metaW <= 0 || metaH <= 0 || (imgW === metaW && imgH === metaH)) {
    return;
  }

  const scaleX = imgW / metaW;
  const scaleY = imgH / metaH;

  // Escalar proporcionalmente cada fotograma
  const scaledFrames = {};
  for (const [key, val] of Object.entries(state.atlas.frames)) {
    scaledFrames[key] = {
      ...val,
      frame: {
        x: Math.round(val.frame.x * scaleX),
        y: Math.round(val.frame.y * scaleY),
        w: Math.round(val.frame.w * scaleX),
        h: Math.round(val.frame.h * scaleY)
      }
    };
  }

  state.atlas = {
    ...state.atlas,
    frames: scaledFrames,
    meta: {
      ...state.atlas.meta,
      size: { w: imgW, h: imgH }
    }
  };
}

export function handleFilesUpload(fileList) {
  Array.from(fileList).forEach(file => {
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const rawImg = new Image();
        rawImg.onload = () => {
          // Mantener la imagen en su resolución original (sin pérdida de calidad)
          state.sheetImage = rawImg;
          state.isCustomPng = true;

          const pngLabel = dom.pngStatusLabel || document.getElementById('png-status-label');
          if (pngLabel) {
            pngLabel.textContent = file.name.slice(0, 16) + (file.name.length > 16 ? '…' : '');
          }

          // Ajustar las coordenadas del atlas a la resolución real de la imagen
          synchronizeAtlasWithImage();

          updateSourceBadge();
          updateHeaderIndicators();
          renderLogoIcon();
          renderMainCanvas();
          renderFramesCatalog();

          showToast(`Imagen cargada a resolución original: ${rawImg.width}×${rawImg.height} px`, 'success');
        };
        rawImg.src = e.target.result;
      };
      reader.readAsDataURL(file);
    } else if (file.name.endsWith('.json') || file.type === 'application/json') {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const parsed = JSON.parse(e.target.result);
          if (!parsed.frames || typeof parsed.frames !== 'object') {
            throw new Error('Estructura JSON sin propiedad "frames"');
          }
          stopAnimationLoop();
          state.atlas = parsed;
          state.isCustomJson = true;

          const jsonLabel = dom.jsonStatusLabel || document.getElementById('json-status-label');
          if (jsonLabel) {
            jsonLabel.textContent = file.name.slice(0, 16) + (file.name.length > 16 ? '…' : '');
          }
          const firstKey = Object.keys(parsed.frames)[0];
          if (firstKey) state.activeFrame = firstKey;

          // Si ya hay una imagen cargada, sincronizar las coordenadas del nuevo JSON
          synchronizeAtlasWithImage();

          updateSourceBadge();
          updateHeaderIndicators();
          renderMainCanvas();
          renderFramesCatalog();
          showToast(`Atlas JSON cargado (${Object.keys(parsed.frames).length} frames)`, 'success');
        } catch (err) {
          showToast(`Error al leer JSON: ${err.message}`, 'error');
        }
      };
      reader.readAsText(file);
    } else {
      showToast(`Formato no soportado: ${file.name}`, 'error');
    }
  });
}

export function applyActiveCharacter(charId) {
  stopAnimationLoop();
  const char = getCharacter(charId);
  state.activeCharacterId = char.id;
  state.atlas = JSON.parse(JSON.stringify(char.atlas || DEFAULT_ATLAS_JSON));
  const sheet = generateCharacterSpriteSheet(char);

  const onSheetReady = (imgOrCanvas) => {
    state.sheetImage = imgOrCanvas;
    state.isCustomPng = char.sources?.type !== 'procedural';
    state.isCustomJson = false;
    state.activeFrame = Object.keys(state.atlas.frames)[0] || 'base_front.png';
    state.currentCategory = 'bases';

    if (dom.selectActiveCharacter) {
      dom.selectActiveCharacter.value = char.id;
    }
    updateSourceBadge();
    updateHeaderIndicators();
    renderLogoIcon();
    renderMainCanvas();
    renderFramesCatalog();
    showToast(`Personaje activo: ${char.name}`, 'info');
  };

  if (sheet instanceof HTMLCanvasElement || (sheet.complete && sheet.naturalWidth > 0)) {
    onSheetReady(sheet);
  } else {
    sheet.onload = () => onSheetReady(sheet);
    sheet.onerror = () => showToast(`Error al cargar textura de ${char.name}`, 'error');
  }
}

export function resetToProceduralDemo() {
  applyActiveCharacter('cuboide');
  const pngLabel = dom.pngStatusLabel || document.getElementById('png-status-label');
  if (pngLabel) pngLabel.textContent = 'Cargar PNG';
  const jsonLabel = dom.jsonStatusLabel || document.getElementById('json-status-label');
  if (jsonLabel) jsonLabel.textContent = 'Cargar JSON';
}

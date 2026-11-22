/**
 * ============================================================================
 * GESTIÓN DE EVENTOS DE USUARIO (EVENT LISTENERS)
 * Enlace de controles de UI, interactividad con canvas, minimapa y atajos.
 * ============================================================================
 */

import { state } from './state.js';
import { dom, copyTextToClipboard, showToast, populateCharacterDropdown } from './dom.js';
import { renderMainCanvas } from './renderer.js';
import { renderFramesCatalog, selectFrame } from './catalog.js';
import { startAnimationLoop, stopAnimationLoop, initLoopBuilderEvents } from './animator.js';
import { handleFilesUpload, resetToProceduralDemo, applyActiveCharacter } from './loader.js';
import { initSlicerEvents } from './slicer.js';
import { initChromaEvents } from './chroma.js';
import { initExporterEvents } from './exporter.js';
import { createCustomCharacter, exportCharacterJson, importCharacterJson } from './characterRegistry.js';

export function initEventListeners() {
  // Pestañas de categorías
  document.querySelectorAll('.cat-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.cat-tab').forEach(t => {
        t.classList.remove('bg-ctp-blue', 'text-ctp-crust', 'font-semibold');
        t.classList.add('text-ctp-subtext0', 'hover:bg-ctp-surface0', 'hover:text-ctp-text');
      });
      tab.classList.add('bg-ctp-blue', 'text-ctp-crust', 'font-semibold');
      tab.classList.remove('text-ctp-subtext0', 'hover:bg-ctp-surface0', 'hover:text-ctp-text');
      state.currentCategory = tab.dataset.cat;
      renderFramesCatalog();
    });
  });

  // Controles de Zoom (2x, 4x, 6x)
  document.querySelectorAll('.zoom-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.zoom-btn').forEach(b => {
        b.classList.remove('bg-ctp-blue', 'text-ctp-crust', 'font-semibold');
        b.classList.add('text-ctp-subtext1');
      });
      btn.classList.add('bg-ctp-blue', 'text-ctp-crust', 'font-semibold');
      btn.classList.remove('text-ctp-subtext1');
      state.zoom = parseInt(btn.dataset.zoom, 10);
      renderMainCanvas();
    });
  });

  // Toggle Grilla de píxeles
  const toggleGridBtn = document.getElementById('toggle-grid');
  if (toggleGridBtn) {
    toggleGridBtn.addEventListener('click', (e) => {
      state.showGrid = !state.showGrid;
      const btn = e.currentTarget;
      if (state.showGrid) {
        btn.classList.add('bg-ctp-blue/20', 'text-ctp-blue', 'border-ctp-blue/40');
        btn.classList.remove('bg-ctp-surface0', 'text-ctp-subtext1', 'border-transparent');
      } else {
        btn.classList.remove('bg-ctp-blue/20', 'text-ctp-blue', 'border-ctp-blue/40');
        btn.classList.add('bg-ctp-surface0', 'text-ctp-subtext1', 'border-transparent');
      }
      renderMainCanvas();
    });
  }

  // Toggle Fondo Transparencia (Checkerboard)
  const toggleCheckerBtn = document.getElementById('toggle-checker');
  if (toggleCheckerBtn) {
    toggleCheckerBtn.addEventListener('click', (e) => {
      state.showChecker = !state.showChecker;
      const btn = e.currentTarget;
      if (state.showChecker) {
        dom.canvasStage?.classList.add('checkerboard');
        dom.canvasStage?.classList.remove('bg-ctp-crust');
        btn.classList.add('bg-ctp-blue/20', 'text-ctp-blue', 'border-ctp-blue/40');
        btn.classList.remove('bg-ctp-surface0', 'text-ctp-subtext1', 'border-transparent');
      } else {
        dom.canvasStage?.classList.remove('checkerboard');
        dom.canvasStage?.classList.add('bg-ctp-crust');
        btn.classList.remove('bg-ctp-blue/20', 'text-ctp-blue', 'border-ctp-blue/40');
        btn.classList.add('bg-ctp-surface0', 'text-ctp-subtext1', 'border-transparent');
      }
    });
  }

  // Botones de Loops de animación
  document.querySelectorAll('.loop-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      startAnimationLoop(btn.dataset.loop);
    });
  });

  const stopAnimBtn = document.getElementById('btn-stop-anim');
  if (stopAnimBtn) {
    stopAnimBtn.addEventListener('click', stopAnimationLoop);
  }

  // Slider FPS
  if (dom.fpsSlider) {
    dom.fpsSlider.addEventListener('input', (e) => {
      state.fps = parseInt(e.target.value, 10);
      if (dom.fpsValue) dom.fpsValue.textContent = `${state.fps} FPS`;
      if (state.activeLoop) {
        startAnimationLoop(state.activeLoop);
      }
    });
  }

  // Controles de Composición por Capas (Layer Stacking)
  if (dom.toggleLayers) {
    dom.toggleLayers.addEventListener('click', () => {
      state.layerConfig.enabled = !state.layerConfig.enabled;
      const isEnabled = state.layerConfig.enabled;

      const indicator = document.getElementById('layers-status-indicator');
      const label = document.getElementById('layers-status-text');

      if (isEnabled) {
        dom.toggleLayers.classList.remove('bg-ctp-surface0', 'text-ctp-subtext1', 'border-ctp-surface1');
        dom.toggleLayers.classList.add('bg-ctp-mauve/20', 'text-ctp-mauve', 'border-ctp-mauve/40');
        if (indicator) {
          indicator.classList.remove('bg-ctp-overlay0');
          indicator.classList.add('bg-ctp-mauve', 'animate-pulse');
        }
        if (label) label.textContent = 'Activo';
        if (dom.layersPanel) {
          dom.layersPanel.classList.remove('opacity-50', 'pointer-events-none');
        }
        showToast('Composición por capas activada', 'info');
      } else {
        dom.toggleLayers.classList.add('bg-ctp-surface0', 'text-ctp-subtext1', 'border-ctp-surface1');
        dom.toggleLayers.classList.remove('bg-ctp-mauve/20', 'text-ctp-mauve', 'border-ctp-mauve/40');
        if (indicator) {
          indicator.classList.add('bg-ctp-overlay0');
          indicator.classList.remove('bg-ctp-mauve', 'animate-pulse');
        }
        if (label) label.textContent = 'Inactivo';
        if (dom.layersPanel) {
          dom.layersPanel.classList.add('opacity-50', 'pointer-events-none');
        }
        showToast('Composición por capas desactivada', 'info');
      }

      renderMainCanvas();
    });
  }

  if (dom.selectExpression) {
    dom.selectExpression.addEventListener('change', (e) => {
      state.layerConfig.expression = e.target.value;
      renderMainCanvas();
    });
  }

  if (dom.selectSkin) {
    dom.selectSkin.addEventListener('change', (e) => {
      state.layerConfig.skin = e.target.value;
      renderMainCanvas();
    });
  }

  if (dom.toggleShadow) {
    dom.toggleShadow.addEventListener('change', (e) => {
      state.layerConfig.showShadow = e.target.checked;
      renderMainCanvas();
    });
  }

  if (dom.toggleFx) {
    dom.toggleFx.addEventListener('change', (e) => {
      state.layerConfig.showFx = e.target.checked;
      renderMainCanvas();
    });
  }

  // Copiar JSON y Snippet JS
  const btnCopyJson = document.getElementById('btn-copy-json');
  if (btnCopyJson) {
    btnCopyJson.addEventListener('click', () => {
      copyTextToClipboard(dom.jsonPreview?.textContent || '', 'Coordenadas JSON copiadas');
    });
  }

  const btnCopySnippet = document.getElementById('btn-copy-snippet');
  if (btnCopySnippet) {
    btnCopySnippet.addEventListener('click', () => {
      copyTextToClipboard(dom.jsSnippet?.textContent || '', 'Código JavaScript copiado');
    });
  }

  // Clic interactivo en el Minimapa del Atlas
  if (dom.minimapCanvas) {
    dom.minimapCanvas.addEventListener('click', (e) => {
      const rect = dom.minimapCanvas.getBoundingClientRect();
      const scaleX = dom.minimapCanvas.width / rect.width;
      const scaleY = dom.minimapCanvas.height / rect.height;
      const clickX = (e.clientX - rect.left) * scaleX;
      const clickY = (e.clientY - rect.top) * scaleY;

      // Buscar qué frame contiene ese punto (x, y)
      const foundKey = Object.keys(state.atlas.frames).find(key => {
        const f = state.atlas.frames[key].frame;
        return clickX >= f.x && clickX < f.x + f.w && clickY >= f.y && clickY < f.y + f.h;
      });

      if (foundKey) {
        stopAnimationLoop();
        if (foundKey.startsWith('face_')) {
          const exprId = foundKey.replace('face_', '').replace('.png', '');
          state.layerConfig.expression = exprId;
          state.layerConfig.enabled = true;
          if (dom.selectExpression) dom.selectExpression.value = exprId;
          if (state.activeFrame.startsWith('face_') || state.activeFrame.startsWith('fx_')) {
            state.activeFrame = 'base_front.png';
          }
          renderMainCanvas();
          renderFramesCatalog();
          showToast(`Expresión ${exprId} aplicada`, 'info');
        } else {
          selectFrame(foundKey);
        }
      }
    });
  }

  // Inputs de archivos
  const inputPng = document.getElementById('input-png');
  if (inputPng) {
    inputPng.addEventListener('change', (e) => {
      if (e.target.files.length) handleFilesUpload(e.target.files);
    });
  }

  const inputJson = document.getElementById('input-json');
  if (inputJson) {
    inputJson.addEventListener('change', (e) => {
      if (e.target.files.length) handleFilesUpload(e.target.files);
    });
  }

  const btnResetDemo = document.getElementById('btn-reset-demo');
  if (btnResetDemo) {
    btnResetDemo.addEventListener('click', resetToProceduralDemo);
  }

  // Drag & Drop global en la ventana
  window.addEventListener('dragover', (e) => {
    e.preventDefault();
    if (dom.dragOverlay) dom.dragOverlay.classList.remove('hidden');
  });
  window.addEventListener('dragleave', (e) => {
    if (e.relatedTarget === null && dom.dragOverlay) {
      dom.dragOverlay.classList.add('hidden');
    }
  });
  window.addEventListener('drop', (e) => {
    e.preventDefault();
    if (dom.dragOverlay) dom.dragOverlay.classList.add('hidden');
    if (e.dataTransfer && e.dataTransfer.files.length) {
      handleFilesUpload(e.dataTransfer.files);
    }
  });

  initSlicerEvents();
  initChromaEvents();
  initLoopBuilderEvents();
  initExporterEvents();
  initCharacterEvents();
}

function handleNewCharacterSubmit(e) {
  e.preventDefault();
  const id = dom.newCharId?.value;
  const name = dom.newCharName?.value;
  const width = parseInt(dom.newCharWidth?.value, 10);
  const height = parseInt(dom.newCharHeight?.value, 10);
  const headAnchorX = parseInt(dom.newCharHeadX?.value, 10);
  const headAnchorY = parseInt(dom.newCharHeadY?.value, 10);
  const sourceType = dom.newCharType?.value || 'procedural';

  const finalize = (baseTexture = null) => {
    try {
      const created = createCustomCharacter({
        id, name, width, height, headAnchorX, headAnchorY, sourceType, baseTexture
      });
      populateCharacterDropdown();
      applyActiveCharacter(created.id);
      dom.modalNewCharacter?.classList.add('hidden');
      dom.formNewCharacter?.reset();
      dom.newCharTextureContainer?.classList.add('hidden');
      showToast(`Personaje "${created.name}" creado con éxito`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const file = dom.newCharFile?.files?.[0];
  if (sourceType === 'texture' && file) {
    const reader = new FileReader();
    reader.onload = (evt) => finalize(evt.target.result);
    reader.readAsDataURL(file);
  } else {
    finalize(null);
  }
}

function initCharacterSelectionEvents() {
  if (dom.selectActiveCharacter) {
    dom.selectActiveCharacter.addEventListener('change', (e) => {
      applyActiveCharacter(e.target.value);
    });
  }
}

function initCharacterModalEvents() {
  if (dom.btnNewCharacter) {
    dom.btnNewCharacter.addEventListener('click', () => {
      dom.modalNewCharacter?.classList.remove('hidden');
      dom.newCharId?.focus();
    });
  }

  const closeModal = () => {
    dom.modalNewCharacter?.classList.add('hidden');
    dom.formNewCharacter?.reset();
    dom.newCharTextureContainer?.classList.add('hidden');
  };

  dom.btnCloseModalChar?.addEventListener('click', closeModal);
  dom.btnCancelNewChar?.addEventListener('click', closeModal);

  if (dom.newCharType) {
    dom.newCharType.addEventListener('change', (e) => {
      const isTex = e.target.value === 'texture';
      dom.newCharTextureContainer?.classList.toggle('hidden', !isTex);
    });
  }

  if (dom.formNewCharacter) {
    dom.formNewCharacter.addEventListener('submit', handleNewCharacterSubmit);
  }
}

function initCharacterTransferEvents() {
  if (dom.btnExportCharacter) {
    dom.btnExportCharacter.addEventListener('click', () => {
      const jsonStr = exportCharacterJson(state.activeCharacterId);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${state.activeCharacterId}.character.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`Personaje "${state.activeCharacterId}" exportado`, 'success');
    });
  }

  if (dom.inputImportCharacter) {
    dom.inputImportCharacter.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const imported = importCharacterJson(evt.target.result);
          populateCharacterDropdown();
          applyActiveCharacter(imported.id);
          showToast(`Personaje "${imported.name}" importado`, 'success');
        } catch (err) {
          showToast(`Error al importar: ${err.message}`, 'error');
        }
      };
      reader.readAsText(file);
    });
  }
}

export function initCharacterEvents() {
  initCharacterSelectionEvents();
  initCharacterModalEvents();
  initCharacterTransferEvents();
}

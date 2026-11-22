/**
 * ============================================================================
 * SPRITE STUDIO - PUNTO DE ENTRADA (BOOTSTRAP)
 * Orquesta la inicialización de módulos ES6, carga procedural y listeners.
 * ============================================================================
 */

import { state } from './modules/state.js';
import { initDomReferences } from './modules/dom.js';
import { applyActiveCharacter } from './modules/loader.js';
import { initEventListeners } from './modules/events.js';

function initApp() {
  initDomReferences();
  applyActiveCharacter(state.activeCharacterId || 'cuboide');
  initEventListeners();
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

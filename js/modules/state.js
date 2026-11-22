/**
 * ============================================================================
 * ESTADO GLOBAL DE LA APLICACIÓN
 * Objeto reactivo/mutable que mantiene la configuración y datos del canvas.
 * ============================================================================
 */

import { DEFAULT_ATLAS_JSON } from './constants.js';

export const state = {
  atlas: JSON.parse(JSON.stringify(DEFAULT_ATLAS_JSON)),
  sheetImage: null,
  isCustomPng: false,
  isCustomJson: false,
  currentCategory: 'turnaround',
  activeFrame: 'turnaround_front_0.png',
  zoom: 4,
  showGrid: false,
  showChecker: true,
  activeLoop: null,
  loopTimer: null,
  loopIndex: 0,
  fps: 6,
  layerConfig: {
    enabled: false,
    expression: 'happy',
    skin: 'default',
    showShadow: true,
    showFx: true
  },
  slicer: {
    enabled: false,
    cols: 10,
    rows: 4,
    cellW: 64,
    cellH: 64,
    offsetX: 0,
    offsetY: 0,
    gutterX: 0,
    gutterY: 0,
    showGuides: false
  },
  chroma: {
    targetColor: '#000000',
    tolerance: 15
  },
  customLoop: {
    frames: [],
    mode: 'loop',
    fps: 8,
    pingpongDir: 1,
    currentIndex: 0
  }
};

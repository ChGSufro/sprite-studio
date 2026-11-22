/**
 * ============================================================================
 * MOTOR DE COMPOSICIÓN MODULAR POR CAPAS (LAYER STACKING COMPOSITOR)
 * Ensambla fotogramas dinámicos superponiendo capas anatómicas, gestuales,
 * de atuendo y efectos visuales en Canvas 2D en memoria (Offscreen Buffer).
 * ============================================================================
 */

import { state, getActiveCharacter } from './state.js';

export const SKIN_PALETTES = {
  default: { id: 'default', name: 'Default Cian' },
  sunset: {
    id: 'sunset',
    name: 'Sunset Naranja',
    colorMap: [
      { from: [72, 245, 224], to: [255, 209, 102] },
      { from: [25, 211, 197], to: [247, 127, 0] },
      { from: [14, 165, 181], to: [214, 40, 40] },
      { from: [11, 122, 148], to: [120, 0, 0] },
      { from: [255, 183, 3],  to: [72, 245, 224] },
      { from: [251, 133, 0],  to: [25, 211, 197] }
    ]
  },
  amethyst: {
    id: 'amethyst',
    name: 'Amethyst Púrpura',
    colorMap: [
      { from: [72, 245, 224], to: [216, 180, 254] },
      { from: [25, 211, 197], to: [168, 85, 247] },
      { from: [14, 165, 181], to: [126, 34, 206] },
      { from: [11, 122, 148], to: [88, 28, 135] },
      { from: [255, 183, 3],  to: [253, 224, 71] },
      { from: [251, 133, 0],  to: [234, 179, 8] }
    ]
  },
  emerald: {
    id: 'emerald',
    name: 'Emerald Verde',
    colorMap: [
      { from: [72, 245, 224], to: [134, 239, 172] },
      { from: [25, 211, 197], to: [34, 197, 94] },
      { from: [14, 165, 181], to: [22, 163, 74] },
      { from: [11, 122, 148], to: [20, 83, 45] },
      { from: [255, 183, 3],  to: [56, 189, 248] },
      { from: [251, 133, 0],  to: [2, 132, 199] }
    ]
  }
};

export const EXPRESSIONS = [
  'neutral', 'happy', 'sad', 'angry', 'confused', 'sleepy', 'wink', 'alert', 'off'
];

const PAL = {
  outline: '#0d1b2a',
  cyanLight: '#48f5e0',
  cyanMain: '#19d3c5',
  cyanDark: '#0b7a94',
  cheek: '#ff9e64',
  white: '#ffffff',
  red: '#f38ba8',
  yellow: '#f9e2af'
};

let compCanvas = null;
let compCtx = null;

function getCompositorCanvas(w = 64, h = 64) {
  if (!compCanvas) {
    compCanvas = document.createElement('canvas');
    compCtx = compCanvas.getContext('2d', { willReadFrequently: true });
  }
  if (compCanvas.width !== w || compCanvas.height !== h) {
    compCanvas.width = w;
    compCanvas.height = h;
  }
  compCtx.imageSmoothingEnabled = false;
  return { canvas: compCanvas, ctx: compCtx };
}

export function getHeadOffsets(frameKey) {
  let yOff = 0, xShift = 0, hasFrontFace = true, isIsometric = false;
  if (!frameKey) return { yOff, xShift, hasFrontFace, isIsometric };

  // Vistas sin cara frontal visible
  if (
    frameKey.includes('profile') ||
    frameKey.includes('side') ||
    frameKey.includes('back') ||
    frameKey.includes('top')
  ) {
    hasFrontFace = false;
  } else if (frameKey.includes('3q_front_left') || frameKey.includes('3ql')) {
    xShift = -1;
  } else if (frameKey.includes('3q_front_right') || frameKey.includes('3qr')) {
    xShift = 1;
  } else if (frameKey.includes('isometric') || frameKey.includes('iso')) {
    isIsometric = true;
  }

  // Desplazamientos verticales según cinemática y respiración
  if (
    frameKey.includes('walk_2') ||
    frameKey.includes('walk_4') ||
    frameKey.includes('idle_breath') ||
    frameKey === 'state_idle_2.png' ||
    frameKey === 'state_alert_surprise.png' ||
    frameKey === 'state_extra_1.png'
  ) {
    yOff = -1;
  } else if (frameKey.includes('crouch') || frameKey === 'state_extra_2.png') {
    yOff = 1;
  } else if (frameKey.includes('jump') || frameKey === 'state_extra_3.png') {
    yOff = -2;
  }
  return { yOff, xShift, hasFrontFace, isIsometric };
}

function getFaceSkinBaseColor(skinKey) {
  if (skinKey === 'sunset') return '#f77f00';
  if (skinKey === 'amethyst') return '#a855f7';
  if (skinKey === 'emerald') return '#22c55e';
  return PAL.cyanMain;
}

const FACES = {
  happy: (px, fx, yOff) => {
    px(11+fx, 13+yOff, 3, 1, PAL.outline); px(10+fx, 14+yOff, 1, 2, PAL.outline);
    px(18+fx, 13+yOff, 3, 1, PAL.outline); px(20+fx, 14+yOff, 1, 2, PAL.outline);
    px(14+fx, 17+yOff, 4, 1, PAL.outline); px(13+fx, 16+yOff, 1, 1, PAL.outline); px(18+fx, 16+yOff, 1, 1, PAL.outline);
    px(9+fx, 16+yOff, 2, 1, PAL.cheek); px(20+fx, 16+yOff, 2, 1, PAL.cheek);
  },
  neutral: (px, fx, yOff) => {
    px(11+fx, 13+yOff, 2, 3, PAL.outline); px(11+fx, 13+yOff, 1, 1, PAL.white);
    px(18+fx, 13+yOff, 2, 3, PAL.outline); px(18+fx, 13+yOff, 1, 1, PAL.white);
    px(14+fx, 17+yOff, 3, 1, PAL.outline);
    px(9+fx, 16+yOff, 2, 1, PAL.cheek); px(20+fx, 16+yOff, 2, 1, PAL.cheek);
  },
  sad: (px, fx, yOff) => {
    px(11+fx, 14+yOff, 2, 2, PAL.outline); px(18+fx, 14+yOff, 2, 2, PAL.outline);
    px(14+fx, 17+yOff, 4, 1, PAL.outline); px(13+fx, 18+yOff, 1, 1, PAL.outline); px(18+fx, 18+yOff, 1, 1, PAL.outline);
  },
  angry: (px, fx, yOff) => {
    px(11+fx, 12+yOff, 3, 1, PAL.outline); px(18+fx, 12+yOff, 3, 1, PAL.outline);
    px(12+fx, 14+yOff, 2, 2, PAL.outline); px(18+fx, 14+yOff, 2, 2, PAL.outline);
    px(14+fx, 18+yOff, 4, 1, PAL.outline);
  },
  confused: (px, fx, yOff) => {
    px(11+fx, 13+yOff, 2, 2, PAL.outline); px(19+fx, 12+yOff, 2, 3, PAL.outline);
    px(14+fx, 17+yOff, 3, 1, PAL.outline);
    px(25, 2, 3, 1, PAL.yellow); px(27, 3, 1, 2, PAL.yellow); px(26, 5, 1, 1, PAL.yellow); px(26, 7, 1, 1, PAL.yellow);
  },
  sleepy: (px, fx, yOff) => {
    px(11+fx, 14+yOff, 3, 1, PAL.outline); px(18+fx, 14+yOff, 3, 1, PAL.outline);
    px(15+fx, 17+yOff, 2, 1, PAL.outline);
    px(24, 3, 3, 1, PAL.white); px(25, 4, 1, 1, PAL.white); px(24, 5, 3, 1, PAL.white);
  },
  wink: (px, fx, yOff) => {
    px(11+fx, 13+yOff, 2, 2, PAL.outline); px(11+fx, 13+yOff, 1, 1, PAL.white);
    px(18+fx, 14+yOff, 3, 1, PAL.outline); px(14+fx, 16+yOff, 4, 1, PAL.outline); px(17+fx, 15+yOff, 1, 1, PAL.outline);
    px(9+fx, 16+yOff, 2, 1, PAL.cheek);
  },
  alert: (px, fx, yOff) => {
    px(10+fx, 12+yOff, 4, 4, PAL.white); px(11+fx, 13+yOff, 2, 2, PAL.outline);
    px(18+fx, 12+yOff, 4, 4, PAL.white); px(19+fx, 13+yOff, 2, 2, PAL.outline);
    px(15+fx, 17+yOff, 2, 2, PAL.outline);
    px(15, 0, 2, 3, PAL.red); px(15, 4, 2, 1, PAL.red);
  },
  off: (px, fx, yOff) => {
    px(11+fx, 14+yOff, 3, 1, PAL.cyanDark); px(18+fx, 14+yOff, 3, 1, PAL.cyanDark);
  }
};

function renderLayerFace(ctx, expr, headOffsets, skinKey) {
  if (!headOffsets.hasFrontFace) return;
  const { yOff, xShift, isIsometric } = headOffsets;
  const char = getActiveCharacter();
  const cellW = char?.meta?.dimensions?.width || 64;
  const scale = cellW <= 32 ? 1 : 2;
  const px = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x * scale, y * scale, w * scale, h * scale); };

  if (isIsometric) {
    const isHappy = expr === 'happy' || expr === 'wink';
    px(10, 13 + yOff, 2, isHappy ? 1 : 2, PAL.outline);
    px(14, 13 + yOff, 2, isHappy ? 1 : 2, PAL.outline);
    px(12, 15 + yOff, 2, 1, PAL.outline);
    return;
  }

  const fx = xShift * 2;
  const drawFace = FACES[expr] || FACES.neutral;
  drawFace(px, fx, yOff);
}

function renderLayerSkin(ctx, w, h, skinKey) {
  if (skinKey === 'default') return;
  const skin = SKIN_PALETTES[skinKey];
  if (!skin || !skin.colorMap) return;

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const map = skin.colorMap;
  const tolSq = 24 * 24;

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 32) continue;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    for (let m = 0; m < map.length; m++) {
      const from = map[m].from;
      const dr = r - from[0], dg = g - from[1], db = b - from[2];
      if (dr * dr + dg * dg + db * db <= tolSq) {
        data[i] = map[m].to[0];
        data[i + 1] = map[m].to[1];
        data[i + 2] = map[m].to[2];
        break;
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);
}

function renderLayerFx(ctx, w, h, showShadow, showFx, expr) {
  const scale = w <= 32 ? 0.5 : 1;
  if (showShadow) {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-over';
    ctx.fillStyle = 'rgba(13, 27, 42, 0.42)';
    const sy = Math.round(h * 0.82);
    ctx.fillRect(Math.round(w * 0.31), sy, Math.round(w * 0.38), 2);
    ctx.fillRect(Math.round(w * 0.25), sy + 2, Math.round(w * 0.5), 2);
    ctx.fillRect(Math.round(w * 0.28), sy + 4, Math.round(w * 0.44), 2);
    ctx.fillRect(Math.round(w * 0.37), sy + 6, Math.round(w * 0.26), 2);
    ctx.restore();
  }

  if (showFx) {
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    const dust = 'rgba(166, 173, 200, 0.65)';
    ctx.fillStyle = dust;
    const dy = Math.round(h * 0.81);
    ctx.fillRect(Math.round(w * 0.12), dy, Math.round(4 * scale), 2);
    ctx.fillRect(Math.round(w * 0.18), dy - 2, Math.round(4 * scale), 2);
    ctx.fillRect(Math.round(w * 0.81), dy, Math.round(4 * scale), 2);
    ctx.fillRect(Math.round(w * 0.75), dy - 2, Math.round(4 * scale), 2);

    if (expr === 'happy') {
      ctx.fillStyle = '#f9e2af';
      ctx.fillRect(Math.round(w * 0.09), Math.round(h * 0.22), 2, 2);
      ctx.fillRect(Math.round(w * 0.84), Math.round(h * 0.28), 2, 2);
    } else if (expr === 'alert') {
      ctx.fillStyle = '#f38ba8';
      ctx.fillRect(Math.round(w * 0.15), Math.round(h * 0.03), 2, 4);
      ctx.fillRect(Math.round(w * 0.81), Math.round(h * 0.03), 2, 4);
    }
    ctx.restore();
  }
}

export function renderCompositedFrame(targetCtx, targetW, targetH, frameEntry, options = {}) {
  const cfg = {
    expression: 'happy',
    skin: 'default',
    showShadow: true,
    showFx: true,
    ...state.layerConfig,
    ...options
  };

  const frame = frameEntry.frame;
  const frameKey = state.activeFrame || '';

  // Si se está inspeccionando una expresión o FX directamente, se dibuja aislado
  if (frameKey.startsWith('face_') || frameKey.startsWith('fx_')) {
    targetCtx.imageSmoothingEnabled = false;
    targetCtx.drawImage(state.sheetImage, frame.x, frame.y, frame.w, frame.h, 0, 0, targetW, targetH);
    return state.sheetImage;
  }

  const { canvas: offCanvas, ctx: offCtx } = getCompositorCanvas(frame.w, frame.h);
  offCtx.clearRect(0, 0, frame.w, frame.h);

  // Capa 0: Base / Anatomía limpia
  offCtx.drawImage(state.sheetImage, frame.x, frame.y, frame.w, frame.h, 0, 0, frame.w, frame.h);

  // Capa 1: Rostro y Expresiones
  const headOffsets = getHeadOffsets(frameKey);
  if (cfg.expression && EXPRESSIONS.includes(cfg.expression)) {
    renderLayerFace(offCtx, cfg.expression, headOffsets, cfg.skin);
  }

  // Capa 2: Skin / Tinte cromático
  if (cfg.skin && cfg.skin !== 'default') {
    renderLayerSkin(offCtx, frame.w, frame.h, cfg.skin);
  }

  // Capa 3: FX / Sombras y Partículas
  renderLayerFx(offCtx, frame.w, frame.h, cfg.showShadow, cfg.showFx, cfg.expression);

  // Transferencia a lienzo destino
  targetCtx.imageSmoothingEnabled = false;
  targetCtx.drawImage(offCanvas, 0, 0, frame.w, frame.h, 0, 0, targetW, targetH);

  return offCanvas;
}

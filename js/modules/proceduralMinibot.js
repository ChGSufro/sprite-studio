/**
 * ============================================================================
 * GENERADOR PROCEDURAL DE ATLAS MODULAR DE "MINIBOT" (320x128 px, celdas 32x32)
 * Proporciones compactas y robóticas para demostrar versatilidad dimensional.
 * ============================================================================
 */

export const DEFAULT_MINIBOT_ATLAS_JSON = {
  frames: {
    // Fila 0 (y: 0) - Poses Base Anatómicas de Minibot (32x32)
    "base_front.png": { frame: { x: 0, y: 0, w: 32, h: 32 }, category: "bases" },
    "base_3ql.png": { frame: { x: 32, y: 0, w: 32, h: 32 }, category: "bases" },
    "base_3qr.png": { frame: { x: 64, y: 0, w: 32, h: 32 }, category: "bases" },
    "base_side.png": { frame: { x: 96, y: 0, w: 32, h: 32 }, category: "bases" },
    "base_back.png": { frame: { x: 128, y: 0, w: 32, h: 32 }, category: "bases" },
    "base_top.png": { frame: { x: 160, y: 0, w: 32, h: 32 }, category: "bases" },
    "base_iso.png": { frame: { x: 192, y: 0, w: 32, h: 32 }, category: "bases" },
    "walk_1.png": { frame: { x: 224, y: 0, w: 32, h: 32 }, category: "bases" },
    "walk_2.png": { frame: { x: 256, y: 0, w: 32, h: 32 }, category: "bases" },
    "walk_3.png": { frame: { x: 288, y: 0, w: 32, h: 32 }, category: "bases" },

    // Fila 1 (y: 32) - Extremidades y Dinámica (32x32)
    "walk_4.png": { frame: { x: 0, y: 32, w: 32, h: 32 }, category: "bases" },
    "arm_wave.png": { frame: { x: 32, y: 32, w: 32, h: 32 }, category: "bases" },
    "arm_celebration.png": { frame: { x: 64, y: 32, w: 32, h: 32 }, category: "bases" },
    "arm_pointing.png": { frame: { x: 96, y: 32, w: 32, h: 32 }, category: "bases" },
    "arm_crossed.png": { frame: { x: 128, y: 32, w: 32, h: 32 }, category: "bases" },
    "base_idle_breath.png": { frame: { x: 160, y: 32, w: 32, h: 32 }, category: "bases" },
    "base_crouch.png": { frame: { x: 192, y: 32, w: 32, h: 32 }, category: "bases" },
    "base_jump.png": { frame: { x: 224, y: 32, w: 32, h: 32 }, category: "bases" },

    // Fila 2 (y: 64) - Banco de Expresiones en Visor
    "face_neutral.png": { frame: { x: 0, y: 64, w: 32, h: 32 }, category: "faces" },
    "face_happy.png": { frame: { x: 32, y: 64, w: 32, h: 32 }, category: "faces" },
    "face_sad.png": { frame: { x: 64, y: 64, w: 32, h: 32 }, category: "faces" },
    "face_angry.png": { frame: { x: 96, y: 64, w: 32, h: 32 }, category: "faces" },
    "face_confused.png": { frame: { x: 128, y: 64, w: 32, h: 32 }, category: "faces" },
    "face_sleepy.png": { frame: { x: 160, y: 64, w: 32, h: 32 }, category: "faces" },
    "face_wink.png": { frame: { x: 192, y: 64, w: 32, h: 32 }, category: "faces" },
    "face_alert.png": { frame: { x: 224, y: 64, w: 32, h: 32 }, category: "faces" },
    "face_off.png": { frame: { x: 256, y: 64, w: 32, h: 32 }, category: "faces" },

    // Fila 3 (y: 96) - Overlays y Efectos
    "fx_shadow.png": { frame: { x: 0, y: 96, w: 32, h: 32 }, category: "fx" },
    "fx_dust_1.png": { frame: { x: 32, y: 96, w: 32, h: 32 }, category: "fx" },
    "fx_dust_2.png": { frame: { x: 64, y: 96, w: 32, h: 32 }, category: "fx" },
    "fx_sign_alert.png": { frame: { x: 96, y: 96, w: 32, h: 32 }, category: "fx" },
    "fx_sign_question.png": { frame: { x: 128, y: 96, w: 32, h: 32 }, category: "fx" },
    "fx_sparkles.png": { frame: { x: 160, y: 96, w: 32, h: 32 }, category: "fx" }
  },
  meta: {
    app: "Minibot Modular Sprite Atlas",
    version: "1.0",
    image: "Minibot_Modular_Atlas_320x128.png",
    format: "RGBA8888",
    size: { w: 320, h: 128 },
    scale: "1",
    cell_size: { w: 32, h: 32 },
    categories: ["bases", "faces", "fx", "states"]
  }
};

const PAL_MINI = {
  outline: '#1e1e2e',
  metalLight: '#cdd6f4',
  metalMain: '#89b4fa',
  metalDark: '#45475a',
  screenBg: '#181825',
  screenCyan: '#a6e3a1',
  antennaTip: '#f38ba8',
  wheelDark: '#313244',
  wheelLight: '#6c7086',
  shadow: 'rgba(17, 17, 27, 0.45)',
  yellow: '#f9e2af',
  red: '#f38ba8'
};

function drawBotBody(ctx, ox, oy, opts = {}) {
  const yOff = opts.yOff || 0;
  const view = opts.view || 'front';
  const arm = opts.arm || 'relaxed';

  // Antena
  ctx.fillStyle = PAL_MINI.antennaTip;
  ctx.fillRect(ox + 15, oy + 2 + yOff, 2, 2);
  ctx.fillStyle = PAL_MINI.outline;
  ctx.fillRect(ox + 15, oy + 4 + yOff, 2, 3);

  // Cabeza/Chasis redondeado (32x32: caja 16x12 centrada en x=8..23, y=7..18)
  ctx.fillStyle = PAL_MINI.outline;
  ctx.fillRect(ox + 7, oy + 7 + yOff, 18, 13);
  ctx.fillStyle = PAL_MINI.metalMain;
  ctx.fillRect(ox + 8, oy + 8 + yOff, 16, 11);
  ctx.fillStyle = PAL_MINI.metalLight;
  ctx.fillRect(ox + 9, oy + 8 + yOff, 14, 2);

  // Visor frontal / Pantalla
  if (view !== 'back' && view !== 'top') {
    ctx.fillStyle = PAL_MINI.screenBg;
    const scrX = view === 'left' ? 8 : (view === 'right' ? 14 : 10);
    const scrW = (view === 'left' || view === 'right') ? 10 : 12;
    ctx.fillRect(ox + scrX, oy + 11 + yOff, scrW, 6);
  }

  // Ruedas / Orugas inferiores (y=21..27)
  ctx.fillStyle = PAL_MINI.outline;
  ctx.fillRect(ox + 8, oy + 21 + yOff, 16, 6);
  ctx.fillStyle = PAL_MINI.wheelDark;
  ctx.fillRect(ox + 9, oy + 22 + yOff, 14, 4);
  ctx.fillStyle = PAL_MINI.wheelLight;
  ctx.fillRect(ox + 10, oy + 23 + yOff, 3, 2);
  ctx.fillRect(ox + 19, oy + 23 + yOff, 3, 2);

  // Brazos mecánicos según pose
  drawBotArms(ctx, ox, oy, yOff, arm);
}

function drawBotArms(ctx, ox, oy, yOff, arm) {
  ctx.fillStyle = PAL_MINI.outline;
  if (arm === 'wave') {
    ctx.fillRect(ox + 4, oy + 7 + yOff, 3, 5);
    ctx.fillRect(ox + 25, oy + 12 + yOff, 3, 5);
  } else if (arm === 'celebrate') {
    ctx.fillRect(ox + 4, oy + 7 + yOff, 3, 5);
    ctx.fillRect(ox + 25, oy + 7 + yOff, 3, 5);
  } else {
    ctx.fillRect(ox + 5, oy + 13 + yOff, 2, 5);
    ctx.fillRect(ox + 25, oy + 13 + yOff, 2, 5);
  }
}

function drawBotFace(ctx, ox, oy, expr) {
  // Fondo de pantalla en fila 2
  ctx.fillStyle = PAL_MINI.screenBg;
  ctx.fillRect(ox + 8, oy + 10, 16, 10);
  ctx.fillStyle = PAL_MINI.screenCyan;

  if (expr === 'happy') {
    ctx.fillRect(ox + 11, oy + 12, 3, 1); ctx.fillRect(ox + 18, oy + 12, 3, 1);
    ctx.fillRect(ox + 13, oy + 15, 6, 2);
  } else if (expr === 'sad') {
    ctx.fillRect(ox + 11, oy + 13, 3, 2); ctx.fillRect(ox + 18, oy + 13, 3, 2);
    ctx.fillRect(ox + 14, oy + 17, 4, 1);
  } else if (expr === 'angry') {
    ctx.fillRect(ox + 11, oy + 12, 3, 2); ctx.fillRect(ox + 18, oy + 12, 3, 2);
    ctx.fillRect(ox + 12, oy + 16, 8, 2);
  } else if (expr === 'alert') {
    ctx.fillStyle = PAL_MINI.red;
    ctx.fillRect(ox + 15, oy + 11, 2, 5); ctx.fillRect(ox + 15, oy + 17, 2, 2);
  } else if (expr === 'off') {
    ctx.fillStyle = PAL_MINI.metalDark;
    ctx.fillRect(ox + 12, oy + 14, 2, 2); ctx.fillRect(ox + 18, oy + 14, 2, 2);
  } else {
    // Neutral
    ctx.fillRect(ox + 11, oy + 13, 3, 3); ctx.fillRect(ox + 18, oy + 13, 3, 3);
    ctx.fillRect(ox + 14, oy + 17, 4, 1);
  }
}

export function generarSpriteSheetMinibot() {
  const offCanvas = document.createElement('canvas');
  offCanvas.width = 320;
  offCanvas.height = 128;
  const ctx = offCanvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  // Fila 0 (Poses base)
  drawBotBody(ctx, 0, 0, { view: 'front' });
  drawBotBody(ctx, 32, 0, { view: 'left' });
  drawBotBody(ctx, 64, 0, { view: 'right' });
  drawBotBody(ctx, 96, 0, { view: 'left' });
  drawBotBody(ctx, 128, 0, { view: 'back' });
  drawBotBody(ctx, 160, 0, { view: 'top' });
  drawBotBody(ctx, 192, 0, { view: 'front', yOff: -1 });
  drawBotBody(ctx, 224, 0, { view: 'front', yOff: 1 });
  drawBotBody(ctx, 256, 0, { view: 'front', yOff: -1 });
  drawBotBody(ctx, 288, 0, { view: 'front', yOff: 1 });

  // Fila 1 (Extremidades)
  drawBotBody(ctx, 0, 32, { view: 'front', yOff: -1 });
  drawBotBody(ctx, 32, 32, { arm: 'wave' });
  drawBotBody(ctx, 64, 32, { arm: 'celebrate', yOff: -2 });
  drawBotBody(ctx, 96, 32, { arm: 'wave' });
  drawBotBody(ctx, 128, 32, { arm: 'relaxed' });
  drawBotBody(ctx, 160, 32, { yOff: -1 });
  drawBotBody(ctx, 192, 32, { yOff: 2 });
  drawBotBody(ctx, 224, 32, { arm: 'celebrate', yOff: -3 });

  // Fila 2 (Expresiones)
  const exprs = ['neutral', 'happy', 'sad', 'angry', 'confused', 'sleepy', 'wink', 'alert', 'off'];
  exprs.forEach((e, idx) => drawBotFace(ctx, idx * 32, 64, e));

  // Fila 3 (FX y Sombras)
  ctx.fillStyle = PAL_MINI.shadow;
  ctx.fillRect(8, 96 + 26, 16, 2);
  ctx.fillRect(10, 96 + 28, 12, 1);

  ctx.fillStyle = PAL_MINI.yellow;
  ctx.fillRect(96 + 15, 96 + 6, 2, 4); ctx.fillRect(96 + 15, 96 + 12, 2, 2);

  return offCanvas;
}

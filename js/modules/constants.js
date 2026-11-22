/**
 * ============================================================================
 * CONSTANTES DE LA APLICACIÓN
 * Atlas por defecto, etiquetas semánticas y secuencias de animación predefinidas.
 * Arquitectura de Componentes Desacoplados (Poses Base, Rostros, Overlays FX).
 * ============================================================================
 */

export const DEFAULT_ATLAS_JSON = {
  frames: {
    // Fila 0 (y: 0) - Poses Base Anatómicas: Vistas y Ciclo de Caminata (1/2)
    "base_front.png": { frame: { x: 0, y: 0, w: 64, h: 64 }, category: "bases", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },
    "base_3ql.png": { frame: { x: 64, y: 0, w: 64, h: 64 }, category: "bases", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },
    "base_3qr.png": { frame: { x: 128, y: 0, w: 64, h: 64 }, category: "bases", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },
    "base_side.png": { frame: { x: 192, y: 0, w: 64, h: 64 }, category: "bases", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },
    "base_back.png": { frame: { x: 256, y: 0, w: 64, h: 64 }, category: "bases", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },
    "base_top.png": { frame: { x: 320, y: 0, w: 64, h: 64 }, category: "bases", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },
    "base_iso.png": { frame: { x: 384, y: 0, w: 64, h: 64 }, category: "bases", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },
    "walk_1.png": { frame: { x: 448, y: 0, w: 64, h: 64 }, category: "bases", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },
    "walk_2.png": { frame: { x: 512, y: 0, w: 64, h: 64 }, category: "bases", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },
    "walk_3.png": { frame: { x: 576, y: 0, w: 64, h: 64 }, category: "bases", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },

    // Fila 1 (y: 64) - Poses Base Anatómicas: Ciclo de Caminata (2/2) y Extremidades
    "walk_4.png": { frame: { x: 0, y: 64, w: 64, h: 64 }, category: "bases", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },
    "arm_wave.png": { frame: { x: 64, y: 64, w: 64, h: 64 }, category: "bases", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },
    "arm_celebration.png": { frame: { x: 128, y: 64, w: 64, h: 64 }, category: "bases", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },
    "arm_pointing.png": { frame: { x: 192, y: 64, w: 64, h: 64 }, category: "bases", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },
    "arm_crossed.png": { frame: { x: 256, y: 64, w: 64, h: 64 }, category: "bases", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },
    "base_idle_breath.png": { frame: { x: 320, y: 64, w: 64, h: 64 }, category: "bases", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },
    "base_crouch.png": { frame: { x: 384, y: 64, w: 64, h: 64 }, category: "bases", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },
    "base_jump.png": { frame: { x: 448, y: 64, w: 64, h: 64 }, category: "bases", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },

    // Fila 2 (y: 128) - Banco de Micro-Expresiones Faciales Desacopladas
    "face_neutral.png": { frame: { x: 0, y: 128, w: 64, h: 64 }, category: "faces", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },
    "face_happy.png": { frame: { x: 64, y: 128, w: 64, h: 64 }, category: "faces", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },
    "face_sad.png": { frame: { x: 128, y: 128, w: 64, h: 64 }, category: "faces", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },
    "face_angry.png": { frame: { x: 192, y: 128, w: 64, h: 64 }, category: "faces", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },
    "face_confused.png": { frame: { x: 256, y: 128, w: 64, h: 64 }, category: "faces", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },
    "face_sleepy.png": { frame: { x: 320, y: 128, w: 64, h: 64 }, category: "faces", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },
    "face_wink.png": { frame: { x: 384, y: 128, w: 64, h: 64 }, category: "faces", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },
    "face_alert.png": { frame: { x: 448, y: 128, w: 64, h: 64 }, category: "faces", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },
    "face_off.png": { frame: { x: 512, y: 128, w: 64, h: 64 }, category: "faces", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },

    // Fila 3 (y: 192) - Banco de Overlays y Efectos (FX)
    "fx_shadow.png": { frame: { x: 0, y: 192, w: 64, h: 64 }, category: "fx", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },
    "fx_dust_1.png": { frame: { x: 64, y: 192, w: 64, h: 64 }, category: "fx", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },
    "fx_dust_2.png": { frame: { x: 128, y: 192, w: 64, h: 64 }, category: "fx", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },
    "fx_sign_alert.png": { frame: { x: 192, y: 192, w: 64, h: 64 }, category: "fx", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },
    "fx_sign_question.png": { frame: { x: 256, y: 192, w: 64, h: 64 }, category: "fx", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } },
    "fx_sparkles.png": { frame: { x: 320, y: 192, w: 64, h: 64 }, category: "fx", rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 } }
  },
  meta: {
    app: "Cuboide Modular Sprite Atlas",
    version: "2.0",
    image: "Cuboide_Modular_Atlas_640x256.png",
    format: "RGBA8888",
    size: { w: 640, h: 256 },
    scale: "1",
    cell_size: { w: 64, h: 64 },
    categories: ["bases", "faces", "fx", "states"]
  }
};

// Etiquetas semánticas en español para la UI
export const FRAME_LABELS = {
  // Poses Base Anatómicas
  "base_front.png": "Frente Limpio (0°)",
  "base_3ql.png": "3/4 Frente Izq (45°)",
  "base_3qr.png": "3/4 Frente Der (45°)",
  "base_side.png": "Perfil Lateral (90°)",
  "base_back.png": "Dorsal / Espalda (180°)",
  "base_top.png": "Vista Cenital (Arriba)",
  "base_iso.png": "Vista Isométrica Voxel",
  "walk_1.png": "Caminata - Paso 1",
  "walk_2.png": "Caminata - Paso 2 (Rebote)",
  "walk_3.png": "Caminata - Paso 3",
  "walk_4.png": "Caminata - Paso 4 (Rebote)",
  "arm_wave.png": "Saludando (Brazo Arriba)",
  "arm_celebration.png": "Celebración (Brazos Arriba)",
  "arm_pointing.png": "Señalando al Frente",
  "arm_crossed.png": "Brazos Cruzados",
  "base_idle_breath.png": "Respiración / Reposo",
  "base_crouch.png": "Agachado / Carga",
  "base_jump.png": "Salto / Suspensión",

  // Banco de Expresiones
  "face_neutral.png": "Neutral (• •)",
  "face_happy.png": "Feliz (^ ^)",
  "face_sad.png": "Triste",
  "face_angry.png": "Enojado",
  "face_confused.png": "Confundido (?)",
  "face_sleepy.png": "Dormido (Zzz)",
  "face_wink.png": "Guiño (^_~)",
  "face_alert.png": "Alerta (!)",
  "face_off.png": "Desactivado / Off",

  // Banco de Efectos (FX)
  "fx_shadow.png": "Sombra de Suelo",
  "fx_dust_1.png": "Partículas de Polvo 1",
  "fx_dust_2.png": "Partículas de Polvo 2",
  "fx_sign_alert.png": "Signo de Alerta (!)",
  "fx_sign_question.png": "Signo de Duda (?)",
  "fx_sparkles.png": "Destellos / Estrellas"
};

// Secuencias de animación predefinidas del Maniquí Modular
export const ANIMATION_LOOPS = {
  idle: ["base_front.png", "base_idle_breath.png"],
  walk: ["walk_1.png", "walk_2.png", "walk_3.png", "walk_4.png"],
  turnaround: [
    "base_front.png",
    "base_3qr.png",
    "base_side.png",
    "base_back.png",
    "base_side.png",
    "base_3ql.png"
  ],
  celebration: [
    "base_front.png",
    "arm_celebration.png",
    "base_jump.png",
    "arm_wave.png"
  ],
  // Compatibilidad hacia atrás
  processing: ["base_idle_breath.png", "base_crouch.png", "base_jump.png"],
  swing: ["walk_1.png", "walk_2.png", "walk_3.png", "walk_4.png"]
};

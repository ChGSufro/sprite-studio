/**
 * ============================================================================
 * GENERADOR PROCEDURAL DE ATLAS MODULAR DE "CUBOIDE" (640x256 px)
 * Arquitectura de Componentes Desacoplados:
 * - Fila 0 & 1: Poses Anatómicas Base (Maniquí con rostro limpio sin caras horneadas).
 * - Fila 2: Banco de Micro-Expresiones Faciales Desacopladas.
 * - Fila 3: Banco de Overlays FX (Sombras, Partículas de Polvo, Signos de Exclamación/Duda).
 * ============================================================================
 */

export function generarSpriteSheetProcedural() {
  const offCanvas = document.createElement('canvas');
  offCanvas.width = 640;
  offCanvas.height = 256;
  const ctx = offCanvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  // Paleta voxel fiel a Cuboide
  const PAL = {
    outline: '#0d1b2a',
    cyanLight: '#48f5e0',
    cyanMain: '#19d3c5',
    cyanMid: '#0ea5b5',
    cyanDark: '#0b7a94',
    orangeLight: '#ffb703',
    orangeDark: '#fb8500',
    cheek: '#ff9e64',
    white: '#ffffff',
    red: '#f38ba8',
    yellow: '#f9e2af',
    dust: 'rgba(166, 173, 200, 0.65)',
    shadow: 'rgba(13, 27, 42, 0.42)'
  };

  // Helper para dibujar rectángulos alineados a grilla de 2px (estilo 32x32 escalado 2x a 64x64)
  function px(ox, oy, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(ox + x * 2, oy + y * 2, w * 2, h * 2);
  }

  // Dibuja el cuerpo base del Maniquí con ROSTRO LIMPIO (sin caras horneadas)
  function dibujarCuerpoBase(ox, oy, opts = {}) {
    const yOff = opts.yOff || 0;
    const view = opts.view || 'front'; // front, back, left, right, 3qL, 3qR, top, iso
    const armPose = opts.armPose || 'relaxed';
    const legPose = opts.legPose || 'standing';

    if (view === 'top') {
      // Vista cenital (desde arriba)
      px(ox, oy, 7, 6, 18, 20, PAL.outline);
      px(ox, oy, 8, 7, 16, 18, PAL.cyanMain);
      px(ox, oy, 9, 8, 14, 16, PAL.cyanLight);
      px(ox, oy, 11, 10, 10, 12, PAL.cyanMid);
      px(ox, oy, 13, 12, 6, 8, PAL.cyanLight);
      px(ox, oy, 8, 19, 3, 4, PAL.orangeLight);
      px(ox, oy, 9, 20, 2, 2, PAL.orangeDark);
      px(ox, oy, 5, 13, 2, 6, PAL.outline);
      px(ox, oy, 6, 14, 1, 4, PAL.cyanDark);
      px(ox, oy, 25, 13, 2, 6, PAL.outline);
      px(ox, oy, 25, 14, 1, 4, PAL.cyanDark);
      return;
    }

    if (view === 'iso') {
      // Vista Isométrica Voxel limpia (maniquí sin rostro horneado)
      px(ox, oy, 8, 7 + yOff, 16, 18, PAL.outline);
      // Cara superior
      px(ox, oy, 10, 6 + yOff, 12, 4, PAL.cyanLight);
      px(ox, oy, 12, 5 + yOff, 8, 2, PAL.cyanLight);
      // Cara izquierda (iluminada - área limpia para expresión)
      px(ox, oy, 8, 9 + yOff, 9, 14, PAL.cyanMain);
      px(ox, oy, 8, 19 + yOff, 9, 4, PAL.cyanMid);
      // Cara derecha (sombra)
      px(ox, oy, 17, 9 + yOff, 7, 14, PAL.cyanDark);
      // Esquina naranja superior
      px(ox, oy, 14, 8 + yOff, 3, 3, PAL.orangeLight);
      // Patas
      px(ox, oy, 10, 24 + yOff, 3, 3, PAL.outline);
      px(ox, oy, 11, 24 + yOff, 2, 2, PAL.cyanDark);
      px(ox, oy, 17, 24 + yOff, 3, 3, PAL.outline);
      px(ox, oy, 17, 24 + yOff, 2, 2, PAL.cyanDark);
      return;
    }

    // Ancho y desplazamiento según ángulo
    let bodyX = 8, bodyW = 16;
    if (view === 'left' || view === 'right') {
      bodyX = 10; bodyW = 12;
    } else if (view === '3qL' || view === '3qR') {
      bodyX = 9; bodyW = 14;
    }

    // Bloque superior (cresta voxel)
    px(ox, oy, bodyX + 4, 4 + yOff, bodyW - 8, 2, PAL.outline);
    px(ox, oy, bodyX + 5, 5 + yOff, bodyW - 10, 1, PAL.cyanLight);

    // Contorno principal del cubo
    px(ox, oy, bodyX, 6 + yOff, bodyW, 18, PAL.outline);
    // Relleno principal cian
    px(ox, oy, bodyX + 1, 7 + yOff, bodyW - 2, 16, PAL.cyanMain);
    // Franja superior iluminada
    px(ox, oy, bodyX + 2, 7 + yOff, bodyW - 4, 2, PAL.cyanLight);
    // Franja inferior sombreada
    px(ox, oy, bodyX + 1, 20 + yOff, bodyW - 2, 3, PAL.cyanMid);

    // Detalles según vista
    if (view === 'front' || view === '3qL' || view === '3qR') {
      if (view !== '3qR') px(ox, oy, bodyX + 1, 7 + yOff, 2, 2, PAL.orangeLight);
      if (view !== '3qL') px(ox, oy, bodyX + bodyW - 3, 7 + yOff, 2, 2, PAL.orangeLight);
    } else if (view === 'back') {
      px(ox, oy, 13, 9 + yOff, 6, 5, PAL.outline);
      px(ox, oy, 14, 10 + yOff, 4, 3, PAL.cyanMid);
    } else if (view === 'left' || view === 'right') {
      const relX = view === 'left' ? 10 : 16;
      px(ox, oy, relX, 10 + yOff, 5, 6, PAL.outline);
      px(ox, oy, relX + 1, 11 + yOff, 3, 4, PAL.cyanMid);
    }

    // Extremidades superiores (Brazos)
    if (armPose === 'relaxed') {
      if (view !== 'left') {
        px(ox, oy, bodyX + bodyW, 12 + yOff, 3, 7, PAL.outline);
        px(ox, oy, bodyX + bodyW, 13 + yOff, 2, 5, PAL.cyanMid);
      }
      if (view !== 'right') {
        px(ox, oy, bodyX - 3, 12 + yOff, 3, 7, PAL.outline);
        px(ox, oy, bodyX - 2, 13 + yOff, 2, 5, PAL.cyanLight);
      }
    } else if (armPose === 'waving') {
      // Brazo izq relajado
      px(ox, oy, bodyX - 3, 12 + yOff, 3, 7, PAL.outline);
      px(ox, oy, bodyX - 2, 13 + yOff, 2, 5, PAL.cyanLight);
      // Brazo der saludando arriba
      px(ox, oy, bodyX + bodyW, 7 + yOff, 3, 7, PAL.outline);
      px(ox, oy, bodyX + bodyW, 7 + yOff, 2, 5, PAL.cyanMain);
      px(ox, oy, bodyX + bodyW + 1, 5 + yOff, 3, 3, PAL.cyanLight);
    } else if (armPose === 'celebration') {
      // Ambos brazos arriba
      px(ox, oy, bodyX - 3, 6 + yOff, 3, 7, PAL.outline);
      px(ox, oy, bodyX - 2, 6 + yOff, 2, 6, PAL.cyanLight);
      px(ox, oy, bodyX + bodyW, 6 + yOff, 3, 7, PAL.outline);
      px(ox, oy, bodyX + bodyW, 6 + yOff, 2, 6, PAL.cyanMain);
    } else if (armPose === 'pointing_side') {
      px(ox, oy, bodyX - 3, 13 + yOff, 3, 6, PAL.outline);
      px(ox, oy, bodyX - 2, 14 + yOff, 2, 4, PAL.cyanLight);
      // Brazo der horizontal
      px(ox, oy, bodyX + bodyW, 13 + yOff, 6, 3, PAL.outline);
      px(ox, oy, bodyX + bodyW, 14 + yOff, 5, 2, PAL.cyanMain);
    } else if (armPose === 'crossed') {
      px(ox, oy, bodyX + 2, 16 + yOff, bodyW - 4, 3, PAL.outline);
      px(ox, oy, bodyX + 3, 17 + yOff, bodyW - 6, 2, PAL.cyanDark);
    } else if (armPose === 'walk_1') {
      // Brazo izq oscila atrás
      px(ox, oy, bodyX - 3, 14 + yOff, 3, 6, PAL.outline);
      px(ox, oy, bodyX - 2, 15 + yOff, 2, 4, PAL.cyanLight);
      // Brazo der oscila adelante
      px(ox, oy, bodyX + bodyW, 10 + yOff, 3, 6, PAL.outline);
      px(ox, oy, bodyX + bodyW, 11 + yOff, 2, 4, PAL.cyanMid);
    } else if (armPose === 'walk_3') {
      // Brazo izq oscila adelante
      px(ox, oy, bodyX - 3, 10 + yOff, 3, 6, PAL.outline);
      px(ox, oy, bodyX - 2, 11 + yOff, 2, 4, PAL.cyanLight);
      // Brazo der oscila atrás
      px(ox, oy, bodyX + bodyW, 14 + yOff, 3, 6, PAL.outline);
      px(ox, oy, bodyX + bodyW, 15 + yOff, 2, 4, PAL.cyanMid);
    }

    // Extremidades inferiores (Patas y Caminata)
    if (legPose === 'standing') {
      if (view === 'front' || view === 'back') {
        px(ox, oy, 10, 24 + yOff, 4, 3, PAL.outline);
        px(ox, oy, 11, 24 + yOff, 2, 2, PAL.cyanDark);
        px(ox, oy, 18, 24 + yOff, 4, 3, PAL.outline);
        px(ox, oy, 19, 24 + yOff, 2, 2, PAL.cyanDark);
      } else if (view === '3qL') {
        px(ox, oy, 9, 24 + yOff, 4, 3, PAL.outline);
        px(ox, oy, 10, 24 + yOff, 2, 2, PAL.cyanDark);
        px(ox, oy, 17, 24 + yOff, 4, 3, PAL.outline);
        px(ox, oy, 18, 24 + yOff, 2, 2, PAL.cyanDark);
      } else if (view === '3qR') {
        px(ox, oy, 11, 24 + yOff, 4, 3, PAL.outline);
        px(ox, oy, 12, 24 + yOff, 2, 2, PAL.cyanDark);
        px(ox, oy, 19, 24 + yOff, 4, 3, PAL.outline);
        px(ox, oy, 20, 24 + yOff, 2, 2, PAL.cyanDark);
      } else if (view === 'left' || view === 'right') {
        px(ox, oy, 14, 24 + yOff, 4, 3, PAL.outline);
        px(ox, oy, 15, 24 + yOff, 2, 2, PAL.cyanDark);
      }
    } else if (legPose === 'walk_1') {
      // Pata izq adelante (+1 Y), Pata der atrás (-1 Y)
      px(ox, oy, 9, 25 + yOff, 4, 3, PAL.outline);
      px(ox, oy, 10, 25 + yOff, 2, 2, PAL.cyanDark);
      px(ox, oy, 19, 23 + yOff, 4, 3, PAL.outline);
      px(ox, oy, 20, 23 + yOff, 2, 2, PAL.cyanDark);
    } else if (legPose === 'walk_2' || legPose === 'walk_4') {
      // Pata media / Paso de contacto (ambas alineadas mientras el cuerpo rebota yOff = -1)
      px(ox, oy, 10, 24 + yOff, 4, 3, PAL.outline);
      px(ox, oy, 11, 24 + yOff, 2, 2, PAL.cyanDark);
      px(ox, oy, 18, 24 + yOff, 4, 3, PAL.outline);
      px(ox, oy, 19, 24 + yOff, 2, 2, PAL.cyanDark);
    } else if (legPose === 'walk_3') {
      // Pata der adelante (+1 Y), Pata izq atrás (-1 Y)
      px(ox, oy, 10, 23 + yOff, 4, 3, PAL.outline);
      px(ox, oy, 11, 23 + yOff, 2, 2, PAL.cyanDark);
      px(ox, oy, 18, 25 + yOff, 4, 3, PAL.outline);
      px(ox, oy, 19, 25 + yOff, 2, 2, PAL.cyanDark);
    } else if (legPose === 'jump') {
      // Patas encogidas arriba
      px(ox, oy, 10, 23 + yOff, 4, 2, PAL.outline);
      px(ox, oy, 11, 23 + yOff, 2, 1, PAL.cyanDark);
      px(ox, oy, 18, 23 + yOff, 4, 2, PAL.outline);
      px(ox, oy, 19, 23 + yOff, 2, 1, PAL.cyanDark);
    }
  }

  // Dibuja micro-expresiones faciales desacopladas sobre fondo transparente
  function dibujarRostro(ox, oy, expr = 'neutral', yOff = 0, xShift = 0) {
    const fx = xShift * 2;
    if (expr === 'neutral') {
      px(ox, oy, 11 + fx, 13 + yOff, 2, 3, PAL.outline);
      px(ox, oy, 11 + fx, 13 + yOff, 1, 1, PAL.white);
      px(ox, oy, 18 + fx, 13 + yOff, 2, 3, PAL.outline);
      px(ox, oy, 18 + fx, 13 + yOff, 1, 1, PAL.white);
      px(ox, oy, 14 + fx, 17 + yOff, 3, 1, PAL.outline);
      px(ox, oy, 9 + fx, 16 + yOff, 2, 1, PAL.cheek);
      px(ox, oy, 20 + fx, 16 + yOff, 2, 1, PAL.cheek);
    } else if (expr === 'happy') {
      px(ox, oy, 11 + fx, 13 + yOff, 3, 1, PAL.outline);
      px(ox, oy, 10 + fx, 14 + yOff, 1, 2, PAL.outline);
      px(ox, oy, 18 + fx, 13 + yOff, 3, 1, PAL.outline);
      px(ox, oy, 20 + fx, 14 + yOff, 1, 2, PAL.outline);
      px(ox, oy, 14 + fx, 17 + yOff, 4, 1, PAL.outline);
      px(ox, oy, 13 + fx, 16 + yOff, 1, 1, PAL.outline);
      px(ox, oy, 18 + fx, 16 + yOff, 1, 1, PAL.outline);
      px(ox, oy, 9 + fx, 16 + yOff, 2, 1, PAL.cheek);
      px(ox, oy, 20 + fx, 16 + yOff, 2, 1, PAL.cheek);
    } else if (expr === 'sad') {
      px(ox, oy, 11 + fx, 14 + yOff, 2, 2, PAL.outline);
      px(ox, oy, 18 + fx, 14 + yOff, 2, 2, PAL.outline);
      px(ox, oy, 14 + fx, 17 + yOff, 4, 1, PAL.outline);
      px(ox, oy, 13 + fx, 18 + yOff, 1, 1, PAL.outline);
      px(ox, oy, 18 + fx, 18 + yOff, 1, 1, PAL.outline);
    } else if (expr === 'angry') {
      px(ox, oy, 11 + fx, 12 + yOff, 3, 1, PAL.outline);
      px(ox, oy, 18 + fx, 12 + yOff, 3, 1, PAL.outline);
      px(ox, oy, 12 + fx, 14 + yOff, 2, 2, PAL.outline);
      px(ox, oy, 18 + fx, 14 + yOff, 2, 2, PAL.outline);
      px(ox, oy, 14 + fx, 18 + yOff, 4, 1, PAL.outline);
    } else if (expr === 'confused') {
      px(ox, oy, 11 + fx, 13 + yOff, 2, 2, PAL.outline);
      px(ox, oy, 19 + fx, 12 + yOff, 2, 3, PAL.outline);
      px(ox, oy, 14 + fx, 17 + yOff, 3, 1, PAL.outline);
      px(ox, oy, 25, 2, 3, 1, PAL.yellow);
      px(ox, oy, 27, 3, 1, 2, PAL.yellow);
      px(ox, oy, 26, 5, 1, 1, PAL.yellow);
      px(ox, oy, 26, 7, 1, 1, PAL.yellow);
    } else if (expr === 'sleepy') {
      px(ox, oy, 11 + fx, 14 + yOff, 3, 1, PAL.outline);
      px(ox, oy, 18 + fx, 14 + yOff, 3, 1, PAL.outline);
      px(ox, oy, 15 + fx, 17 + yOff, 2, 1, PAL.outline);
      px(ox, oy, 24, 3, 3, 1, PAL.white);
      px(ox, oy, 25, 4, 1, 1, PAL.white);
      px(ox, oy, 24, 5, 3, 1, PAL.white);
    } else if (expr === 'wink') {
      px(ox, oy, 11 + fx, 13 + yOff, 2, 2, PAL.outline);
      px(ox, oy, 11 + fx, 13 + yOff, 1, 1, PAL.white);
      px(ox, oy, 18 + fx, 14 + yOff, 3, 1, PAL.outline);
      px(ox, oy, 14 + fx, 16 + yOff, 4, 1, PAL.outline);
      px(ox, oy, 17 + fx, 15 + yOff, 1, 1, PAL.outline);
      px(ox, oy, 9 + fx, 16 + yOff, 2, 1, PAL.cheek);
    } else if (expr === 'alert') {
      px(ox, oy, 10 + fx, 12 + yOff, 4, 4, PAL.white);
      px(ox, oy, 11 + fx, 13 + yOff, 2, 2, PAL.outline);
      px(ox, oy, 18 + fx, 12 + yOff, 4, 4, PAL.white);
      px(ox, oy, 19 + fx, 13 + yOff, 2, 2, PAL.outline);
      px(ox, oy, 15 + fx, 17 + yOff, 2, 2, PAL.outline);
      px(ox, oy, 15, 0, 2, 3, PAL.red);
      px(ox, oy, 15, 4, 2, 1, PAL.red);
    } else if (expr === 'off') {
      px(ox, oy, 11 + fx, 14 + yOff, 3, 1, PAL.cyanDark);
      px(ox, oy, 18 + fx, 14 + yOff, 3, 1, PAL.cyanDark);
    }
  }

  // --- FILA 0 (y = 0): Vistas Anatómicas y Caminata Bípeda (1/2) ---
  // Maniquí LIMPIO sin caras horneadas
  dibujarCuerpoBase(0, 0, { view: 'front' });
  dibujarCuerpoBase(64, 0, { view: '3qL' });
  dibujarCuerpoBase(128, 0, { view: '3qR' });
  dibujarCuerpoBase(192, 0, { view: 'left' });
  dibujarCuerpoBase(256, 0, { view: 'back' });
  dibujarCuerpoBase(320, 0, { view: 'top' });
  dibujarCuerpoBase(384, 0, { view: 'iso' });
  // Caminata 1 a 3
  dibujarCuerpoBase(448, 0, { view: 'front', legPose: 'walk_1', armPose: 'walk_1', yOff: 0 });
  dibujarCuerpoBase(512, 0, { view: 'front', legPose: 'walk_2', armPose: 'relaxed', yOff: -1 });
  dibujarCuerpoBase(576, 0, { view: 'front', legPose: 'walk_3', armPose: 'walk_3', yOff: 0 });

  // --- FILA 1 (y = 64): Caminata Bípeda (2/2) y Extremidades / Poses ---
  dibujarCuerpoBase(0, 64, { view: 'front', legPose: 'walk_4', armPose: 'relaxed', yOff: -1 });
  dibujarCuerpoBase(64, 64, { armPose: 'waving' });
  dibujarCuerpoBase(128, 64, { armPose: 'celebration' });
  dibujarCuerpoBase(192, 64, { armPose: 'pointing_side' });
  dibujarCuerpoBase(256, 64, { armPose: 'crossed' });
  dibujarCuerpoBase(320, 64, { yOff: -1 }); // Reposo / respiración
  dibujarCuerpoBase(384, 64, { yOff: 1, legPose: 'crouch' }); // Agachado
  dibujarCuerpoBase(448, 64, { yOff: -2, legPose: 'jump', armPose: 'celebration' }); // Salto

  // --- FILA 2 (y = 128): Banco de Micro-Expresiones Faciales Desacopladas ---
  const expresiones = ['neutral', 'happy', 'sad', 'angry', 'confused', 'sleepy', 'wink', 'alert', 'off'];
  expresiones.forEach((expr, col) => {
    const ox = col * 64;
    dibujarRostro(ox, 128, expr, 0, 0);
  });

  // --- FILA 3 (y = 192): Banco de Overlays y Efectos (FX) ---
  // fx_shadow (0, 192): Sombra de contacto de suelo elíptica
  ctx.fillStyle = PAL.shadow;
  ctx.fillRect(20, 192 + 52, 24, 2);
  ctx.fillRect(16, 192 + 54, 32, 2);
  ctx.fillRect(18, 192 + 56, 28, 2);
  ctx.fillRect(24, 192 + 58, 16, 2);

  // fx_dust_1 (64, 192): Partículas de polvo
  ctx.fillStyle = PAL.dust;
  ctx.fillRect(64 + 8, 192 + 52, 4, 2);
  ctx.fillRect(64 + 12, 192 + 50, 4, 2);
  ctx.fillRect(64 + 10, 192 + 48, 2, 2);

  // fx_dust_2 (128, 192): Partículas de polvo dispersadas
  ctx.fillStyle = PAL.dust;
  ctx.fillRect(128 + 52, 192 + 52, 4, 2);
  ctx.fillRect(128 + 48, 192 + 50, 4, 2);
  ctx.fillRect(128 + 52, 192 + 48, 2, 2);

  // fx_sign_alert (192, 192): Signo de alerta (!) flotante con resplandor
  px(192, 192, 15, 2, 2, 5, PAL.red);
  px(192, 192, 15, 8, 2, 2, PAL.red);
  px(192, 192, 14, 1, 4, 1, PAL.yellow);
  px(192, 192, 14, 11, 4, 1, PAL.yellow);

  // fx_sign_question (256, 192): Signo de interrogación (?) flotante
  px(256, 192, 13, 2, 5, 2, PAL.yellow);
  px(256, 192, 17, 3, 2, 3, PAL.yellow);
  px(256, 192, 15, 6, 2, 2, PAL.yellow);
  px(256, 192, 15, 9, 2, 2, PAL.yellow);

  // fx_sparkles (320, 192): Destellos y estrellas de celebración
  px(320, 192, 6, 8, 3, 3, PAL.yellow);
  px(320, 192, 24, 6, 3, 3, PAL.yellow);
  px(320, 192, 8, 18, 2, 2, PAL.white);
  px(320, 192, 22, 20, 2, 2, PAL.white);

  return offCanvas;
}

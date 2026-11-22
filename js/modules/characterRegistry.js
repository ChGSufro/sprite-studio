/**
 * ============================================================================
 * REGISTRO CENTRAL DE PERSONAJES (CHARACTER REGISTRY)
 * Manifiestos de personajes, plantillas built-in (Cuboide, Minibot),
 * creación, importación/exportación y persistencia en localStorage.
 * ============================================================================
 */

import { DEFAULT_ATLAS_JSON } from './constants.js';
import { generarSpriteSheetProcedural } from './procedural.js';
import { DEFAULT_MINIBOT_ATLAS_JSON, generarSpriteSheetMinibot } from './proceduralMinibot.js';

const STORAGE_KEY = 'sprite_studio_characters';

export const BUILTIN_CUBOIDE = {
  schemaVersion: '1.0',
  id: 'cuboide',
  name: 'Cuboide Voxel',
  author: 'Christian Gajardo',
  builtin: true,
  meta: {
    dimensions: { width: 64, height: 64 },
    pivot: { x: 32, y: 60 },
    headAnchor: { x: 32, y: 20 }
  },
  sources: {
    type: 'procedural',
    generatorId: 'cuboide',
    baseTexture: null
  },
  atlas: DEFAULT_ATLAS_JSON,
  poses: {
    idle_0: { x: 0, y: 0, w: 64, h: 64, headOffset: { x: 0, y: 0 } },
    idle_1: { x: 320, y: 64, w: 64, h: 64, headOffset: { x: 0, y: -1 } },
    walk_0: { x: 448, y: 0, w: 64, h: 64, headOffset: { x: 0, y: 0 } },
    walk_1: { x: 512, y: 0, w: 64, h: 64, headOffset: { x: 0, y: -1 } }
  },
  expressions: {
    neutral: { x: 0, y: 128, w: 64, h: 64 },
    happy: { x: 64, y: 128, w: 64, h: 64 },
    sad: { x: 128, y: 128, w: 64, h: 64 },
    angry: { x: 192, y: 128, w: 64, h: 64 }
  },
  skins: {
    default: { name: 'Cian Voxel' },
    sunset: { name: 'Naranja Ocaso' },
    amethyst: { name: 'Púrpura Amatista' },
    emerald: { name: 'Verde Esmeralda' }
  },
  animations: {
    idle: { fps: 6, loop: true, frames: ['base_front.png', 'base_idle_breath.png'] },
    walk: { fps: 6, loop: true, frames: ['walk_1.png', 'walk_2.png', 'walk_3.png', 'walk_4.png'] }
  }
};

export const BUILTIN_MINIBOT = {
  schemaVersion: '1.0',
  id: 'minibot',
  name: 'Minibot Compact',
  author: 'Sprite Studio',
  builtin: true,
  meta: {
    dimensions: { width: 32, height: 32 },
    pivot: { x: 16, y: 30 },
    headAnchor: { x: 16, y: 12 }
  },
  sources: {
    type: 'procedural',
    generatorId: 'minibot',
    baseTexture: null
  },
  atlas: DEFAULT_MINIBOT_ATLAS_JSON,
  poses: {
    idle_0: { x: 0, y: 0, w: 32, h: 32, headOffset: { x: 0, y: 0 } },
    idle_1: { x: 160, y: 32, w: 32, h: 32, headOffset: { x: 0, y: -1 } },
    walk_0: { x: 224, y: 0, w: 32, h: 32, headOffset: { x: 0, y: 0 } },
    walk_1: { x: 256, y: 0, w: 32, h: 32, headOffset: { x: 0, y: -1 } }
  },
  expressions: {
    neutral: { x: 0, y: 64, w: 32, h: 32 },
    happy: { x: 32, y: 64, w: 32, h: 32 },
    sad: { x: 64, y: 64, w: 32, h: 32 },
    angry: { x: 96, y: 64, w: 32, h: 32 }
  },
  skins: {
    default: { name: 'Azul Acero' }
  },
  animations: {
    idle: { fps: 6, loop: true, frames: ['base_front.png', 'base_idle_breath.png'] },
    walk: { fps: 6, loop: true, frames: ['walk_1.png', 'walk_2.png', 'walk_3.png', 'walk_4.png'] }
  }
};

const charactersMap = new Map();

function persistCharacters() {
  const customs = [];
  for (const char of charactersMap.values()) {
    if (!char.builtin) {
      customs.push(char);
    }
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customs));
  } catch (err) {
    console.warn('No se pudo guardar en localStorage:', err);
  }
}

export function loadCharactersFromStorage() {
  charactersMap.clear();
  charactersMap.set(BUILTIN_CUBOIDE.id, JSON.parse(JSON.stringify(BUILTIN_CUBOIDE)));
  charactersMap.set(BUILTIN_MINIBOT.id, JSON.parse(JSON.stringify(BUILTIN_MINIBOT)));

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        parsed.forEach(c => {
          if (c && c.id && !charactersMap.has(c.id)) {
            charactersMap.set(c.id, c);
          }
        });
      }
    }
  } catch (err) {
    console.warn('Error leyendo personajes de localStorage:', err);
  }
}

export function registerCharacter(charDef, persist = true) {
  if (!charDef || !charDef.id) {
    throw new Error('El personaje debe tener una propiedad "id" válida.');
  }
  charactersMap.set(charDef.id, charDef);
  if (persist && !charDef.builtin) {
    persistCharacters();
  }
  return charDef;
}

export function getCharacter(id) {
  if (!charactersMap.has(id)) {
    return charactersMap.get('cuboide') || BUILTIN_CUBOIDE;
  }
  return charactersMap.get(id);
}

export function listCharacters() {
  return Array.from(charactersMap.values());
}

export function createCustomCharacter({
  id,
  name,
  width = 64,
  height = 64,
  headAnchorX = null,
  headAnchorY = null,
  sourceType = 'procedural',
  baseTexture = null
}) {
  const cleanId = String(id || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '_');
  if (!cleanId) throw new Error('Identificador de personaje inválido.');
  if (charactersMap.has(cleanId)) throw new Error(`El personaje "${cleanId}" ya existe.`);

  const w = parseInt(width, 10) || 64;
  const h = parseInt(height, 10) || 64;
  const hx = headAnchorX !== null ? parseInt(headAnchorX, 10) : Math.round(w / 2);
  const hy = headAnchorY !== null ? parseInt(headAnchorY, 10) : Math.round(h * 0.35);

  const baseAtlas = buildDefaultGridAtlas(cleanId, w, h);
  const newChar = {
    schemaVersion: '1.0',
    id: cleanId,
    name: name || cleanId,
    builtin: false,
    meta: {
      dimensions: { width: w, height: h },
      pivot: { x: Math.round(w / 2), y: Math.round(h * 0.95) },
      headAnchor: { x: hx, y: hy }
    },
    sources: {
      type: sourceType,
      generatorId: sourceType === 'procedural' ? 'cuboide' : null,
      baseTexture
    },
    atlas: baseAtlas,
    poses: {
      idle_0: { x: 0, y: 0, w, h, headOffset: { x: 0, y: 0 } }
    },
    expressions: {
      neutral: { x: 0, y: 0, w, h }
    },
    skins: {
      default: { name: 'Predeterminado' }
    },
    animations: {
      idle: { fps: 6, loop: true, frames: Object.keys(baseAtlas.frames).slice(0, 2) }
    }
  };

  registerCharacter(newChar, true);
  return newChar;
}

function buildDefaultGridAtlas(id, w, h) {
  const frames = {};
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 6; col++) {
      const idx = row * 6 + col;
      const key = idx === 0 ? 'base_front.png' : `frame_${row}_${col}.png`;
      frames[key] = {
        frame: { x: col * w, y: row * h, w, h },
        category: row === 0 ? 'bases' : (row === 1 ? 'faces' : 'fx')
      };
    }
  }
  return {
    frames,
    meta: {
      app: `${id} Atlas`,
      size: { w: w * 6, h: h * 4 },
      cell_size: { w, h }
    }
  };
}

export function exportCharacterJson(id) {
  const char = getCharacter(id);
  const exported = { ...char };
  delete exported.builtin;
  return JSON.stringify(exported, null, 2);
}

export function importCharacterJson(jsonSource) {
  const parsed = typeof jsonSource === 'string' ? JSON.parse(jsonSource) : jsonSource;
  if (!parsed || !parsed.id || !parsed.meta?.dimensions) {
    throw new Error('El JSON no cumple con el esquema de Manifiesto de Personaje.');
  }
  parsed.builtin = false;
  registerCharacter(parsed, true);
  return parsed;
}

export function generateCharacterSpriteSheet(char) {
  if (char.sources?.type === 'procedural') {
    if (char.sources.generatorId === 'minibot' || char.id === 'minibot') {
      return generarSpriteSheetMinibot();
    }
    return generarSpriteSheetProcedural();
  }

  if (char.sources?.baseTexture) {
    const img = new Image();
    img.src = char.sources.baseTexture;
    return img;
  }

  // Fallback si no tiene generador
  return generarSpriteSheetProcedural();
}

// Inicializar en memoria
loadCharactersFromStorage();

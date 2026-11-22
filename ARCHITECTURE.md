---
title: Arquitectura del Sistema y Metodologia de Sprites Modulares
owner: "@christian-gajardo"
status: active
last_reviewed: 2026-11-21
---

# Arquitectura del Sistema y Metodologia de Sprites Modulares

## 1. Fundamentos Metodologicos

El enfoque tradicional de spritesheets fija todas las variantes en una cuadricula preimpresa (matriz rigida de $N \times M$). Esta estructura genera limitaciones criticas para la creacion de personajes:

* **Multiplicacion exponencial de dibujos:** Generar cada combinacion de pose, rostro y efecto en celdas unicas satura el espacio y eleva el costo de diseno.
* **Rigidez dimensional:** Obliga a que cuadros con siluetas dispares compartan forzadamente el mismo tamano de celda.
* **Baja reusabilidad:** Impide reutilizar ciclos anatomicos de movimiento entre diferentes personajes.

La **Metodologia Modular por Capas (Modular Sprite Stacking)** desacopla la figura en capas anatomicas, gestuales y de efectos, ensamblandolas de forma dinamica en tiempo de ejecucion.

---

## 2. Modelo de Capas (Layer Stacking)

El renderizado de cada cuadro se realiza superponiendo capas independientes ordenadas por profundidad y alineadas a un pivote comun:

```text
[ Capa 3: Efectos y Particulas (FX) ]  -> Brillos, polvo, estelas, auras
                   |
[ Capa 2: Variacion / Atuendo (Skin) ] -> Ropa, accesorios o cabello
                   |
[ Capa 1: Rostro y Expresiones ]       -> Ojos, boca y gestos emocionales
                   |
[ Capa 0: Base / Anatomia (Maniqui) ]  -> Esqueleto, torso y extremidades
                   |
          ===================
          Lienzo de Composicion (Canvas 2D Buffer)
          ===================
```

### Especificacion de Capas

| Capa | Identificador | Responsabilidad Tecnica | Dependencia de Anclaje |
| :--- | :--- | :--- | :--- |
| **0** | `base` | Define la cinematica corporal en cada ciclo (`idle`, `walk`, `run`) y direccion (`down`, `side`, `up`). | Punto de anclaje base $(X_{\text{base}}, Y_{\text{base}})$ en los pies. |
| **1** | `face` | Define rasgos faciales segun la emocion (`neutral`, `happy`, `sad`, `angry`, `confused`, `sleepy`, `wink`, `alert`, `off`). | Anclaje relativo a la cabeza $(X_{\text{head}}, Y_{\text{head}})$. |
| **2** | `skin` | Variaciones esteticas o atuendos adaptados a la base anatomica. | Coordenadas exactas de la capa `base`. |
| **3** | `fx` | Efectos visuales generados en fotogramas especificos del ciclo. | Coordenadas del frame o anclaje relativo a la accion. |

---

## 3. Taxonomia de Estados y Direcciones

Las secuencias de animacion se definen mediante descriptores semanticos:

### 3.1. Orientaciones Cardinales
* `down`: Vista frontal.
* `side`: Vista lateral (con soporte de transformacion horizontal `flipX` para evitar duplicar fotogramas simetricos).
* `up`: Vista posterior.

### 3.2. Ciclos Estandar
* `idle`: Reposo continuo de baja cadencia (2 a 4 cuadros, 4–6 FPS).
* `walk`: Locomocion bipedal ciclica (4 a 8 cuadros, 8–12 FPS).
* `action`: Maniobra o ataque de disparo unico (`loop: false`, 3 a 6 cuadros, 12–16 FPS).
* `reaction`: Reaccion o impacto transitorio (1 a 3 cuadros).

---

## 4. Esquema de Plantilla de Personaje

Contrato de configuracion JSON para la definicion modular:

```json
{
  "characterId": "cuboide",
  "name": "Cuboide Voxel",
  "version": "1.0",
  "defaultDimensions": { "width": 64, "height": 64 },
  "pivot": { "x": 32, "y": 60 },
  "layers": {
    "base": { "type": "procedural" },
    "face": {
      "anchorOffset": { "x": 0, "y": -20 },
      "expressions": ["neutral", "happy", "angry", "surprised"]
    },
    "fx": { "available": ["dust", "shadow"] }
  },
  "animations": {
    "idle": {
      "fps": 6,
      "loop": true,
      "direction": "down",
      "frames": [
        { "baseFrameIndex": 0, "face": "neutral", "fx": "shadow" },
        { "baseFrameIndex": 1, "face": "neutral", "fx": "shadow" }
      ]
    },
    "walk": {
      "fps": 10,
      "loop": true,
      "direction": "down",
      "frames": [
        { "baseFrameIndex": 2, "face": "neutral", "fx": "dust" },
        { "baseFrameIndex": 3, "face": "neutral", "fx": "shadow" },
        { "baseFrameIndex": 4, "face": "neutral", "fx": "dust" },
        { "baseFrameIndex": 5, "face": "neutral", "fx": "shadow" }
      ]
    }
  }
}
```

---

## 5. Pipeline de Composicion en el Runtime

```text
+-------------------------------------------------------------+
| 1. Selector de Estado (UI / State)                          |
|    - Personaje: "cuboide"                                   |
|    - Ciclo: "walk" | Cuadro Activo: 0 | Expresion: "happy"  |
+-------------------------------------------------------------+
                               |
                               v
+-------------------------------------------------------------+
| 2. Motor de Composicion (compositor.js)                     |
|    - Extrae subregion base del atlas                        |
|    - Extrae expresion facial activa                         |
|    - Aplica offset relativo de cabeza                       |
|    - Integra capa de efectos asignada                       |
+-------------------------------------------------------------+
                               |
                               v
+-------------------------------------------------------------+
| 3. Buffer Fuera de Pantalla (OffscreenCanvas)               |
|    - Ensambla capas por orden numerico (0 -> 1 -> 2 -> 3)   |
+-------------------------------------------------------------+
                               |
                               v
+-------------------------------------------------------------+
| 4. Lienzo Principal (renderer.js)                           |
|    - Renderizado con algoritmo Nearest-Neighbor             |
|    - Despliegue en factor de escala sobre fondo en damero   |
+-------------------------------------------------------------+
```

---

## 6. Modulos del Sistema y Capacidades Operativas

| Modulo | Responsabilidad | Capacidades Operativas |
| :--- | :--- | :--- |
| `characterRegistry.js` | Registro y manifiestos de personajes | Registro dinamico de modelos, serializacion `.character.json` y persistencia. |
| `procedural.js` | Generador procedural base ("Cuboide") | Plantilla builtin de 64x64 px con poses limpias, caras y efectos. |
| `proceduralMinibot.js` | Generador procedural ("Minibot") | Plantilla builtin de 32x32 px con chasis compacto, visor y orugas. |
| `compositor.js` | Motor de composicion por capas | Superposicion en memoria de base, rostro, skin cromatica y efectos FX. |
| `slicer.js` | Calibrador geometrico de atlas | Particion $N \times M$ con offsets, espaciados y proyeccion de guias en minimapa. |
| `chroma.js` | Supresion de fondos solidos | Algoritmo euclidiano 3D sobre `ImageData` con tolerancia regulable. |
| `animator.js` | Motor de bucles y secuencias | Bucles predefinidos y personalizados con modos `loop`, `pingpong` y `oneshot`. |
| `exporter.js` | Generacion de entregables | Descarga de spritesheets PNG transparentes y atlas JSON estandar. |
| `renderer.js` | Dibujo en Canvas 2D | Visualizacion nearest-neighbor 1x a 6x con grilla y minimapa. |
| `catalog.js` | Explorador interactivo de componentes | Seleccion reactiva de poses base, caras, efectos y secuencias. |

---

## 7. Registro de Decisiones de Arquitectura (ADR)

### ADR-0001: Adopcion de Modular Sprite Stacking y Runtime Vanilla ES6

* **Estado:** Aceptado
* **Fecha:** 2026-11-21
* **Decisores:** @christian-gajardo

#### Contexto
El prototipo inicial utilizaba una matriz fija de 10x4 y un dibujo integrado monolitico. Esto generaba rigidez para experimentar con nuevas posturas, gestos y efectos sin redibujar todas las combinaciones posibles.

#### Opciones Evaluadas
1. Mantener matriz estandar TexturePacker con un solo canvas por frame completo.
2. Migrar a un framework pesado (Phaser/Pixi) con arboles de nodos complejos.
3. Implementar un motor ligero de composicion por capas en Canvas 2D nativo con ES6 Modules.

#### Decision
Implementar la opcion 3: arquitectura de composicion por capas en memoria manteniendo ejecucion directa en el navegador sin dependencias de transpilacion.

#### Consecuencias
* **Positivas:** Reutilizacion de animaciones base, combinatoria dinamica de expresiones, bucles personalizados y arranque veloz sin tooling pesado.
* **Trade-offs:** Requiere calculo de offsets relativos de anclaje y gestion de buffers intermedios en memoria.

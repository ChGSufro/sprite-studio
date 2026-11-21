# Sprite Studio 2D

![CI](https://img.shields.io/badge/CI-passing-brightgreen)
![Versión](https://img.shields.io/badge/versión-0.2.0-blue)
![Licencia](https://img.shields.io/badge/licencia-MIT-lightgrey)

Entorno web interactivo, ligero y determinista para diseñar, componer, inspeccionar y animar sprites 2D mediante un sistema modular por capas (anatomía, expresiones faciales y efectos) y plantillas semánticas dinámicas.

---

## Tabla de contenidos

- [Características principales](#características-principales)
- [Arquitectura y stack tecnológico](#arquitectura-y-stack-tecnológico)
- [Requisitos previos](#requisitos-previos)
- [Inicio rápido (Quick Start)](#inicio-rápido-quick-start)
- [Configuración y variables de entorno](#configuración-y-variables-de-entorno)
- [Uso](#uso)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Pruebas y calidad de código](#pruebas-y-calidad-de-código)
- [Documentación](#documentación)
- [Contribución y soporte](#contribución-y-soporte)
- [Licencia](#licencia)

---

## Características principales

- **Composición Modular por Capas (Layer Stacking):** Desacopla la anatomía del personaje, gestos faciales y efectos visuales para eliminar la explosión combinatoria de dibujos.
- **Plantillas Dinámicas y Taxonomía Semántica:** Control de secuencias por ciclos y orientaciones (`idle`, `walk`, `down`, `side`, `up`) sin estar atado a cuadrículas fijas de 10×4.
- **Renderizado Pixel-Art Determinista:** Desactivación estricta de suavizado bilineal (`imageSmoothingEnabled = false`) con factores de escala 1x, 2x, 3x y 4x sobre fondo en damero.
- **Inspección Microscópica y Minimapa:** Rastreo en tiempo real de fotogramas con coordenadas UV y visor de caja delimitadora dentro de la textura.
- **Arquitectura Zero-Build:** Ejecución directa en navegador con Vanilla ES6 y Canvas 2D sin empaquetadores ni dependencias pesadas de Node.js.

## Arquitectura y stack tecnológico

- **Runtime & Lenguaje:** ECMAScript 2022+ (módulos ES6 nativos).
- **Motor Gráfico:** HTML5 Canvas 2D API (`CanvasRenderingContext2D`) con buffers fuera de pantalla para composición.
- **Capa de Estilos:** Tailwind CSS v3.4.1 (vía CDN) con paleta Catppuccin Macchiato.
- **Tipografía:** Inter (interfaz) y JetBrains Mono (coordenadas e inspección técnica).
- **Formatos de Activos:** PNG (texturas rasterizadas) y JSON (atlas de metadatos estandarizados).

## Requisitos previos

- Navegador web moderno compatible con ES6 Modules y Canvas 2D (Chrome >= 90, Firefox >= 90, Safari >= 15, Edge >= 90).
- Python 3.8+ o Node.js 18+ (para servir la aplicación vía HTTP y solventar la política CORS de módulos ES6 bajo `file://`).

## Inicio rápido (Quick Start)

Pasos mínimos para levantar la herramienta en local en menos de 1 minuto:

```bash
# 1. Clonar el repositorio
git clone <URL_DEL_REPOSITORIO>
cd sprite-studio

# 2. Servir la aplicación con el servidor HTTP nativo de Python 3
python3 -m http.server 8080 --directory .
```

Abrir en el navegador:
```
http://localhost:8080
```

## Configuración y variables de entorno

Al operar 100% en el cliente (*0 KB egress*), la aplicación no requiere variables de entorno en tiempo de ejecución.

| Variable | Requerida | Valor por defecto | Descripción |
| :--- | :---: | :--- | :--- |
| `PORT` | No | `8080` | Puerto HTTP de escucha para el servidor estático local. |

## Uso

1. **Exploración de la Plantilla Base:** Al iniciar, se carga de forma procedural el personaje de prueba "Cuboide" con sus ciclos predeterminados (`turnaround`, `idle`, `walking`, `emociones`).
2. **Control de Reproducción:** Utilizar los controles inferiores para Play, Pausa, avance cuadro a cuadro y regulación de FPS (1 a 60 FPS).
3. **Carga de Archivos Propios:** Arrastrar simultáneamente una imagen PNG y su respectivo atlas JSON sobre la zona de carga para inspeccionar activos externos.
4. **Inspección y Copia de Snippets:** Seleccionar fotogramas individuales en el catálogo para inspeccionar dimensiones exactas y generar código Canvas 2D nativo.

## Estructura del proyecto

```text
.
├── index.html              # Interfaz de usuario y lienzos de renderizado
├── css/
│   └── style.css           # Estilos de interfaz, lienzo pixel-art y checkerboard
├── js/
│   ├── app.js              # Punto de entrada de inicialización de la aplicación
│   ├── tailwind.config.js  # Configuración visual (paleta Catppuccin Macchiato)
│   └── modules/
│       ├── state.js        # Estado reactivo central en memoria
│       ├── dom.js          # Mapeo y cache de elementos del DOM
│       ├── events.js       # Controladores de interacción y atajos de teclado
│       ├── loader.js       # Lectura asíncrona de archivos locales (PNG/JSON)
│       ├── procedural.js   # Generador algorítmico del personaje base "Cuboide"
│       ├── animator.js     # Bucle de animación determinista con FPS regulables
│       ├── renderer.js     # Rutinas de renderizado Canvas 2D (modo nearest-neighbor)
│       ├── catalog.js      # Explorador microscópico de fotogramas y minimapa
│       └── constants.js    # Constantes, factores de escala y colores
├── demo/
│   ├── Cuboide_SpriteSheet_64x64.png   # Textura de referencia procedural
│   └── Cuboide_SpriteSheet_64x64.json  # Atlas de coordenadas de referencia
├── .env.example            # Variables de entorno de referencia para servidor local
├── ARCHITECTURE.md         # Especificación técnica, capas y contrato de plantillas
├── LICENSE                 # Términos de licencia MIT
└── README.md               # Este archivo
```

## Pruebas y calidad de código

```bash
# Validar sintaxis JavaScript de todos los módulos ES6
node --check js/app.js
for file in js/modules/*.js; do node --check "$file"; done

# Verificar disponibilidad del servidor local
curl -sI http://localhost:8080/ | grep "HTTP"
```

## Documentación

- **Arquitectura del Sistema:** [ARCHITECTURE.md](ARCHITECTURE.md)
- **Plan Operativo y Metodología:** [.agents/plans/metodologia_modular_sprites.md](.agents/plans/metodologia_modular_sprites.md)

## Contribución y soporte

- Desarrollo guiado por especificaciones y aserciones deterministas.
- Registro de decisiones estructurales mediante ADRs inmutables documentados en [ARCHITECTURE.md](ARCHITECTURE.md).

## Licencia

Distribuido bajo la licencia [MIT](LICENSE).

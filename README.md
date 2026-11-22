# Sprite Studio 2D

![CI](https://img.shields.io/badge/CI-passing-brightgreen)
![Versión](https://img.shields.io/badge/versión-1.0.0-blue)
![Licencia](https://img.shields.io/badge/licencia-MIT-lightgrey)

Entorno web interactivo, ligero y determinista para diseñar, componer, inspeccionar, calibrar y animar sprites 2D mediante un sistema modular por capas (anatomía, expresiones faciales y efectos), calibrador visual de grillas arbitrarias y plantillas semánticas dinámicas.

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
- **Calibrador Visual (Slicer Tool):** Partición paramétrica arbitraria en $N \times M$ columnas y filas, con anchos, altos, sangrados y espaciados configurables, proyectando guías de corte sobre el minimapa en tiempo real.
- **Supresión Cromática (Chroma Key):** Algoritmo euclidiano de distancia de color 3D sobre `ImageData` con tolerancia regulable y autodetección en $(0,0)$ para eliminar fondos sólidos de imágenes externas.
- **Constructor de Animaciones Personalizadas (Custom Loop Builder):** Creación interactiva de secuencias personalizadas seleccionando fotogramas del catálogo, con soporte para modos continuo (`loop`), vaivén (`pingpong`) y disparo único (`oneshot`).
- **Exportación Flexible de Recursos:** Descarga directa de spritesheets en formato PNG con transparencia alfa y atlas JSON estandarizado compatible con TexturePacker, Godot y Phaser.
- **Renderizado Pixel-Art Determinista:** Desactivación estricta de suavizado bilineal (`imageSmoothingEnabled = false`) con zoom de 2x a 6x sobre fondo en damero.
- **Arquitectura Zero-Build:** Ejecución directa en navegador con Vanilla ES6 y Canvas 2D sin empaquetadores ni dependencias pesadas de Node.js.

## Arquitectura y stack tecnológico

- **Runtime & Lenguaje:** ECMAScript 2022+ (módulos ES6 nativos).
- **Motor Gráfico:** HTML5 Canvas 2D API (`CanvasRenderingContext2D`) con buffers fuera de pantalla para composición y filtrado.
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
2. **Composición por Capas:** Activar el panel "Composición por Capas" para alternar dinámicamente expresiones faciales, variantes de color y efectos de suelo sobre la base.
3. **Calibración y Slicer:** Ingresar dimensiones de columnas y filas para segmentar cualquier imagen externa y visualizar las guías de corte sobre el minimapa.
4. **Supresión Cromática:** Seleccionar el color de fondo o autodetectarlo en $(0,0)$ y aplicar transparencia instantánea.
5. **Constructor de Animaciones:** Añadir fotogramas del catálogo a la cola personalizada, seleccionar modo (`loop`, `pingpong` o `oneshot`) y reproducir.
6. **Exportación:** Descargar el spritesheet PNG resultante o el archivo de atlas JSON con un solo clic.

## Estructura del proyecto

```text
.
├── index.html              # Interfaz de usuario con paneles modulares
├── css/
│   └── style.css           # Estilos de interfaz, lienzo pixel-art y checkerboard
├── js/
│   ├── app.js              # Punto de entrada de inicialización de la aplicación
│   ├── tailwind.config.js  # Configuración visual (paleta Catppuccin Macchiato)
│   └── modules/
│       ├── state.js            # Estado reactivo central en memoria
│       ├── dom.js              # Mapeo y cache de elementos del DOM
│       ├── events.js           # Orquestación de eventos y atajos de teclado
│       ├── loader.js           # Lectura asíncrona de archivos locales (PNG/JSON)
│       ├── characterRegistry.js # Registro central de personajes y manifiestos
│       ├── procedural.js       # Generador procedural de "Cuboide" (64x64)
│       ├── proceduralMinibot.js # Generador procedural de "Minibot" (32x32)
│       ├── compositor.js       # Motor de composición por capas en Canvas 2D
│       ├── slicer.js           # Partición geométrica y guías de corte en minimapa
│       ├── chroma.js           # Supresión cromática por distancia euclidiana RGB
│       ├── animator.js         # Bucle de animación, bucles personalizados y modos
│       ├── exporter.js         # Empaquetador y descargador de PNG y JSON
│       ├── renderer.js         # Renderizado Canvas 2D (modo nearest-neighbor)
│       ├── catalog.js          # Explorador microscópico de componentes
│       └── constants.js        # Constantes, factores de escala y colores
├── .env.example            # Variables de entorno de referencia para servidor local
├── ARCHITECTURE.md         # Especificación técnica, capas, módulos y ADR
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

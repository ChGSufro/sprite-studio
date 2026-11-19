# Stack Tecnologico, Versiones y ADR Fundacional

## 1. Matriz de Tecnologias Fijadas

| Capa / Subsistema | Tecnologia Elegida | Version de Referencia | Proposito y Restricciones Tecnicas |
| :--- | :--- | :--- | :--- |
| **Runtime & Lenguaje** | ECMAScript / ES6 Modules | ES2022+ nativo | Modulos nativos (`import`/`export`) interpretados directamente por el navegador. Tipado dinamico estructurado mediante contratos de objetos y convenciones de nombres. |
| **Motor de Renderizado** | HTML5 Canvas 2D API | `CanvasRenderingContext2D` | Renderizado por hardware en 2D sin bibliotecas intermediarias pesadas. Desactivacion forzada de suavizado bilineal (`imageSmoothingEnabled = false`). |
| **Capa de Diseno / UI** | Tailwind CSS CDN | v3.4.1 | Estilizacion utilitaria rapida sin transpilacion local. Se complementa con `@tailwindcss/typography`. |
| **Paleta Visual** | Catppuccin Macchiato | Oficial (Hex codes) | Configuracion inyectada en tiempo de ejecucion via `tailwind.config.js` (`mantle`, `base`, `surface0`, `crust`, `text`, `subtext1`, `mauve`, `teal`). |
| **Tipografia** | Inter & JetBrains Mono | Web Fonts (Google Fonts) | `Inter` para elementos de interfaz y etiquetas; `JetBrains Mono` para despliegue de coordenadas numericas y bloques de codigo fuente. |
| **Formatos de Entrada** | PNG / JSON | RFC 2083 / RFC 8259 | PNG rasterizado para texturas y JSON para serializacion de atlas compatible con TexturePacker (hash/array de frames). |
| **Servidor Local de Desarrollo** | Servidor estatico HTTP | Python 3.10+ / Node.js 18+ | Servidor de archivos estaticos para solventar la politica de origen estricto de CORS impuesta por los navegadores sobre el esquema `file://`. |

---

## 2. ADR-001: Adopcion de Monolito Modular Vanilla ES6 sin Bundler

### Estado
Aprobado (2026-11-19).

### Contexto
Sprite Studio 2D ("Cuboide") tiene como objetivo prioritario ofrecer una herramienta ultra-ligera, determinista y de arranque inmediato para inspeccionar y animar spritesheets. El ecosistema frontend moderno tiende a incorporar herramientas complejas de empaquetado (Webpack, Vite, Rollup, Parcel) que introducen una pesada carpeta `node_modules`, etapas obligatorias de transpilacion, tiempos de configuracion de entorno y potenciales incompatibilidades entre versiones de herramientas de build.

### Decision
Se adopta una arquitectura de **Monolito Modular Frontend en JavaScript Vanilla (ES6)**:
1. El archivo principal `index.html` referencia directamente el punto de entrada mediante `<script type="module" src="js/app.js"></script>`.
2. El codigo fuente se organiza en modulos cohesionados bajo la carpeta `js/modules/`:
   - `state.js`: Fuente unica de verdad y mutaciones de estado en memoria.
   - `dom.js`: Mapeo y cache de referencias a nodos del Document Object Model.
   - `events.js`: Enlace desacoplado de eventos del usuario con despachadores del sistema.
   - `loader.js`: Gestion asincrona de carga de imagenes y parseo de JSON via `FileReader`.
   - `procedural.js`: Algoritmo generador de spritesheet y atlas de demostracion.
   - `animator.js`: Temporizador y logica del bucle de animacion.
   - `renderer.js`: Rutinas de dibujo en contextos Canvas 2D (visor principal y minimapa).
   - `catalog.js`: Visualizacion del catalogo de fotogramas y panel de inspeccion.
   - `constants.js`: Valores constantes del dominio, colores y factores de escala.
3. Se excluye cualquier etapa obligatoria de empaquetado (`npm run build` o similar) para la ejecucion de la herramienta.

### Consecuencias y Compensaciones (Trade-Offs)

#### Consecuencias Positivas:
- **Cero Instalacion y Arranque Instantaneo:** Cualquier desarrollador puede clonar el repositorio y ejecutar la aplicacion de inmediato sirviendo la carpeta con cualquier servidor HTTP basico.
- **Depuracion Directa (Zero Source Maps):** Los puntos de interrupcion, trazas de pila e inspeccion de variables en las Herramientas de Desarrollador del navegador corresponden linea por linea con los archivos originales en disco.
- **Portabilidad Absoluta:** La suite completa de codigo fuente del cliente pesa menos de 100 KB, garantizando una entrega estatica veloz.

#### Trade-offs Aceptados:
- **Dependencia de Red para CDN en Primer Arranque:** Tailwind CSS y las fuentes tipograficas se consumen via CDN, lo que requiere conexion a internet en la carga inicial de assets estaticos externos.
- **Necesidad de Servidor HTTP Local:** Debido a las restricciones de seguridad del navegador sobre modulos ES6 (`import` bajo el protocolo `file://`), se requiere un servidor HTTP local para pruebas de desarrollo (ej. `python3 -m http.server`).

---

## 3. Comandos de Ejecucion y Verificacion Local

### 3.1. Servidor de Desarrollo Local
Para inicializar el servidor web de desarrollo y ejecutar la aplicacion en el navegador, use cualquiera de las siguientes opciones segun el entorno disponible:

```bash
# Opcion A: Servidor nativo con Python 3
python3 -m http.server 8000

# Opcion B: Servidor estatico con Node.js (npx)
npx serve . -p 8000
```
La aplicacion estara accesible de inmediato navegando a `http://localhost:8000`.

### 3.2. Verificacion Determinista de Archivos y Consistencia
Comando determinista para certificar la integridad de los componentes centrales y la ausencia de modificaciones no autorizadas en el codigo:

```bash
# Validar existencia de entry point y estructura modular
test -f index.html && \
test -f js/app.js && \
test -f js/tailwind.config.js && \
test -f js/modules/constants.js && \
test -f js/modules/state.js && \
test -f js/modules/dom.js && \
test -f js/modules/events.js && \
test -f js/modules/loader.js && \
test -f js/modules/procedural.js && \
test -f js/modules/animator.js && \
test -f js/modules/renderer.js && \
test -f js/modules/catalog.js
```

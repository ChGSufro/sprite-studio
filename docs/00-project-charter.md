# Project Charter: Cuboide Sprite Studio 2D

## 1. Mision del Proyecto

Cuboide Sprite Studio 2D es una aplicacion web ligera, interactiva y determinista disenada para la visualizacion, animacion, inspeccion microscopica y depuracion de spritesheets 2D acompanados por atlas de metadatos en formato JSON estandar. Su proposito central es proporcionar a desarrolladores de videojuegos y artistas tecnicos un entorno de trabajo agil en el navegador que elimine la friccion de abrir motores de juegos pesados para auditar la cadencia, empaquetado y fidelidad pixel art de secuencias animadas.

---

## 2. Limites del Sistema (Fronteras In-Scope vs Out-of-Scope)

### 2.1. Alcance Verificado (In-Scope)

El sistema soporta de forma nativa y verificada las siguientes capacidades:
- **Carga de Archivos Locales:** Soporte para carga combinada de imagen PNG (spritesheet) y archivo JSON (atlas de coordenadas) mediante selector de archivos (`<input type="file">`) o mecanismo interactivo de arrastrar y soltar (Drag and Drop).
- **Generacion Procedural Integrada:** Modulo algoritmico en cliente capaz de generar dinamicamente en memoria un spritesheet de referencia ("Cuboide") de 640x256 px con 40 frames y su respectivo atlas estructurado con 4 animaciones preconfiguradas.
- **Motor de Reproduccion de Animaciones:**
  - Selector de animaciones definidas en el atlas (Turnaround, Idle, Walking, Emociones).
  - Controles de reproduccion: Reproducir (Play), Pausar (Pause), Fotograma siguiente (Step Next) y Fotograma anterior (Step Prev).
  - Modulacion dinamica de velocidad de fotogramas (1 a 60 FPS).
- **Visualizacion y Fidelidad Pixel Art:**
  - Desactivacion estricta de suavizado bilineal (`imageSmoothingEnabled = false`) para garantizar renderizado nearest-neighbor nitido.
  - Factores de zoom y escala configurables (1x, 2x, 3x, 4x).
  - Fondo de lienzo con patron de tablero de ajedrez (checkerboard) para facilitar la visualizacion de regiones transparentes.
- **Explorador Microscopico y Minimapa:**
  - Catalogo visual de fotogramas individuales con lectura de identificador y dimensiones UV (`x`, `y`, `w`, `h`).
  - Minimapa interactivo con caja delimitadora (bounding box) que resalta en tiempo real la posicion del frame activo dentro del atlas completo.
- **Generacion de Snippets Ejecutables:**
  - Generador de codigo HTML5 Canvas 2D en JavaScript puro, listo para ser copiado al portapapeles y reutilizado en proyectos externos sin dependencias adicionales.

### 2.2. Alcance Excluido (Out-of-Scope / Anti-Scope)

Quedan formalmente excluidas de la implementacion actual las siguientes funcionalidades, rotuladas como proyecciones futuras:
- **Exportacion de Video o Animaciones en Archivo [PROYECTADO]:** Generacion y descarga de archivos en formato GIF animado, APNG o secuencias WebM.
- **Persistencia en Servidor o Base de Datos Remota [PROYECTADO]:** Guardado de proyectos, cuentas de usuario o sincronizacion en la nube.
- **Edicion Rasterizada / Dibujo de Pixeles [PROYECTADO]:** Herramientas de pintura, lapiz, borrador o manipulacion directa de pixeles (la herramienta opera exclusivamente como visor e inspector, no como software de dibujo).
- **Soporte de Formatos Binarios Propietarios [PROYECTADO]:** Lectura directa de archivos `.aseprite`, `.psd` o archivos de esqueleto `.spine` (requiere exportacion previa a PNG + JSON).
- **Multi-atlas y Texturas Rotadas Complejas [PROYECTADO]:** Soporte para atlas con empaquetado comprimido que incluyan rotacion de 90 grados de sprites individuales.

---

## 3. Actores del Sistema

| Actor | Perfil Tecnico | Caso de Uso Principal en el Sistema |
| :--- | :--- | :--- |
| **Desarrollador de Videojuegos 2D** | Ingeniero de software o programador de videojuegos web/indie. | Valida la coherencia de indices de animacion, verifica el atlas JSON y obtiene snippets de inicializacion Canvas 2D listos para integrar en su motor. |
| **Artista Tecnico / Pixel Artist** | Creador visual de sprites y animaciones 2D. | Audita el centrado de pivotes, la alineacion de siluetas entre cuadros y la nitidez de escala nearest-neighbor sin recurrir a herramientas complejas. |

---

## 4. Lenguaje Ubicuo (Ubiquitous Language)

Para mantener coherencia estricta en el codigo, los comentarios y la documentacion, se establece el siguiente glosario terminologico:

- **Spritesheet (Hoja de Sprites):** Imagen compuesta (formato PNG) que contiene multiples fotogramas graficos agrupados en una grilla o distribucion espacial optimizada.
- **Atlas JSON:** Archivo de datos estructurado que mapea los nombres o indices de cada fotograma con sus coordenadas espaciales rectangulares (`x`, `y`, `w`, `h`) dentro del spritesheet.
- **Frame (Fotograma):** Sub-region rectangular indivisible dentro del spritesheet que representa una pose o instante especifico de un ciclo visual.
- **Bounding Box (Caja Delimitadora):** Rectangulo vectorial proyectado sobre el atlas o minimapa para indicar visualmente los limites perimetrales del fotograma activo.
- **Nearest Neighbor (Vecino mas Cercano):** Metodo de remuestreo de imagen que preserva los bordes rectos y el tamano natural de los pixeles individuales al escalar la imagen, evitando cualquier degradado o difuminado.
- **Animation Loop (Ciclo de Animacion):** Secuencia temporalmente ordenada de fotogramas reproducida de forma periodica a una cadencia determinada por la tasa de refresco (FPS).
- **Turnaround (Giro 360):** Ciclo de animacion que representa a un personaje o entidad rotando secuencialmente sobre su eje vertical para exhibir sus perspectivas frontal, lateral y trasera.
- **Minimap (Mapa de Atlas):** Vista miniaturizada de la totalidad del spritesheet utilizada para proporcionar orientacion espacial del fotograma inspeccionado dentro de la textura global.
- **Canvas Snippet (Fragmento Canvas):** Bloque de codigo fuente JavaScript estandar que implementa la logica minima necesaria para dibujar y animar el sprite utilizando exclusivamente la API Canvas 2D nativa.

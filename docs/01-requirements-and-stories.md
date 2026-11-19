# Requerimientos e Historias de Usuario

## 1. Requerimientos No Funcionales (NFR) y Restricciones Tecnicas

| ID | Categoria | Metrica / Restriccion Cuantificable | Estado de Verificacion |
| :--- | :--- | :--- | :--- |
| `NFR-01` | **Rendimiento de Animacion** | Tasa de refresco constante de 60 FPS (o la tasa seleccionada por el usuario entre 1 y 60 FPS) mediante temporizacion determinista basada en intervalos de milisegundos sin congelamiento de UI. | `VERIFICADO` |
| `NFR-02` | **Fidelidad Visual Pixel Art** | Desactivacion sistematica de suavizado de imagen (`ctx.imageSmoothingEnabled = false`) en todos los lienzos de renderizado, garantizando bordes nitidos en factores de ampliacion 1x, 2x, 3x y 4x. | `VERIFICADO` |
| `NFR-03` | **Aislamiento y Privacidad Local** | Procesamiento de imagenes y metadatos con 0 transmisiones de red hacia servidores externos (`0 KB egress`). Todo el tratamiento opera en memoria mediante `FileReader` nativo. | `VERIFICADO` |
| `NFR-04` | **Compatibilidad de Runtime** | Ejecucion directa en navegadores modernos que soporten modulos ECMAScript 2022+ (Chrome 90+, Firefox 90+, Safari 15+, Edge 90+) sin dependencias de transpilacion o empaquetado. | `VERIFICADO` |
| `NFR-05` | **Huella y Tiempo de Carga** | Peso total de activos locales inferior a 150 KB (excluyendo fuentes de sistema y CDN de estilos), con tiempo de inicializacion del DOM inferior a 250 ms en hardware estandar. | `VERIFICADO` |

---

## 2. Historias de Usuario y Criterios de Aceptacion (Gherkin)

### [US-01] Carga de Spritesheet y Atlas JSON Externos
* **Como:** Artista Tecnico o Desarrollador de Videojuegos.
* **Quiero:** Cargar un archivo de imagen PNG y su archivo de metadatos JSON correspondiente arrastrandolos a la ventana o seleccionandolos desde el explorador de archivos.
* **Para:** Visualizar e inspeccionar mis propios activos graficos dentro del entorno de la aplicacion.
* **Estado de Implementacion:** `VERIFICADO`
* **Criterios de Aceptacion:**
  - **Escenario 1 (Carga exitosa mediante inputs de archivo):**
    - `Dado` que la aplicacion se encuentra cargada en el navegador,
    - `Cuando` el usuario selecciona un archivo PNG valido en el campo de imagen y un JSON con formato TexturePacker en el campo de atlas,
    - `Entonces` el sistema lee ambos archivos mediante `FileReader`, almacena la imagen y metadatos en el estado global, actualiza el minimapa y renderiza el primer fotograma en el lienzo principal.
  - **Escenario 2 (Carga via Drag and Drop combinada):**
    - `Dado` que la interfaz principal esta activa,
    - `Cuando` el usuario arrastra y suelta simultaneamente un archivo PNG y un archivo JSON sobre la zona de carga,
    - `Entonces` el sistema discrimina los archivos por extension, procesa la textura y el atlas, e inicializa el selector de animaciones disponibles.
  - **Escenario 3 (Manejo de error por formato invalido):**
    - `Dado` que el usuario intenta cargar un archivo no compatible (ej. archivo de texto plano o imagen corrupta),
    - `Cuando` se procesa la lectura de datos,
    - `Entonces` el sistema captura la excepcion, registra el error en consola y preserva el estado previo sin quebrar la ejecucion de la aplicacion.

---

### [US-02] Generacion Procedural de Spritesheet de Demostracion ("Cuboide")
* **Como:** Usuario que accede a la herramienta sin archivos propios disponibles.
* **Quiero:** Que la aplicacion genere de manera automatica un spritesheet procedural funcional con su respectivo atlas al presionar el boton de demostracion.
* **Para:** Explorar de inmediato las capacidades de animacion e inspeccion del visor sin requerir insumos externos.
* **Estado de Implementacion:** `VERIFICADO`
* **Criterios de Aceptacion:**
  - **Escenario 1 (Generacion automatica exitosa):**
    - `Dado` que la aplicacion se inicia por primera vez o se presiona el boton "Generar Demo Cuboide",
    - `Cuando` se ejecuta la subrutina algoritmica en `procedural.js`,
    - `Entonces` se dibuja en un canvas temporal una hoja de 640x256 px conteniendo 40 frames ordenados en 4 filas y 10 columnas, y se construye un objeto de atlas JSON con 4 animaciones (Turnaround, Idle, Walking, Emociones).
  - **Escenario 2 (Sincronizacion de estado tras generacion):**
    - `Dado` que la textura procedural se completo en memoria,
    - `Cuando` el estado global se actualiza con la nueva imagen y metadatos,
    - `Entonces` el selector de animaciones expone las secuencias generadas, el minimapa dibuja la textura completa de 640x256 px y comienza la reproduccion automatica de la animacion por defecto.

---

### [US-03] Reproduccion Interactiva y Control de Ciclos de Animacion
* **Como:** Animador 2D o Desarrollador.
* **Quiero:** Reproducir, pausar, avanzar cuadro a cuadro y ajustar la velocidad en FPS de la secuencia seleccionada.
* **Para:** Evaluar la continuidad visual, el ritmo y la transicion de poses de la animacion.
* **Estado de Implementacion:** `VERIFICADO`
* **Criterios de Aceptacion:**
  - **Escenario 1 (Reproduccion continua y pausa):**
    - `Dado` que una animacion esta seleccionada en el visor,
    - `Cuando` el usuario presiona el boton "Play/Pause",
    - `Entonces` el motor de animacion conmuta entre reproduccion periodica a los FPS fijados y estado pausado, manteniendo el frame actual dibujado en el canvas.
  - **Escenario 2 (Avance y retroceso cuadro a cuadro en pausa):**
    - `Dado` que la animacion se encuentra en pausa,
    - `Cuando` el usuario presiona "Step Next" o "Step Prev",
    - `Entonces` el indice de fotograma se incrementa o decrementa exactamente en 1 (con envoltura ciclica al inicio o final de la lista) y se refresca el lienzo con el fotograma correspondiente.
  - **Escenario 3 (Modulacion dinamica de velocidad):**
    - `Dado` que la animacion se encuentra en reproduccion,
    - `Cuando` el usuario altera el control deslizante de velocidad a 12 FPS,
    - `Entonces` el bucle de temporizacion recalcula el intervalo a 83.33 ms por fotograma de forma inmediata sin reiniciar el indice de fotograma actual.

---

### [US-04] Inspeccion Microscopica de Frame y Minimapa Interactivo
* **Como:** Artista Tecnico.
* **Quiero:** Visualizar las coordenadas exactas de recorte del frame seleccionado e interactuar con el minimapa del atlas.
* **Para:** Comprobar el empaquetado espacial y verificar las coordenadas de recorte para la integracion en motores graficos.
* **Estado de Implementacion:** `VERIFICADO`
* **Criterios de Aceptacion:**
  - **Escenario 1 (Visualizacion de coordenadas UV):**
    - `Dado` que un fotograma especifico esta activo en el catalogo o animacion,
    - `Cuando` se renderiza el panel de detalles del fotograma,
    - `Entonces` se exhiben numericamente los valores de `x`, `y`, `width` y `height` correspondientes a la entrada del atlas.
  - **Escenario 2 (Actualizacion de la caja delimitadora en minimapa):**
    - `Dado` que se proyecta el minimapa del spritesheet completo,
    - `Cuando` cambia el fotograma activo,
    - `Entonces` se dibuja un rectangulo resaltado sobre la miniatura exactamente en las coordenadas relativas del fotograma seleccionado.

---

### [US-05] Generacion y Copia al Portapapeles de Snippet Canvas 2D
* **Como:** Programador de Videojuegos Web.
* **Quiero:** Generar un fragmento de codigo en JavaScript estandar para reproducir el sprite y copiarlo con un solo clic.
* **Para:** Pegar e integrar inmediatamente la rutina de dibujo en mi propio juego HTML5 Canvas sin escribir codigo repetitivo.
* **Estado de Implementacion:** `VERIFICADO`
* **Criterios de Aceptacion:**
  - **Escenario 1 (Generacion determinista del codigo fuente):**
    - `Dado` que existe un spritesheet y una animacion cargada con dimensiones definidas,
    - `Cuando` se consulta el panel de exportacion de codigo,
    - `Entonces` el sistema genera un bloque de texto formateado conteniendo la funcion `drawImage` con los 9 parametros nativos de la Canvas 2D API (`sx`, `sy`, `sWidth`, `sHeight`, `dx`, `dy`, `dWidth`, `dHeight`).
  - **Escenario 2 (Copia exitosa al portapapeles):**
    - `Dado` que el bloque de codigo esta visible en el area de texto,
    - `Cuando` el usuario presiona el boton "Copiar Snippet",
    - `Entonces` se invoca la API `navigator.clipboard.writeText` con el contenido del snippet y se muestra una confirmacion visual en la interfaz.

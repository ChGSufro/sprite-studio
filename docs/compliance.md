# Compliance y Definiciones Previas al Desarrollo

**Proyecto:** Cuboide Sprite Studio 2D  
**Responsable / Tech Lead:** Arquitectura de Sistemas  
**Fecha de aprobacion:** 2026-11-19  

---

## 1. Marco Legal y Regulatorio

Define las directivas legales, tratamiento de datos y privacidad bajo las cuales opera el software.

- **Regulaciones aplicables:** Modelo de aplicacion web cliente local ("Local-First / Zero-Cloud"). No recopila, almacena ni transmite datos personales o PII (Personally Identifiable Information). En consecuencia, se ajusta de forma nativa a los principios de minimizacion de datos de normativas internacionales de privacidad (GDPR, CCPA) y a la regulacion local aplicable (Ley 21.719 en Chile).
- **Retencion y eliminacion de datos:** Toda informacion, imagen de spritesheet y definicion de atlas JSON procesada por la herramienta reside exclusivamente en la memoria volatil del navegador (heap de JavaScript y elementos Image en DOM). Al cerrar la pestaña o recargar el navegador, el estado se destruye por completo sin persistencia en disco ni cookies de rastreo.
- **Residencia de datos:** No aplica. No existen servidores de backend, bases de datos remotas ni almacenamiento en nube en la iteracion actual.
- **Auditoria y trazabilidad:** Los registros de operacion y errores se emiten de manera estrictamente local a traves de la consola de depuracion del navegador (`console.log`, `console.warn`, `console.error`), sin telemetria externa ni agentes de rastreo analitico.

---

## 2. Seguridad y Privacidad

Reglas tecnicas obligatorias para la manipulacion segura de archivos y ejecucion en el navegador.

- **Clasificacion de datos:** Los archivos cargados por el usuario (PNG, JSON) son considerados activos locales no sensibles. El procesamiento se ejecuta dentro del sandbox de seguridad del navegador web.
- **Seguridad en la carga de archivos:**
  - El procesamiento de archivos utiliza la API estandar `FileReader` en modo local (`readAsDataURL` y `readAsText`).
  - Validacion de extension y tipo MIME para restringir la entrada a imagenes (`image/png`, `image/jpeg`) y documentos JSON (`application/json`).
  - Prohibicion expresa de evaluacion dinamica de codigo (`eval()` o `new Function()`) durante el parseo de metadatos del atlas JSON (`JSON.parse` estricto dentro de bloques `try/catch`).
- **Autenticacion y Autorizacion:** No aplica. Herramienta abierta de uso cliente sin control de acceso centralizado.
- **Gestion de secretos:** No aplica. El codigo no utiliza credenciales, claves de API ni secretos en variables de entorno o archivos fuente.
- **Exposicion y red:** Operacion 100% desacoplada de la red. Una vez descargada la aplicacion (o servida desde un servidor local de archivos estaticos), no se emite ninguna llamada `fetch` o `XMLHttpRequest` hacia el exterior para el procesamiento de imagenes.

---

## 3. Licenciamiento y Terceros

Politicas de control sobre software de terceros, dependencias de presentacion y fuentes tipograficas.

- **Licencia del software:** Licencia MIT (Open Source).
- **Librerias y dependencias externas aprobadas:**
  - **Tailwind CSS v3:** Version 3.4.1 provista a traves de CDN oficial (`cdn.tailwindcss.com`). Licencia MIT.
  - **Tailwind Typography Plugin:** Script CDN complementario. Licencia MIT.
  - **Fuentes Tipograficas:**
    - `Inter`: Licencia SIL Open Font License 1.1 (Google Fonts).
    - `JetBrains Mono`: Licencia SIL Open Font License 1.1 (Google Fonts / JetBrains).
- **Politica sobre dependencias de desarrollo:** Queda prohibida la incorporacion de dependencias con licenciamiento restrictivo (GPL v3, AGPL) en el nucleo de la aplicacion.
- **Uso de IA y procesamiento externo:** La aplicacion no integra ni envia datos a APIs externas de modelos de lenguaje o procesamiento visual en tiempo de ejecucion.

---

## 4. Arquitectura y Acuerdos Tecnicos (ADRs)

Directivas estructurales para el mantenimiento y extension del codigo fuente.

- **Stack bloqueado:**
  - Runtime: Navegador Web (ECMAScript 2022 / ES6 Modules nativos).
  - Renderizado: HTML5 Canvas 2D API (`CanvasRenderingContext2D`).
  - Estilizacion: Tailwind CSS v3 con paleta Catppuccin Macchiato.
  - Ausencia de Bundler: Vanilla SPA modular, sin etapas obligatorias de transpilacion (Webpack, Vite o Babel).
- **Convencion de idioma:**
  - Codigo fuente (nombres de archivos, variables, funciones, clases, tests): Ingles estricto.
  - Documentacion de arquitectura, especificaciones de gobernanza y manuales: Español.
- **Manejo de fallos y resiliencia:**
  - Las operaciones de deserializacion JSON y carga de imagenes deben encapsularse con control de errores exhaustivo.
  - Ante un atlas JSON corrupto o con estructura incompatible, el sistema debe emitir un mensaje diagnostico accionable en la UI o consola sin bloquear el hilo principal ni abortar la sesion activa.
  - Preservacion del modo Pixel Art: Se exige la configuracion explita `ctx.imageSmoothingEnabled = false` en todos los contextos de renderizado canvas en cada frame de dibujo.

---

## 5. Operacion, Despliegue y Continuidad (SLAs)

Requisitos minimos para la distribucion y ejecucion del software.

- **Disponibilidad:** Alta disponibilidad inherente a la distribucion de archivos estaticos (alojamiento en GitHub Pages, servidores web Nginx/Apache o servidor estatico local).
- **RTO / RPO:** RTO = 0 (reinicio inmediato mediante recarga de navegador); RPO = 0 (no existe base de datos central sujeta a perdida de transacciones).
- **Estrategia de respaldos:** Responsabilidad del usuario final de conservar los archivos de spritesheet y atlas JSON en su propio almacenamiento local.
- **Ambientes de promocion:**
  - `feat/*`: Ramas efimeras de caracteristicas o documentacion en worktrees aislados.
  - `develop`: Rama de integracion continua de desarrollo.
  - `main`: Rama de produccion estable.

---

## 6. Criterios de Aceptacion y Salida a Produccion (Go-Live)

Lista de verificacion obligatoria previa a la promocion a produccion:

- [ ] Cero dependencias npm obligatorias para la ejecucion del cliente estatico.
- [ ] Renderizado a 60 FPS verificado en Chrome, Firefox y Safari.
- [ ] Cero transmisiones de red salientes durante la manipulacion de imagenes.
- [ ] Validacion determinista de parseo correcto del atlas JSON de Cuboide demo (40 frames).
- [ ] Suite de documentacion arquitectonica completa en `docs/` y diagramas PlantUML en `docs/diagrams/`.

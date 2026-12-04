<h1 align="center">Red Light, Green Light 🔴🟢</h1>

<strong>Progressive Web App (PWA) de alto rendimiento basada en el juego tradicional "Pollito Inglés" / "Statues".</strong><br>
Diseñada con <strong>Clean / Hexagonal Architecture</strong>, <strong>Lit</strong> y <strong>TypeScript Estricto</strong>.

[![Live Demo on Netlify](https://img.shields.io/badge/Demo-statues--game.netlify.app-00c7b7?style=for-the-badge&logo=netlify&logoColor=white)](https://statues-game.netlify.app)
![73 Tests Passing](https://img.shields.io/badge/Tests-73%20passed-brightgreen?style=for-the-badge&logo=vitest&logoColor=white)
![TypeScript Strict](https://img.shields.io/badge/TypeScript-Strict%20v5-blue?style=for-the-badge&logo=typescript&logoColor=white)
![PWA Ready](https://img.shields.io/badge/PWA-Offline%20Ready-blueviolet?style=for-the-badge&logo=pwa&logoColor=white)
![WCAG AA](https://img.shields.io/badge/Accessibility-WCAG%202.1%20AA-success?style=for-the-badge&logo=w3c&logoColor=white)

---

## 🎮 Demo y Acceso en Producción

La aplicación se encuentra desplegada y disponible públicamente en:
👉 **[https://statues-game.netlify.app](https://statues-game.netlify.app)**

---

## 📋 Índice

1. [Mecánicas del Juego y Reglas de Negocio](#-mecánicas-del-juego-y-reglas-de-negocio)
2. [Arquitectura del Software (Clean / Hexagonal)](#-arquitectura-del-software-clean--hexagonal)
3. [Ecosistema Web Components con Lit](#-ecosistema-web-components-con-lit)
4. [PWA y Soporte Offline](#-pwa-y-soporte-offline)
5. [Accesibilidad (a11y) y WCAG 2.1 AA](#-accesibilidad-a11y-y-wcag-21-aa)
6. [Bonus Points y Características Adicionales](#-bonus-points-y-características-adicionales)
7. [Estrategia de Testing (TDD)](#-estrategia-de-testing-tdd)
8. [Instalación y Comandos de Ejecución](#-instalación-y-comandos-de-ejecución)

---

## 🕹️ Mecánicas del Juego y Reglas de Negocio

El objetivo del juego es acumular la máxima puntuación posible caminando únicamente cuando el semáforo está en verde:

1. **Ciclo del Semáforo**:
   - **Luz Roja**: Duración fija e inmutable de **3.000 ms** (3 segundos).
   - **Luz Verde**: Duración dinámica y no determinista. Comienza en **10.000 ms** y se reduce **100 ms por cada punto** acumulado por el jugador, hasta un suelo mínimo de **2.000 ms**, sumando una variación aleatoria de **±1.500 ms**:
     $$\text{greenLightDuration} = \max(10000 - \text{score} \times 100, 2000) + \text{random}(-1500, 1500)$$
2. **Paso y Puntuación**:
   - **Alternar pasos** (Izquierda ➔ Derecha ➔ Izquierda): **+1 punto**.
   - **Paso repetido** (Izquierda ➔ Izquierda ó Derecha ➔ Derecha): **-1 punto** (sin bajar de 0).
   - **Paso en Luz Roja**: **Penalización total instantánea**. El marcador vuelve a **0 puntos**.
3. **Continuidad y Sesiones**:
   - Persistencia completa de datos históricos de todos los jugadores (puntuación actual y récord).
   - Reanudación automática de la partida previa al cerrar la pestaña o recargar el navegador.

---

## 🏛️ Arquitectura del Software (Clean / Hexagonal)

La aplicación sigue los principios de **Arquitectura Hexagonal (Ports & Adapters)** y **Domain-Driven Design (DDD)** con estricta Inversión de Dependencias (DIP).

**Regla de Oro:** El Dominio no tiene dependencias de Lit, el DOM ni APIs del navegador. Toda la lógica de negocio se puede ejecutar y testear en Node.js puro.

```
┌────────────────────────────────────────────────────────────────────────┐
│ UI / PRESENTACIÓN (Lit Web Components)                                 │
│ <app-shell>, <app-home-view>, <app-game-view>, <app-ranking-view>       │
│ GameController (ReactiveController)                                    │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ consume (@lit/context)
┌───────────────────────────────────▼────────────────────────────────────┐
│ APLICACIÓN (Casos de Uso & Orquestación)                               │
│ GameEngine (Máquina de estados finita)                                 │
│ Puertos Secundarios (Outbound):                                        │
│   ├── TimerServicePort (Abstracción del reloj)                         │
│   ├── RandomGeneratorPort (Abstracción de aleatoriedad)                │
│   ├── AudioServicePort (Abstracción de sonido)                         │
│   └── VibrationServicePort (Abstracción háptica)                       │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ orquesta
┌───────────────────────────────────▼────────────────────────────────────┐
│ DOMINIO PURO (Núcleo de Negocio Atemporal)                             │
│ Entidades: Player                                                      │
│ Value Objects / Modelos: TrafficLightColor, FootStep, ScoreRuleResult  │
│ Servicios de Dominio (Funciones Puras):                                │
│   ├── step-evaluator.service.ts (Evaluación de pasos y penalizaciones) │
│   └── traffic-light-timing.service.ts (Fórmula matemática de tiempos)  │
│ Puertos de Dominio:                                                    │
│   └── PlayerRepository (Contrato de persistencia de jugadores)         │
└───────────────────────────────────▲────────────────────────────────────┘
                                    │ implementa
┌───────────────────────────────────┴────────────────────────────────────┐
│ INFRAESTRUCTURA (Adaptadores Técnicos de Navegador)                    │
│ LocalStoragePlayerRepository, BrowserTimerService,                      │
│ RandomGeneratorProvider, HtmlAudioService, NavigatorVibrationService   │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 🧩 Ecosistema Web Components con Lit

- **Protocolo de Contexto W3C (`@lit/context`)**: La instancia de `GameEngine` se ensambla en el Composition Root (`bootstrap.ts`), se provee en el elemento raíz `<app-shell>` mediante `@provide({ context: gameEngineContext })` y se consume de forma transparente en las vistas hijas mediante `@consume`, erradicando el _prop-drilling_.
- **Controladores Reactivos (`ReactiveController`)**: El `GameController` suscribe la vista a los eventos del motor y notifica a Lit mediante `host.requestUpdate()`, limpiando listeners en `hostDisconnected()`.
- **Constructable Stylesheets**: Los estilos tipográficos y de diseño (`typographyStyles`) se compilan una sola vez en memoria del navegador y se comparten entre todos los Shadow DOMs sin duplicación de CSS.
- **Micro-interacciones y Shadow Parts**:
  - El botón base `<app-button>` implementa `static shadowRootOptions = { delegatesFocus: true }` y `static formAssociated = true` para integrarse con formularios nativos.
  - Expone `part="button"` para personalización externa controlada mediante el pseudo-elemento `::part()`.

---

## 📱 PWA y Soporte Offline

- **Service Worker con Stale-While-Revalidate**: Estrategia de caché de assets críticos (HTML, CSS, JS, SVG, MP3 y fuentes) configurada en `sw.js`.
- **Acceso en Modo Avión**: La aplicación arranca y permite jugar de forma fluida sin conexión a internet.
- **Web App Manifest**: Configuración completa en `manifest.webmanifest` con iconos adaptativos maskable (192px y 512px) y tema corporativo `#11022d`.

---

## ♿ Accesibilidad (a11y) y WCAG 2.1 AA

Se han implementado controles rigurosos de accesibilidad:

1. **Juego accesible sin ratón (WCAG 2.1.1)**:
   - Controles globales por teclado: **`A` / `←`** para paso izquierdo y **`D` / `→`** para paso derecho.
   - Atributos semánticos `aria-keyshortcuts` y tooltips informativos `title`.
   - Protección contra auto-repetición de teclas (`event.repeat`) para evitar trampas.
   - Feedback visual sincronizado (`.is-pressed`) que reproduce la animación de pulsación física al usar el teclado.
2. **Anuncios en vivo para lectores de pantalla (WCAG 4.1.3)**:
   - Región en vivo `aria-live="assertive"` que anuncia los cambios de luz: _"Light traffic is GREEN, Walk now!"_ y _"Light traffic is RED, Stop!"_.
3. **Formularios Semánticos (WCAG 3.3.1)**:
   - Enlace de errores con `aria-invalid` y `role="alert"`.
4. **Respeto a Preferencias de Movimiento (WCAG 2.3.3)**:
   - Soporte para `@media (prefers-reduced-motion: reduce)` que mitiga los temblores bruscos y animaciones flotantes para usuarios con sensibilidad vestibular.
5. **Tablas Semánticas (WCAG 1.3.1)**:
   - Cabeceras con `scope="col"`, medallas con `role="img"` y etiquetas `aria-label` en la vista de ranking.

---

## ✨ Bonus Points y Características Adicionales

1. **🏆 Vista de Ranking (Hall of Fame)**:
   - Vista dedicada en la ruta `/ranking` que muestra el **Top 10** de puntuaciones históricas ordenadas por récord.
   - Distinción visual para el podio (🥇 Oro, 🥈 Plata, 🥉 Bronce).
2. **🎵 Música Dinámica que Acelera con el Semáforo**:
   - Audio en bucle que suena únicamente durante la luz verde y se pausa en seco al pasar a luz roja.
   - **Aceleración por tensión**: La música aumenta su velocidad a **1.5x** en los últimos 2 segundos de luz verde.
   - **Autoplay Policy Compliant**: Desbloqueo silencioso del contexto de audio durante el primer gesto del usuario en la Home.
3. **💥 Efectos de Impacto y Feedback Flotante**:
   - Números flotantes (`+1` en verde, `-1` en ámbar) que se elevan y desvanecen sobre cada patita con auto-limpieza en `@animationend`.
   - **Screen Shake**: Sacudida física del semáforo al pisar en rojo mediante `@keyframes trafficLightShake`.
4. **📳 Vibración Háptica en Dispositivos Móviles (Web Vibration API)**:
   - Integrada mediante el puerto `VibrationServicePort` y el adaptador `NavigatorVibrationService`.
   - **Pulso de confirmación**: Vibración táctil breve de 100 ms con cada paso válido para reforzar la inmersión.
   - **Patrón de advertencia por penalización**: Secuencia háptica rítmica `[150ms, 100ms pausa, 500ms]` al cometer una penalización (repetir paso o pisar con semáforo en rojo).
   - **Degradación elegante**: Comprobación segura (`"vibrate" in navigator`) para no interrumpir el flujo en navegadores de escritorio o dispositivos sin motor de vibración.
   - **Configuración requerida en Android**: Si el teléfono no vibra al pisar, comprueba que la respuesta táctil esté habilitada en el sistema operativo:
     > **Ajustes $\rightarrow$ Sonido y vibración $\rightarrow$ Vibración y respuesta háptica** (activar **«Respuesta táctil / Vibración al tocar»**).  
     > _Nota:_ Android puede desconectar automáticamente la vibración si el dispositivo tiene activado el modo _Ahorro de batería_.
   - **Compatibilidad**: Soportado en Android (Chromium). En iOS Safari no está disponible por restricciones del motor WebKit de Apple.

---

## 🧪 Estrategia de Testing (TDD)

Desarrollo guiado por pruebas (**Test-Driven Development**) utilizando **Vite+ / Vitest**.

- **Aislamiento absoluto**: Los tests de aplicación usan `FakeTimerService` (control del tiempo síncrono sin esperas reales) y `FakeAudioService`.
- **Cobertura exhaustiva**: Pruebas unitarias de dominio (evaluación de pasos, fórmulas matemáticas), casos de uso de aplicación (ciclos de luz, ranking, guardas de sesión) y adaptadores de almacenamiento.

```bash
# Ejecutar la suite completa de tests:
vp test
```

```
Test Files  9 passed (9)
     Tests  73 passed (73)
```

---

## 🚀 Instalación y Comandos de Ejecución

El proyecto utiliza **Vite+ (`vp`)**, la herramienta unificada para el desarrollo web moderna construida sobre Vite, Rolldown, Vitest y Oxlint.

### 1. Clonar el repositorio

```bash
git clone https://github.com/victor-aunon/red-light-green-light.git
cd red-light-green-light
```

### 2. Instalar dependencias

```bash
pnpm install
# O usando el CLI de Vite+:
vp install
```

### 3. Modo Desarrollo

Inicia el servidor local de desarrollo con Hot Module Replacement (HMR):

```bash
vp dev
```

Abre en tu navegador: `http://localhost:5173`

### 4. Ejecutar Tests

```bash
vp test
```

### 5. Análisis Estático y Linteo (Oxlint / Oxfmt / Typecheck)

```bash
# Comprobación de formato, linter y tipos:
vp check

# Auto-formateo y corrección automática:
vp check --fix
```

### 6. Compilación para Producción (Build)

```bash
vp build
```

Genera el bundle optimizado en la carpeta `dist/`. Para previsualizarlo localmente:

```bash
vp preview
```

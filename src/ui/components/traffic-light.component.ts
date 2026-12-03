import { LitElement, html, css } from "lit";
import { customElement, property } from "lit/decorators.js";
import type { TrafficLightColor } from "../../domain/models";

@customElement("app-traffic-light")
export class TrafficLightComponent extends LitElement {
  @property({ type: String })
  color: TrafficLightColor = "RED";

  static styles = css`
    :host {
      display: inline-block;
      width: 120px;
      height: 180px;
    }
    svg {
      width: 100%;
      height: 100%;
    }
  `;

  render() {
    const isRed = this.color === "RED";

    return html` <svg
      class="${isRed ? "red-on" : "green-on"}"
      viewBox="0 0 120 180"
      width="100%"
      height="100%"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Two colors light traffic (Red / Green)"
    >
      <title>Two colors light traffic (Red / Green)</title>
      <desc>
        Two-light traffic signal with independent states for the red and green lights, implemented
        using CSS classes or custom variables.
      </desc>

      <defs>
        <!-- Filtros de resplandor (bloom / glow) -->
        <filter id="bloom-red" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" result="blur1" />
          <feGaussianBlur stdDeviation="10" result="blur2" />
          <feMerge>
            <feMergeNode in="blur2" />
            <feMergeNode in="blur1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="bloom-green" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" result="blur1" />
          <feGaussianBlur stdDeviation="10" result="blur2" />
          <feMerge>
            <feMergeNode in="blur2" />
            <feMergeNode in="blur1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <!-- Gradientes de la estructura y carcasa -->
        <linearGradient id="body-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#2d3038" />
          <stop offset="15%" stop-color="#1f2026" />
          <stop offset="85%" stop-color="#16171b" />
          <stop offset="100%" stop-color="#0f1013" />
        </linearGradient>

        <linearGradient id="bezel-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#3d414d" />
          <stop offset="100%" stop-color="#18191e" />
        </linearGradient>

        <linearGradient id="pole-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#1c1d22" />
          <stop offset="35%" stop-color="#3b3e47" />
          <stop offset="60%" stop-color="#555966" />
          <stop offset="85%" stop-color="#2d2f36" />
          <stop offset="100%" stop-color="#18191d" />
        </linearGradient>

        <linearGradient id="visor-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#3a3d47" />
          <stop offset="50%" stop-color="#22242a" />
          <stop offset="100%" stop-color="#111215" />
        </linearGradient>

        <!-- LUZ ROJA: Gradiente Apagada -->
        <radialGradient id="red-off" cx="40%" cy="38%" r="60%">
          <stop offset="0%" stop-color="#4a1515" />
          <stop offset="50%" stop-color="#2b0c0c" />
          <stop offset="85%" stop-color="#1a0606" />
          <stop offset="100%" stop-color="#0f0303" />
        </radialGradient>

        <!-- LUZ ROJA: Gradiente Encendida -->
        <radialGradient id="red-on" cx="42%" cy="40%" r="58%">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="15%" stop-color="#ffb3b3" />
          <stop offset="45%" stop-color="#ff3b30" />
          <stop offset="80%" stop-color="#dc2626" />
          <stop offset="100%" stop-color="#991b1b" />
        </radialGradient>

        <!-- LUZ VERDE: Gradiente Apagada -->
        <radialGradient id="green-off" cx="40%" cy="38%" r="60%">
          <stop offset="0%" stop-color="#113b24" />
          <stop offset="50%" stop-color="#0b2416" />
          <stop offset="85%" stop-color="#05170e" />
          <stop offset="100%" stop-color="#020d07" />
        </radialGradient>

        <!-- LUZ VERDE: Gradiente Encendida -->
        <radialGradient id="green-on" cx="42%" cy="40%" r="58%">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="15%" stop-color="#bbf7d0" />
          <stop offset="45%" stop-color="#22c55e" />
          <stop offset="80%" stop-color="#16a34a" />
          <stop offset="100%" stop-color="#166534" />
        </radialGradient>
      </defs>

      <style type="text/css">
        <![CDATA[
        /* Control de estados independientes */
        :root, svg {
          --red-light: 0;
          --green-light: 0;
        }

        /* Luz Roja encendida */
        svg.red-on, svg.is-red,
        svg[data-state="red"], svg[data-red="on"], svg[data-red="true"] {
          --red-light: 1;
        }

        /* Luz Verde encendida */
        svg.green-on, svg.is-green,
        svg[data-state="green"], svg[data-green="on"], svg[data-green="true"] {
          --green-light: 1;
        }

        /* Ambas encendidas */
        svg.both-on, svg[data-state="both"] {
          --red-light: 1;
          --green-light: 1;
        }

        /* Ambas apagadas */
        svg.all-off, svg[data-state="off"] {
          --red-light: 0 !important;
          --green-light: 0 !important;
        }

        /* Control por clases en cada luz */
        #light-red.is-on, #light-red.active, #light-red.on {
          --red-light: 1;
        }

        #light-green.is-on, #light-green.active, #light-green.on {
          --green-light: 1;
        }

        /* Selectores avanzados por hash de URL (:target) */
        :root:has(#red:target), :root:has(#light-red:target) {
          --red-light: 1;
        }
        :root:has(#green:target), :root:has(#light-green:target) {
          --green-light: 1;
        }
        :root:has(#both:target) {
          --red-light: 1;
          --green-light: 1;
        }
        :root:has(#off:target) {
          --red-light: 0 !important;
          --green-light: 0 !important;
        }

        /* Transicion suave */
        .lamp-red-lit {
          opacity: var(--red-light, 0);
          transition: opacity 0.1s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .lamp-green-lit {
          opacity: var(--green-light, 0);
          transition: opacity 0.1s cubic-bezier(0.4, 0, 0.2, 1);
        }

        /* Indicador no interactivo (deshabilita clicks y seleccion) */
        svg, #light-red, #light-green {
          pointer-events: none;
          user-select: none;
        }
        ]]>
      </style>

      <!-- Puntos de anclaje para selector :target en URL hash (#red, #green, #both, #off) -->
      <g id="targets" opacity="0">
        <circle id="red" cx="0" cy="0" r="0" />
        <circle id="green" cx="0" cy="0" r="0" />
        <circle id="both" cx="0" cy="0" r="0" />
        <circle id="off" cx="0" cy="0" r="0" />
      </g>

      <!-- Poste y soporte inferior -->
      <g id="mount">
        <rect
          x="54"
          y="138"
          width="12"
          height="34"
          rx="2"
          fill="url(#pole-gradient)"
          stroke="#0b0c0e"
          stroke-width="1.2"
        />
        <line
          x1="56"
          y1="138"
          x2="56"
          y2="172"
          stroke="#ffffff"
          stroke-width="0.75"
          opacity="0.2"
        />
        <rect
          x="42"
          y="167"
          width="36"
          height="7"
          rx="3.5"
          fill="url(#pole-gradient)"
          stroke="#0b0c0e"
          stroke-width="1.2"
        />
        <circle cx="47" cy="170.5" r="1.2" fill="#25272e" />
        <circle cx="73" cy="170.5" r="1.2" fill="#25272e" />
      </g>

      <!-- Carcasa principal -->
      <g id="housing">
        <rect x="29" y="15" width="62" height="124" rx="17" fill="#000000" opacity="0.4" />

        <!-- Aletas laterales de contraste -->
        <path
          d="M 30 30 C 22 30 18 36 18 45 L 18 107 C 18 116 22 122 30 122 Z"
          fill="#1b1c21"
          stroke="#0e0f12"
          stroke-width="1"
        />
        <path
          d="M 90 30 C 98 30 102 36 102 45 L 102 107 C 102 116 98 122 90 122 Z"
          fill="#1b1c21"
          stroke="#0e0f12"
          stroke-width="1"
        />
        <path
          d="M 28 32 C 22 32 20 37 20 45 L 20 107 C 20 115 22 120 28 120"
          fill="none"
          stroke="#facc15"
          stroke-width="1"
          opacity="0.75"
        />
        <path
          d="M 92 32 C 98 32 100 37 100 45 L 100 107 C 100 115 98 120 92 120"
          fill="none"
          stroke="#facc15"
          stroke-width="1"
          opacity="0.75"
        />

        <!-- Cuerpo principal -->
        <rect
          x="30"
          y="16"
          width="60"
          height="120"
          rx="16"
          fill="url(#body-gradient)"
          stroke="#3e424c"
          stroke-width="1.5"
        />
        <rect
          x="33"
          y="19"
          width="54"
          height="114"
          rx="13"
          fill="none"
          stroke="url(#bezel-gradient)"
          stroke-width="1.5"
        />
      </g>

      <!-- 1. LUZ ROJA (SUPERIOR) -->
      <g id="light-red">
        <!-- Aro exterior de la optica -->
        <circle cx="60" cy="48" r="21" fill="#141518" stroke="#2a2c34" stroke-width="1.5" />
        <circle cx="60" cy="48" r="19.5" fill="none" stroke="#0b0c0e" stroke-width="1" />

        <!-- Optica base apagada permanente -->
        <circle cx="60" cy="48" r="18" fill="url(#red-off)" stroke="#1f0707" stroke-width="1" />
        <circle
          cx="60"
          cy="48"
          r="14"
          fill="none"
          stroke="#ff4444"
          stroke-width="0.5"
          stroke-dasharray="2 3"
          opacity="0.12"
        />
        <circle
          cx="60"
          cy="48"
          r="9"
          fill="none"
          stroke="#ff4444"
          stroke-width="0.5"
          stroke-dasharray="1.5 2"
          opacity="0.12"
        />

        <!-- Capa de iluminacion activa controlada por variable CSS red-light -->
        <g class="lamp-red-lit">
          <circle cx="60" cy="48" r="28" fill="#ff3b30" opacity="0.25" filter="url(#bloom-red)" />
          <circle cx="60" cy="48" r="18" fill="url(#red-on)" filter="url(#bloom-red)" />
        </g>

        <!-- Reflejo curvilineo del cristal -->
        <path d="M 47 37 A 15 15 0 0 1 73 37 A 17 14 0 0 0 47 37 Z" fill="#ffffff" opacity="0.28" />

        <!-- Visera superior -->
        <path
          d="M 38 48 C 38 30 82 30 82 48 C 77 34 43 34 38 48 Z"
          fill="url(#visor-gradient)"
          stroke="#0c0d10"
          stroke-width="1.2"
        />
        <path
          d="M 40 46 C 44 35 76 35 80 46"
          fill="none"
          stroke="#4a4d58"
          stroke-width="0.75"
          opacity="0.5"
        />
      </g>

      <!-- 2. LUZ VERDE (INFERIOR) -->
      <g id="light-green">
        <!-- Aro exterior de la optica -->
        <circle cx="60" cy="104" r="21" fill="#141518" stroke="#2a2c34" stroke-width="1.5" />
        <circle cx="60" cy="104" r="19.5" fill="none" stroke="#0b0c0e" stroke-width="1" />

        <!-- Optica base apagada permanente -->
        <circle cx="60" cy="104" r="18" fill="url(#green-off)" stroke="#061c10" stroke-width="1" />
        <circle
          cx="60"
          cy="104"
          r="14"
          fill="none"
          stroke="#4ade80"
          stroke-width="0.5"
          stroke-dasharray="2 3"
          opacity="0.12"
        />
        <circle
          cx="60"
          cy="104"
          r="9"
          fill="none"
          stroke="#4ade80"
          stroke-width="0.5"
          stroke-dasharray="1.5 2"
          opacity="0.12"
        />

        <!-- Capa de iluminacion activa controlada por variable CSS green-light -->
        <g class="lamp-green-lit">
          <circle
            cx="60"
            cy="104"
            r="28"
            fill="#22c55e"
            opacity="0.25"
            filter="url(#bloom-green)"
          />
          <circle cx="60" cy="104" r="18" fill="url(#green-on)" filter="url(#bloom-green)" />
        </g>

        <!-- Reflejo curvilineo del cristal -->
        <path d="M 47 93 A 15 15 0 0 1 73 93 A 17 14 0 0 0 47 93 Z" fill="#ffffff" opacity="0.28" />

        <!-- Visera superior -->
        <path
          d="M 38 104 C 38 86 82 86 82 104 C 77 90 43 90 38 104 Z"
          fill="url(#visor-gradient)"
          stroke="#0c0d10"
          stroke-width="1.2"
        />
        <path
          d="M 40 102 C 44 91 76 91 80 102"
          fill="none"
          stroke="#4a4d58"
          stroke-width="0.75"
          opacity="0.5"
        />
      </g>
    </svg>`;
  }
}

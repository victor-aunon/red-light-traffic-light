import { LitElement, html, nothing, css } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { consume } from "@lit/context";
import { gameEngineContext } from "../context/game-context";
import { GameController } from "../controllers/game-controller";
import { navigateTo } from "../router";
import { typographyStyles } from "../styles/typography.styles";
import "../components/traffic-light.component";
import type { GameEngine } from "../../application/game-engine";

interface FloatingScore {
  id: number;
  text: string;
  type: "plus" | "minus";
  side: "LEFT" | "RIGHT";
}

@customElement("app-game-view")
export class GameView extends LitElement {
  private controller!: GameController;
  // Subscribe to the game engine context to receive updates when the game state changes
  @consume({ context: gameEngineContext, subscribe: true })
  set gameEngine(engine: GameEngine) {
    if (engine) {
      this.controller = new GameController(this, engine);
    }
  }
  @property({ attribute: false, type: Boolean })
  private isReady = false;

  // Track floating score when a step is completed
  @state()
  private floatingScores: FloatingScore[] = [];
  private _nextId = 0;

  // Track if the user made a step on red light to shake the traffic-light
  @state()
  private isShaking = false;

  // Track currently pressed paw via keyboard for visual feedback
  @state()
  private pressedPaw: "LEFT" | "RIGHT" | null = null;

  // Check if the player exists when the component is connected to the DOM
  connectedCallback() {
    super.connectedCallback();
    void this._checkPlayerExistsOrRestore();
    window.addEventListener("keydown", this._handleKeyDown);
    window.addEventListener("keyup", this._handleKeyUp);
    window.addEventListener("blur", this._handleBlur);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener("keydown", this._handleKeyDown);
    window.removeEventListener("keyup", this._handleKeyUp);
    window.removeEventListener("blur", this._handleBlur);
    this.controller?.stopGame();
  }

  private _handleKeyDown = (event: KeyboardEvent) => {
    if (!this.isReady || !this.controller?.state?.player) return;

    const target = event.target as HTMLElement | null;
    if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;

    if (event.repeat) return;

    const key = event.key;
    if (key === "ArrowLeft" || key === "a" || key === "A") {
      event.preventDefault();
      this.pressedPaw = "LEFT";
      this._handleStep("LEFT");
    } else if (key === "ArrowRight" || key === "d" || key === "D") {
      event.preventDefault();
      this.pressedPaw = "RIGHT";
      this._handleStep("RIGHT");
    }
  };

  private _handleKeyUp = (event: KeyboardEvent) => {
    const key = event.key;
    if ((key === "ArrowLeft" || key === "a" || key === "A") && this.pressedPaw === "LEFT") {
      this.pressedPaw = null;
    } else if (
      (key === "ArrowRight" || key === "d" || key === "D") &&
      this.pressedPaw === "RIGHT"
    ) {
      this.pressedPaw = null;
    }
  };

  private _handleBlur = () => {
    this.pressedPaw = null;
  };

  private get isInstructionsHidden(): boolean {
    const player = this.controller.state.player;
    if (!player) return false;
    return player.highScore > 2 || player.score > 2;
  }

  private async _checkPlayerExistsOrRestore() {
    if (!this.controller) return;

    // Check if the player exists in the game state
    const player = this.controller.state.player;
    if (player) {
      this.isReady = true;
      return;
    }

    // Try to restore the game session
    const isRestored = await this.controller.restoreSession();
    if (!isRestored) {
      navigateTo("/");
      return;
    }

    this.isReady = true;
  }

  private _handleNavigateToRanking() {
    this.controller.stopGame();
    navigateTo("/ranking");
  }

  private _handleExit() {
    this.controller.stopGame();
    navigateTo("/");
  }

  private _handleStep(step: "LEFT" | "RIGHT") {
    const outcome = this.controller.step(step);
    if (!outcome) return;
    if (outcome.isReset) {
      this.isShaking = false;
      requestAnimationFrame(() => {
        this.isShaking = true;
      });
      return;
    }
    if (this.controller.state.player?.score === 0 && outcome.scoreDelta < 0) return;

    const text: FloatingScore["text"] = outcome.scoreDelta < 0 ? "-1" : "+1";
    const type: FloatingScore["type"] = outcome.scoreDelta < 0 ? "minus" : "plus";

    const newFeedback: FloatingScore = {
      id: this._nextId++,
      text,
      type,
      side: step,
    };
    this.floatingScores = [...this.floatingScores, newFeedback];
  }

  private _removeFloatingScore(id: number) {
    this.floatingScores = this.floatingScores.filter((f) => f.id !== id);
  }

  render() {
    if (!this.isReady || !this.controller.state.player) {
      return html`<p>Loading...</p>`;
    }

    const { player, lightColor } = this.controller.state;

    return html`
      <section class="game-content">
        <header>
          ${player ? html`<h2>👋 Hi ${player.username}!</h2>` : nothing}
          <nav class="navigation">
            <button
              class="nav-button"
              @click=${() => this._handleNavigateToRanking()}
              title="View ranking"
              aria-label="View ranking"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="24"
                height="24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M4 19v-6a1 1 0 0 1 1-1h4v7"></path>
                <path d="M9 19V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v13"></path>
                <path d="M15 19v-4a1 1 0 0 1 1-1h4v5"></path>
                <path d="M2 19h20"></path>
              </svg>
            </button>
            <button
              class="nav-button exit-button"
              @click=${() => this._handleExit()}
              title="Exit game"
              aria-label="Exit game"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="24"
                height="24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
            </button>
          </nav>
        </header>
        <div class="instructions-container">
          <div
            class="instructions-banner ${this.isInstructionsHidden ? "is-hidden" : ""}"
            role="status"
            aria-label="Game instructions"
          >
            <p class="instructions-text">
              Alternate tapping both steps while the traffic light is
              <span class="highlight-green">GREEN</span>. Stop if it is
              <span class="highlight-red">RED</span>!
            </p>
            <p class="instructions-text">
              Additionally, you can also move forward using the <code>A</code> and
              <code>D</code> keys or the arrow keys ◀️ ▶️.
            </p>
          </div>
        </div>
        <section class="stats-traffic-light">
          <p class="high-score">High score: <strong>${player.highScore}</strong></p>
          <app-traffic-light
            .color=${lightColor}
            class=${this.isShaking ? "shake" : ""}
            @animationend=${() => (this.isShaking = false)}
          ></app-traffic-light>
          <div class="sr-only" role="status" aria-live="assertive">
            ${lightColor === "GREEN" ? "Light traffic is GREEN, Walk now!" : "Light traffic is RED, Stop!"}
          </div>
          <p class="score">Score: <strong>${player.score}</strong></p>
        </section>
        <section class="controls">
          <button
            class="paw-button left-paw ${this.pressedPaw === "LEFT" ? "is-pressed" : ""}"
            @click=${() => this._handleStep("LEFT")}
            title="Left step (Key A or ←)"
            aria-keyshortcuts="ArrowLeft A a"
          >
            <span class="paw-mask" src="/cat-paw.svg" alt="Left paw"></span>
            <span class="paw-label">Left</span>
            ${this.floatingScores
              .filter((s) => s.side === "LEFT")
              .map(
                (s) =>
                  html`<span
                    class="floating-score ${s.type}"
                    @animationend=${() => this._removeFloatingScore(s.id)}
                    >${s.text}</span
                  >`,
              )}
          </button>
          <button
            class="paw-button right-paw ${this.pressedPaw === "RIGHT" ? "is-pressed" : ""}"
            @click=${() => this._handleStep("RIGHT")}
            title="Right step (Key D or →)"
            aria-keyshortcuts="ArrowRight D d"
          >
            <span class="paw-mask" src="/cat-paw.svg" alt="Right paw"></span>
            <span class="paw-label">Right</span>
            ${this.floatingScores
              .filter((s) => s.side === "RIGHT")
              .map(
                (s) =>
                  html`<span
                    class="floating-score ${s.type}"
                    @animationend=${() => this._removeFloatingScore(s.id)}
                    >${s.text}</span
                  >`,
              )}
          </button>
        </section>
      </section>
    `;
  }

  static styles = [
    typographyStyles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        width: 100%;
        height: 100%;
        max-height: 100dvh;
        flex: 1;
        min-height: 0;
        overflow: hidden;
        box-sizing: border-box;
        color: var(--text);
      }

      *,
      *::before,
      *::after {
        box-sizing: border-box;
      }

      .game-content {
        display: flex;
        flex-direction: column;
        flex: 1;
        width: 100%;
        height: 100%;
        max-height: 100%;
        min-height: 0;
        border-inline: 1px solid var(--text);
        overflow: hidden;
      }

      header {
        width: 100%;
        background-color: var(--bg-nav);
        color: var(--text-nav);
        padding: clamp(0.35rem, 1dvh, 0.6rem) 1rem;
        box-sizing: border-box;
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-shrink: 0;
      }

      .navigation {
        display: flex;
        gap: 1rem;
      }

      .nav-button,
      .exit-button {
        background: transparent;
        border: 1px solid transparent;
        cursor: pointer;
        color: var(--text-nav);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 0.5rem;
        border-radius: 8px;
        transition:
          color 0.15s ease,
          background-color 0.15s ease,
          transform 0.1s ease;
      }

      .nav-button:hover,
      .exit-button:hover {
        color: var(--text-h);
        background-color: color-mix(in srgb, var(--text-nav) 10%, transparent);
      }

      .nav-button:active,
      .exit-button:active {
        transform: scale(0.92);
      }

      .nav-button svg,
      .exit-button svg {
        width: 24px;
        height: 24px;
        display: block;
      }

      .instructions-container {
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: clamp(2rem, 5dvh, 3.25rem);
        margin: clamp(0.2rem, 0.5dvh, 0.5rem) auto 0;
        width: 100%;
        flex-shrink: 0;
      }

      .instructions-banner {
        padding: clamp(0.25rem, 0.8dvh, 0.45rem) 0.85rem;
        background-color: color-mix(in srgb, var(--text) 6%, transparent);
        border: 1px solid color-mix(in srgb, var(--text) 12%, transparent);
        border-radius: 0.375rem;
        max-width: 90%;
        text-align: center;
        text-wrap: balance;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04);
        opacity: 1;
        visibility: visible;
        transition:
          opacity 0.25s ease,
          visibility 0.25s ease;
      }

      .instructions-banner.is-hidden {
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
      }

      .instructions-text {
        margin: 0;
        font-size: clamp(0.8rem, 1.8vmin, 0.85rem);
        line-height: 140%;
        color: var(--text);

        code {
          font-family: var(--mono);
          font-size: 1em;
          font-weight: bold;
        }
      }

      .highlight-green {
        color: #22c55e;
        font-weight: 700;
      }

      .highlight-red {
        color: #ef4444;
        font-weight: 700;
      }

      .stats-traffic-light {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        gap: clamp(0.2rem, 0.8dvh, 0.5rem);
        padding: clamp(0.2rem, 1dvh, 0.5rem);
        position: relative;
        flex: 1;
        min-height: 0;
      }

      app-traffic-light {
        position: relative;
        height: clamp(120px, 24dvh, 260px);
        width: auto;
        aspect-ratio: 2 / 3;
        max-height: 100%;
        flex-shrink: 1;

        &::before {
          content: "";
          position: absolute;
          width: 130%;
          height: auto;
          aspect-ratio: 1 / 1;
          top: 45%;
          left: 50%;
          transform: translate(-50%, -50%);
          background: radial-gradient(
            circle at center,
            color-mix(in srgb, var(--text) 50%, transparent) 0%,
            color-mix(in srgb, var(--text) 55%, transparent) 35%,
            transparent 72%
          );
          border-radius: 50%;
          z-index: -1;
          pointer-events: none;
        }
      }

      app-traffic-light.shake {
        animation: trafficLightShake 0.4s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
      }

      .score,
      .high-score {
        font-size: clamp(1rem, 2.2dvh, 1.75rem);
        margin: 0;
      }

      .controls {
        display: flex;
        justify-content: center;
        align-items: center;
        margin-top: auto;
        margin-bottom: clamp(0.75rem, 3.5dvh, 2.5rem);
        gap: clamp(4rem, 10vw, 7rem);
        flex-shrink: 0;
      }

      .paw-button {
        border: none;
        background-color: transparent;
        border-radius: 50%;
        cursor: pointer;
        position: relative;
        display: inline-block;
        width: clamp(70px, 12dvh, 130px);
        height: clamp(70px, 12dvh, 130px);
        aspect-ratio: 1 / 1;
        transition:
          scale 0.15s ease,
          background-color 0.15s ease;
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
        -webkit-touch-callout: none;
        user-select: none;

        &:active,
        &.is-pressed {
          scale: 0.9;
          background-color: color-mix(in srgb, var(--text) 15%, transparent);
        }
      }

      @media (min-width: 768px) and (min-height: 750px) {
        app-traffic-light {
          height: clamp(200px, 32dvh, 360px);
        }
        .paw-button {
          width: clamp(110px, 15dvh, 180px);
          height: clamp(110px, 15dvh, 180px);
        }
        .score,
        .high-score {
          font-size: 2rem;
        }
        .controls {
          gap: 8rem;
        }
      }

      @media (min-width: 1024px) and (min-height: 850px) {
        app-traffic-light {
          height: clamp(260px, 35dvh, 420px);
        }
        .paw-button {
          width: clamp(140px, 18dvh, 210px);
          height: clamp(140px, 18dvh, 210px);
        }
        .controls {
          gap: 10rem;
        }
      }

      .paw-mask {
        position: absolute;
        inset: 0;
        -webkit-mask-image: url("/cat-paw.svg") no-repeat center / contain;
        mask: url("/cat-paw.svg") no-repeat center / contain;
        pointer-events: none;
        background-color: var(--paw);
      }

      .paw-label {
        position: absolute;
        top: 65%;
        left: 50%;
        transform: translate(-50%, -50%);
        text-align: center;
        user-select: none;
        pointer-events: none;
        font-weight: bold;
        font-size: 1rem;
        color: var(--text-primary);
      }

      .left-paw {
        transform: rotate(-15deg);

        .floating-score {
          rotate: 15deg;
        }
      }

      .right-paw {
        transform: rotate(15deg);

        .floating-score {
          rotate: -15deg;
        }
      }

      .floating-score {
        position: absolute;
        top: -10%;
        left: 50%;
        translate: -50%, 0;
        font-family: var(--mono);
        font-size: 1.5rem;
        pointer-events: none;
        user-select: none;
        z-index: 10;
        white-space: nowrap;
        animation: fadeUp 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards;

        &.plus {
          color: #22c55e;
          text-shadow: 0 2px 8px rgba(249, 115, 22, 0.4);
        }

        &.minus {
          color: #f97316;
          text-shadow: 0 2px 8px rgba(249, 115, 22, 0.4);
        }
      }

      @keyframes fadeUp {
        0% {
          opacity: 0;
          transform: translate(-50%, 10px) scale(0.7);
        }
        20% {
          opacity: 1;
          transform: translate(-50%, -15px) scale(1.2);
        }
        100% {
          opacity: 0;
          transform: translate(-50%, -75px) scale(0.9);
        }
      }

      @keyframes trafficLightShake {
        0%,
        100% {
          transform: translate(0, 0) rotate(0deg);
        }
        15% {
          transform: translate(-8px, -2px) rotate(-3deg);
        }
        30% {
          transform: translate(7px, 2px) rotate(3deg);
        }
        45% {
          transform: translate(-5px, -1px) rotate(-2deg);
        }
        60% {
          transform: translate(4px, 1px) rotate(1deg);
        }
        75% {
          transform: translate(-2px, 0) rotate(-0.5deg);
        }
      }

      @media (prefers-reduced-motion: reduce) {
        app-traffic-light.shake {
          animation: none;
          filter: brightness(1.5);
        }

        .floating-score {
          animation: none;
          opacity: 1;
          transform: translate(-50%, -20px);
          transition: opacity 0.5s ease;
        }
      }
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "app-game-view": GameView;
  }
}

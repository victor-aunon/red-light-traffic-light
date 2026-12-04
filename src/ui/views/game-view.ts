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

  //
  @state()
  private floatingScores: FloatingScore[] = [];
  private _nextId = 0;

  @state()
  private isShaking = false;

  // Check if the player exists when the component is connected to the DOM
  connectedCallback() {
    super.connectedCallback();
    void this._checkPlayerExistsOrRestore();
  }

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
          </div>
        </div>
        <section class="stats-traffic-light">
          <p class="high-score">High score: <strong>${player.highScore}</strong></p>
          <app-traffic-light
            .color=${lightColor}
            class=${this.isShaking ? "shake" : ""}
            @animationend=${() => (this.isShaking = false)}
          ></app-traffic-light>
          <p class="score">Score: <strong>${player.score}</strong></p>
        </section>
        <section class="controls">
          <button class="paw-button left-paw" @click=${() => this._handleStep("LEFT")}>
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
          <button class="paw-button right-paw" @click=${() => this._handleStep("RIGHT")}>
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
        flex: 1;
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
        border-inline: 1px solid var(--text);
      }

      header {
        width: 100%;
        background-color: var(--bg-h);
        padding: 0.5rem;
        box-sizing: border-box;
        display: flex;
        justify-content: space-between;
        align-items: center;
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
        color: var(--text);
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
        background-color: color-mix(in srgb, var(--text) 10%, transparent);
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
        min-height: 3.5rem;
        margin: 0.5rem auto 0;
        width: 100%;
      }

      .instructions-banner {
        padding: 0.5rem 1rem;
        background-color: color-mix(in srgb, var(--text) 6%, transparent);
        border: 1px solid color-mix(in srgb, var(--text) 12%, transparent);
        border-radius: 0.375rem;
        max-width: 80%;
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
        font-size: 0.85rem;
        line-height: 140%;
        color: var(--text);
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
        gap: 0.5rem;
        padding: 1rem;
        position: relative;
      }

      app-traffic-light {
        position: relative;

        &:before {
          content: "";
          position: absolute;
          width: 180px;
          height: 180px;
          top: 50%;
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
        font-size: 1.25rem;
      }

      .controls {
        display: flex;
        justify-content: center;
        align-items: center;
        margin-block: auto 15dvh;
        gap: 4rem;
      }

      .paw-button {
        border: none;
        background-color: transparent;
        border-radius: 50%;
        cursor: pointer;
        position: relative;
        display: inline-block;
        width: 100px;
        height: 100px;
        transition:
          scale 0.15s ease,
          background-color 0.15s ease;
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
        -webkit-touch-callout: none;
        user-select: none;
        outline: none;

        &:focus,
        &:focus-visible {
          outline: none;
        }

        &:active {
          scale: 0.9;
          background-color: color-mix(in srgb, var(--text) 15%, transparent);
        }
      }

      @media (min-width: 768px) {
        .score,
        .high-score {
          font-size: 2rem;
        }
        .controls {
          gap: 6rem;
        }
        .paw-button {
          width: 150px;
          height: 150px;
        }
      }

      @media (min-width: 1024px) {
        .controls {
          gap: 10rem;
        }
        .paw-button {
          width: 200px;
          height: 200px;
        }
      }

      .paw-mask {
        position: absolute;
        inset: 0;
        -webkit-mask-image: url("/cat-paw.svg") no-repeat center / contain;
        mask: url("/cat-paw.svg") no-repeat center / contain;
        pointer-events: none;
        background-color: #fbcfe8;
      }

      .paw-label {
        position: absolute;
        top: 65%;
        left: 50%;
        transform: translate(-50%, -50%);
        text-align: center;
        user-select: none;
        pointer-events: none;
        color: var(--bg);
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
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "app-game-view": GameView;
  }
}

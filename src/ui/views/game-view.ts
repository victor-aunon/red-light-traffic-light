import { LitElement, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { consume } from "@lit/context";
import { gameEngineContext } from "../context/game-context";
import { GameController } from "../controllers/game-controller";
import { navigateTo } from "../router";
import type { GameEngine } from "../../application/game-engine";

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

  // Check if the player exists when the component is connected to the DOM
  connectedCallback() {
    super.connectedCallback();
    this._checkPlayerExistsOrRestore();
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

  private _handleExit() {
    this.controller.stopGame();
    navigateTo("/");
  }

  private _handleStep(step: "LEFT" | "RIGHT") {
    this.controller.step(step);
  }

  render() {
    if (!this.isReady || !this.controller.state.player) {
      return html`<p>Loading...</p>`;
    }

    const { player, lightColor } = this.controller.state;

    return html`
      <div>
        <header>${player ? html`<h2>Hi ${player.username}!</h2>` : nothing}</header>
        <p>Score: ${player.score}</p>
        <p>High Score: ${player.highScore}</p>

        <div class="traffic-light ${lightColor.toLowerCase()}">${lightColor}</div>
        <section class="controls">
          <button @click=${() => this._handleStep("LEFT")}>Left</button>
          <button @click=${() => this._handleStep("RIGHT")}>Right</button>
        </section>

        <button @click=${this._handleExit}>Exit</button>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "app-game-view": GameView;
  }
}

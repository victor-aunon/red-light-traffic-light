import { LitElement, html, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";
import { consume } from "@lit/context";
import { gameEngineContext } from "../context/game-context";
import { navigateTo } from "../router";
import type { GameEngine } from "../../application/game-engine";

@customElement("app-home-view")
export class HomeView extends LitElement {
  // Subscribe to the game engine context to receive updates when the game state changes
  @consume({ context: gameEngineContext, subscribe: true })
  @state()
  private gameEngine?: GameEngine;

  @state()
  private userName: string = "";

  @state()
  private errorMessage: string = "";

  private _onInputChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.userName = input.value;
    this.errorMessage = "";
  }

  private async _handleSubmit(event: Event) {
    event.preventDefault();
    if (!this.userName.trim()) {
      this.errorMessage = "Username cannot be empty.";
      return;
    }

    try {
      await this.gameEngine?.startGame(this.userName);
      // Navigate to the game view or update the UI accordingly
      navigateTo("/game");
    } catch (error) {
      this.errorMessage = (error as Error).message;
    }
  }

  render() {
    return html`
      <section>
        <h1>Welcome to Red Light, Green Light!</h1>
        <form @submit=${this._handleSubmit}>
          <label for="username">Enter your username:</label>
          <input type="text" id="username" .value=${this.userName} @input=${this._onInputChange} />
          <button type="submit">Start Game</button>
        </form>
        ${this.errorMessage ? html`<p class="error">${this.errorMessage}</p>` : nothing}
      </section>
    `;
  }
}

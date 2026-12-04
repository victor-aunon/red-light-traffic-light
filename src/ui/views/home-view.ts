import { LitElement, html, nothing, css } from "lit";
import { customElement, state } from "lit/decorators.js";
import { consume } from "@lit/context";
import { gameEngineContext } from "../context/game-context";
import { navigateTo } from "../router";
import { typographyStyles } from "../styles/typography.styles";
import "../components/button.component";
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
      // Grant audio permission
      await this.gameEngine?.grantAudioPermission();
      // Start the game
      await this.gameEngine?.startGame(this.userName);
      // Navigate to the game view or update the UI accordingly
      navigateTo("/game");
    } catch (error) {
      this.errorMessage = (error as Error).message;
    }
  }

  render() {
    return html`
      <section class="home-content">
        <h1>Welcome to Red Light 🔴, Green Light 🟢!</h1>
        <form class="form" @submit=${(e: Event) => this._handleSubmit(e)}>
          <label for="username">Create a new player</label>
          <input
            type="text"
            id="username"
            .value=${this.userName}
            ?aria-invalid=${Boolean(this.errorMessage)}
            aria-describedby=${this.errorMessage ? "username-error" : nothing}
            @input=${(e: Event) => this._onInputChange(e)}
            placeholder="Enter a username"
          />
          <app-button type="submit">Start Game</app-button>
          <app-button
            type="button"
            class="btn-ranking"
            @click=${() => navigateTo("/ranking")}
            variant="secondary"
          >
            🏆 View Ranking
          </app-button>
          ${this.errorMessage ? html`<div id="username-error" role="alert" class="error">${this.errorMessage}</div>` : nothing}
        </form>
      </section>
    `;
  }

  // Composed styles
  static styles = [
    typographyStyles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        width: 100%;
        flex: 1;
        box-sizing: border-box;
      }

      *,
      *::before,
      *::after {
        box-sizing: border-box;
      }

      .home-content {
        display: flex;
        flex-direction: column;
        flex: 1;
        width: 100%;
        border-inline: 1px solid var(--text);
        padding: 1rem;
        box-sizing: border-box;
      }

      h1 {
        text-align: center;
        text-wrap: balance;
        line-height: 110%;
        margin-top: 2rem;
      }

      .form {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1rem;
        width: 100%;
        max-width: 400px;
        margin: 3rem auto;
        box-sizing: border-box;
        padding: 1rem;
        font-size: 1rem;
      }

      input {
        padding: 0.5rem 0.5rem;
        border-radius: 0.25rem;
        border: none;
        background-color: var(--bg-input);
        color: var(--text-input);
        width: 100%;
        outline: 1px solid var(--text-input);

        &:focus {
          outline-width: 2px;
        }
      }

      .btn-ranking {
        margin-top: 1rem;
      }

      .error {
        color: #be123c;
        padding: 0.5 rem;
        background-color: #fecdd3;
        font-weight: 500;
        border-radius: 0.25rem;
        padding: 0.25rem 0.5rem;
        text-align: center;
        margin-top: 1rem;
      }
    `,
  ];
}

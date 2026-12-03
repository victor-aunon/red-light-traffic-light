import { LitElement, html, nothing, css } from "lit";
import { customElement, state } from "lit/decorators.js";
import { consume } from "@lit/context";
import { gameEngineContext } from "../context/game-context";
import { navigateTo } from "../router";
import { typographyStyles } from "../styles/typography.styles";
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
      <section class="home-content">
        <h1>Welcome to Red Light 🔴, Green Light 🟢!</h1>
        <form class="form" @submit=${this._handleSubmit}>
          <label for="username">Create a new player</label>
          <input
            type="text"
            id="username"
            .value=${this.userName}
            @input=${this._onInputChange}
            placeholder="Enter a username"
          />
          <button type="submit">Start Game</button>
          ${this.errorMessage ? html`<div class="error">${this.errorMessage}</div>` : nothing}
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
      }

      input {
        padding: 0.25rem 0.5rem;
        border-radius: 0.25rem;
        border: none;
        background-color: var(--text);
        color: var(--bg);
        width: 100%;
      }

      button {
        color: var(--bg);
        border: none;
        padding: 0.25rem 1.5rem;
        border-radius: 0.25rem;
        background-color: var(--text);
        transition:
          background-color,
          scale 0.2s ease;
        margin-top: 1rem;

        &:hover {
          background-color: var(--text-h);
        }

        &:active {
          scale: 0.9;
        }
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

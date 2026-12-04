import { LitElement, css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { provide } from "@lit/context";
import { gameEngineContext } from "./context/game-context";
import { gameEngineInstance } from "../bootstrap";
import type { GameEngine } from "../application/game-engine";
import "./views/game-view";
import "./views/home-view";
import "./views/ranking-view";

@customElement("app-shell")
export class AppShell extends LitElement {
  @provide({ context: gameEngineContext })
  @property({ type: Object, attribute: false })
  public gameEngine: GameEngine = gameEngineInstance;

  @state()
  private currentView: "home" | "game" | "ranking" = this._resolveView(window.location.pathname);

  private _resolveView(pathname: string): "home" | "game" | "ranking" {
    if (pathname === "/game") return "game";
    if (pathname === "/ranking") return "ranking";
    return "home";
  }

  private _onLocationChange = () => {
    this.currentView = this._resolveView(window.location.pathname);
  };

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener("popstate", this._onLocationChange);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener("popstate", this._onLocationChange);
  }

  render() {
    return html`
      <main>
        ${
          this.currentView === "game"
            ? html`<app-game-view></app-game-view>`
            : this.currentView === "ranking"
              ? html`<app-ranking-view></app-ranking-view>`
              : html`<app-home-view></app-home-view>`
        }
      </main>
    `;
  }

  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      height: 100dvh;
      max-height: 100dvh;
      width: 100%;
      box-sizing: border-box;
      color: var(--text);
      overflow: hidden;
    }

    main {
      display: flex;
      flex-direction: column;
      flex: 1;
      height: 100%;
      min-height: 0;
      width: 100%;
      max-width: 1600px;
      padding-inline: 1rem;
      margin-inline: auto;
      box-sizing: border-box;
      overflow: hidden;
    }

    p {
      margin: 0;
    }

    code {
      font-family: var(--mono);
      font-size: 15px;
      line-height: 135%;
      display: inline-flex;
      padding: 4px 8px;
      border-radius: 4px;
      color: var(--text-h);
      background: var(--code-bg);
    }

    @media (max-width: 1024px) {
      :host {
        font-size: 16px;
        width: 100%;
        max-width: 100%;
      }

      h1,
      ::slotted(h1) {
        font-size: 36px;
        margin: 20px 0;
      }

      h2,
      ::slotted(h2) {
        font-size: 20px;
      }

      #center {
        padding: 32px 20px 24px;
        gap: 18px;
      }
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "app-shell": AppShell;
  }
}

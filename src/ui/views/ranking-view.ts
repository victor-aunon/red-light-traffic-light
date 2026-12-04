import { LitElement, html, css, type TemplateResult } from "lit";
import { customElement, state } from "lit/decorators.js";
import { consume } from "@lit/context";
import { gameEngineContext } from "../context/game-context";
import { typographyStyles } from "../styles/typography.styles";
import { navigateTo } from "../router";
import "../components/button.component";
import type { GameEngine } from "../../application/game-engine";
import type { Player } from "../../domain/entities/player.entity";

@customElement("app-ranking-view")
export class RankingView extends LitElement {
  private _engine?: GameEngine;

  @consume({ context: gameEngineContext, subscribe: true })
  set gameEngine(engine: GameEngine) {
    this._engine = engine;
    void this._loadRanking();
  }

  @state()
  private ranking: Player[] = [];

  @state()
  private isLoading = true;

  connectedCallback(): void {
    super.connectedCallback();
    void this._loadRanking();
  }

  private async _loadRanking(): Promise<void> {
    if (!this._engine) return;
    this.isLoading = true;
    this.ranking = await this._engine.getTopRanking(10);
    this.isLoading = false;
  }

  private _getMedal(index: number): TemplateResult | string {
    switch (index) {
      case 0:
        return html`<span role="img" aria-label="First position">🥇</span>`;
      case 1:
        return html`<span role="img" aria-label="Second position">🥈</span>`;
      case 2:
        return html`<span role="img" aria-label="Third position">🥉</span>`;
      default:
        return `#${index + 1}`;
    }
  }

  render() {
    return html`
      <section class="ranking-content">
        <header>
          <h1>🏆 Hall of Fame</h1>
          <p>Top 10 highest scores</p>
        </header>

        <div class="table-container">
          ${
            this.isLoading
              ? html`<p class="status-msg">Loading ranking...</p>`
              : this.ranking.length === 0
                ? html`<p class="status-msg">There are no players in the ranking yet.</p>`
                : html`
                    <table>
                      <thead>
                        <tr>
                          <th class="col-pos" scope="col">Pos.</th>
                          <th class="col-user" scope="col">Player</th>
                          <th class="col-score" scope="col">Score</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${this.ranking.map(
                          (player, index) => html`
                            <tr class=${index < 3 ? `top-${index + 1}` : ""}>
                              <td class="col-pos">${this._getMedal(index)}</td>
                              <td class="col-user">${player.username}</td>
                              <td class="col-score">${player.highScore} pts</td>
                            </tr>
                          `,
                        )}
                      </tbody>
                    </table>
                  `
          }
        </div>

        <nav class="actions">
          <app-button @click=${() => navigateTo("/")} variant="secondary"
            >Go back to home ↩️</app-button
          >
        </nav>
      </section>
    `;
  }

  static styles = [
    typographyStyles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        flex: 1;
        width: 100%;
        box-sizing: border-box;
      }

      *,
      *::before,
      *::after {
        box-sizing: border-box;
      }

      .ranking-content {
        display: flex;
        flex-direction: column;
        align-items: center;
        flex: 1;
        width: 100%;
        padding: 2rem 1rem;
        gap: 1.5rem;
        box-sizing: border-box;
        border-inline: 1px solid var(--text);
      }

      header {
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.5rem;
      }

      h1 {
        margin: 0;
      }

      .table-container {
        width: 100%;
        max-width: 800px;
        background-color: var(--bg);
        border: 1px solid var(--text);
        border-radius: 0.5rem;
        overflow: hidden;
      }

      table {
        width: 100%;
        border-collapse: collapse;
        text-align: left;
      }

      th,
      td {
        padding: 0.5rem 0.75rem;
      }

      thead {
        background-color: var(--text);
        color: var(--bg);
        text-transform: uppercase;
      }

      tbody tr {
        border-bottom: 1px solid var(--border, rgba(255, 255, 255, 0.08));
        transition: background-color 0.15s ease;
      }

      tbody tr:hover {
        background-color: rgba(255, 255, 255, 0.05);
      }

      .col-pos {
        width: 60px;
        font-weight: bold;
        text-align: center;
      }

      .col-user {
        font-weight: 500;
        width: 100px;
      }

      .col-score {
        text-align: right;
        font-family: var(--mono);
        font-weight: bold;
      }

      .top-1 {
        background-color: rgba(250, 204, 21, 0.12);
        font-size: 1.05rem;

        .col-pos {
          font-size: 1.5rem;
        }
      }

      .top-2 {
        background-color: rgba(226, 232, 240, 0.08);

        .col-pos {
          font-size: 1.25rem;
        }
      }

      .top-3 {
        background-color: rgba(217, 119, 6, 0.08);

        .col-pos {
          font-size: 1.25rem;
        }
      }

      .status-msg {
        text-align: center;
        padding: 2rem;
        color: var(--text);
      }

      .actions {
        padding-top: 1rem;
      }
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "app-ranking-view": RankingView;
  }
}

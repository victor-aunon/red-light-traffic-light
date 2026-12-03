import { LitElement, html, css } from "lit";
import { customElement, property } from "lit/decorators.js";

export type ButtonVariant = "primary" | "secondary";

@customElement("app-button")
export class ButtonComponent extends LitElement {
  // Delegates focus directly to the native button
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  // Allows being inside a <form>
  static formAssociated = true;
  private _internals = this.attachInternals();

  @property({ type: String, reflect: true })
  variant: ButtonVariant = "primary";

  @property({ type: Boolean, reflect: true })
  disabled = false;

  @property({ type: String })
  type: "button" | "submit" | "reset" = "button";

  private _handleClick() {
    if (this.type === "submit" && this._internals.form) {
      this._internals.form.requestSubmit();
    }
  }

  render() {
    return html`<button
      ?disabled=${this.disabled}
      type=${this.type}
      part="button"
      @click=${() => this._handleClick()}
    >
      <slot></slot>
    </button>`;
  }

  static styles = css`
    :host {
      display: inline-block;
    }

    :host([disabled]) {
      pointer-events: none;
      opacity: 0.5;
    }

    button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.25rem;
      font-family: inherit;
      font-size: 1rem;
      border: none;
      padding: 0.25rem 1rem;
      border-radius: 0.25rem;
      transition:
        background-color,
        scale 0.2s ease;

      &:active {
        scale: 0.9;
      }
    }

    :host([variant="primary"]) button {
      background-color: var(--text-h);
      color: var(--bg);
    }
    :host([variant="primary"]) button:hover {
      background-color: var(--text);
    }

    :host([variant="secondary"]) button {
      background-color: var(--bg);
      color: var(--text);
      border: 1px solid var(--text);
    }
    :host([variant="secondary"]) button:hover {
      background-color: var(--bg-h);
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "app-button": ButtonComponent;
  }
}

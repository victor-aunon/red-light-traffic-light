import { css } from "lit";

export const typographyStyles = css`
  h1,
  h2,
  ::slotted(h1),
  ::slotted(h2) {
    font-family: var(--heading);
    font-weight: 500;
    color: var(--text-h);
  }

  h1,
  ::slotted(h1) {
    font-size: 56px;
    letter-spacing: -1.68px;
    margin: 32px 0;
  }

  h2 {
    font-size: 24px;
    line-height: 118%;
    letter-spacing: -0.24px;
    margin: 0;
  }

  p,
  ::slotted(p) {
    margin: 0;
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
  }
`;

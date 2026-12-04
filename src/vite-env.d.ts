/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_RED_LIGHT_DURATION_MS?: string;
  readonly VITE_INITIAL_GREEN_LIGHT_DURATION_MS?: string;
  readonly VITE_MIN_GREEN_LIGHT_DURATION_MS?: string;
  readonly VITE_SCORE_PENALTY_PER_POINT_MS?: string;
  readonly VITE_RUSH_TIME_MS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

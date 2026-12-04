export interface EnvConfig {
  MODE: string;
  RED_LIGHT_DURATION_MS: number;
  INITIAL_GREEN_LIGHT_DURATION_MS: number;
  MIN_GREEN_LIGHT_DURATION_MS: number;
  SCORE_PENALTY_PER_POINT_MS: number;
  RUSH_TIME_MS: number;
}

export const env: EnvConfig = {
  MODE: import.meta.env?.MODE || "test",
  RED_LIGHT_DURATION_MS: Number(import.meta.env?.VITE_RED_LIGHT_DURATION_MS) || 3000,
  INITIAL_GREEN_LIGHT_DURATION_MS:
    Number(import.meta.env?.VITE_INITIAL_GREEN_LIGHT_DURATION_MS) || 10000,
  MIN_GREEN_LIGHT_DURATION_MS: Number(import.meta.env?.VITE_MIN_GREEN_LIGHT_DURATION_MS) || 2000,
  SCORE_PENALTY_PER_POINT_MS: Number(import.meta.env?.VITE_SCORE_PENALTY_PER_POINT_MS) || 100,
  RUSH_TIME_MS: Number(import.meta.env?.VITE_RUSH_TIME_MS) || 3000,
};

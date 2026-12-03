export const INITIAL_GREEN_LIGHT_DURATION_MS = 10000;
export const MIN_GREEN_LIGHT_DURATION_MS = 2000;
export const SCORE_PENALTY_PER_POINT_MS = 100;
export const GREEN_LIGHT_DURATION_VARIANCE = { MIN: -1500, MAX: 1500 } as const;

export type RandomNumberGenerator = (min: number, max: number) => number;

export function calculateGreenLightDuration(
  score: number,
  generateRandomNumber: RandomNumberGenerator,
  durationConfig: {
    initialGreenLightDurationMs?: number;
    minGreenLightDurationMs?: number;
    scorePenaltyPerPointMs?: number;
  } = {},
): number {
  const baseDuration = Math.max(
    (durationConfig.initialGreenLightDurationMs ?? INITIAL_GREEN_LIGHT_DURATION_MS) -
      score * (durationConfig.scorePenaltyPerPointMs ?? SCORE_PENALTY_PER_POINT_MS),
    durationConfig.minGreenLightDurationMs ?? MIN_GREEN_LIGHT_DURATION_MS,
  );
  const variance = generateRandomNumber(
    GREEN_LIGHT_DURATION_VARIANCE.MIN,
    GREEN_LIGHT_DURATION_VARIANCE.MAX,
  );
  return Math.max(500, baseDuration + variance);
}

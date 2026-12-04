export interface GameConfigPort {
  readonly redLightDurationMs: number;
  readonly initialGreenLightDurationMs: number;
  readonly minGreenLightDurationMs: number;
  readonly scorePenaltyPerPointMs: number;
  readonly rushTimeMs: number;
}

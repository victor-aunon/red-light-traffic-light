export type TrafficLightColor = "RED" | "GREEN";
export type FootStep = "LEFT" | "RIGHT";

export interface ScoreRuleResult {
  readonly scoreDelta: number;
  readonly isReset: boolean;
}

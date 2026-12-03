import type { TrafficLightColor, FootStep, ScoreRuleResult } from "../models";

export function evaluateStep(
  currentColor: TrafficLightColor,
  lastStep: FootStep | null,
  newStep: FootStep,
): ScoreRuleResult {
  // If the traffic light is red, any step results in a score reset
  if (currentColor === "RED") {
    return { scoreDelta: 0, isReset: true };
  }

  // If the last step is the same as the new step, it's a misstep and results in a score reset
  if (lastStep !== null && lastStep === newStep) {
    return { scoreDelta: -1, isReset: false };
  }

  // If the new step is different from the last step, it's a valid step
  return { scoreDelta: 1, isReset: false };
}

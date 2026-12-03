import { describe, it, expect } from "vite-plus/test";
import { evaluateStep } from "./step-evaluator.service";
import type { TrafficLightColor, FootStep } from "../models";

describe("StepEvaluatorService", () => {
  describe("evaluateStep", () => {
    it("should reset the score when the traffic light is RED", () => {
      const result = evaluateStep(
        "RED" as TrafficLightColor,
        "LEFT" as FootStep,
        "RIGHT" as FootStep,
      );

      expect(result).toEqual({ scoreDelta: 0, isReset: true });
    });

    it("should return a penalty (scoreDelta: -1) when the traffic light is GREEN and the same step is repeated", () => {
      const result = evaluateStep(
        "GREEN" as TrafficLightColor,
        "LEFT" as FootStep,
        "LEFT" as FootStep,
      );

      expect(result).toEqual({ scoreDelta: -1, isReset: false });
    });

    it("should return a penalty when the same step is repeated, for another foot", () => {
      const result = evaluateStep(
        "GREEN" as TrafficLightColor,
        "RIGHT" as FootStep,
        "RIGHT" as FootStep,
      );

      expect(result).toEqual({ scoreDelta: -1, isReset: false });
    });

    it("should increase the score (scoreDelta: 1) for a valid alternating step", () => {
      const result = evaluateStep(
        "GREEN" as TrafficLightColor,
        "LEFT" as FootStep,
        "RIGHT" as FootStep,
      );

      expect(result).toEqual({ scoreDelta: 1, isReset: false });
    });

    it("should increase the score for a valid alternating step starting with the other foot", () => {
      const result = evaluateStep(
        "GREEN" as TrafficLightColor,
        "RIGHT" as FootStep,
        "LEFT" as FootStep,
      );

      expect(result).toEqual({ scoreDelta: 1, isReset: false });
    });

    it("should consider the first step valid when lastStep is null", () => {
      const resultLeft = evaluateStep("GREEN" as TrafficLightColor, null, "LEFT" as FootStep);
      expect(resultLeft).toEqual({ scoreDelta: 1, isReset: false });

      const resultRight = evaluateStep("GREEN" as TrafficLightColor, null, "RIGHT" as FootStep);
      expect(resultRight).toEqual({ scoreDelta: 1, isReset: false });
    });
  });
});

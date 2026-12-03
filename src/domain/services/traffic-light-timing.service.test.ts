import { describe, it, expect, vi } from "vite-plus/test";
import {
  calculateGreenLightDuration,
  INITIAL_GREEN_LIGHT_DURATION_MS,
  MIN_GREEN_LIGHT_DURATION_MS,
  SCORE_PENALTY_PER_POINT_MS,
} from "./traffic-light-timing.service";

describe("TrafficLightTimingService", () => {
  describe("calculateGreenLightDuration", () => {
    it("should calculate duration correctly for a score of 0 with 0 variance", () => {
      const mockGenerator = vi.fn().mockReturnValue(0);
      const result = calculateGreenLightDuration(0, mockGenerator);

      expect(result).toBe(INITIAL_GREEN_LIGHT_DURATION_MS); // 10000 + 0
      expect(mockGenerator).toHaveBeenCalledWith(-1500, 1500);
    });

    it("should calculate duration correctly when a positive variance is applied", () => {
      const mockGenerator = vi.fn().mockReturnValue(1000);
      const result = calculateGreenLightDuration(0, mockGenerator);

      expect(result).toBe(INITIAL_GREEN_LIGHT_DURATION_MS + 1000); // 11000
    });

    it("should calculate duration correctly when a negative variance is applied", () => {
      const mockGenerator = vi.fn().mockReturnValue(-1000);
      const result = calculateGreenLightDuration(0, mockGenerator);

      expect(result).toBe(INITIAL_GREEN_LIGHT_DURATION_MS - 1000); // 9000
    });

    it("should reduce the base duration according to the score penalty", () => {
      const mockGenerator = vi.fn().mockReturnValue(0);
      const score = 10;
      const result = calculateGreenLightDuration(score, mockGenerator);

      // Base: 10000 - (10 * 100) = 9000
      const expectedBase = INITIAL_GREEN_LIGHT_DURATION_MS - score * SCORE_PENALTY_PER_POINT_MS;
      expect(result).toBe(expectedBase);
    });

    it("should floor the base duration at MIN_GREEN_LIGHT_DURATION_MS for very high scores", () => {
      const mockGenerator = vi.fn().mockReturnValue(0);
      // High score that would reduce duration below min (e.g. 1000 * 100 = 100000 penalty)
      const score = 1000;
      const result = calculateGreenLightDuration(score, mockGenerator);

      expect(result).toBe(MIN_GREEN_LIGHT_DURATION_MS); // Should cap at 2000
    });

    it("should floor the total duration at 500ms even if variance is extremely negative", () => {
      // Base duration will be MIN_GREEN_LIGHT_DURATION_MS (2000)
      const score = 1000;
      // Force an extreme negative variance that goes past the normal range to test the Math.max(500, ...) safety
      const mockGenerator = vi.fn().mockReturnValue(-2000);

      const result = calculateGreenLightDuration(score, mockGenerator);

      // base = 2000, variance = -2000 => 0. But function ensures a minimum of 500
      expect(result).toBe(500);
    });

    it("should calculate duration correctly when custom durationConfig is provided", () => {
      const mockGenerator = vi.fn().mockReturnValue(0);
      const score = 5;

      const config = {
        initialGreenLightDurationMs: 5000,
        scorePenaltyPerPointMs: 50,
      };

      const result = calculateGreenLightDuration(score, mockGenerator, config);

      // Expected base: 5000 - (5 * 50) = 4750
      expect(result).toBe(4750);
    });

    it("should correctly floor the duration at custom minGreenLightDurationMs", () => {
      const mockGenerator = vi.fn().mockReturnValue(0);
      const score = 100; // Will cause a huge penalty

      const config = {
        initialGreenLightDurationMs: 5000,
        minGreenLightDurationMs: 1000,
        scorePenaltyPerPointMs: 500,
      };

      const result = calculateGreenLightDuration(score, mockGenerator, config);

      // Expected base: Math.max(5000 - (100 * 500), 1000) = Math.max(-45000, 1000) = 1000
      expect(result).toBe(1000);
    });
  });
});

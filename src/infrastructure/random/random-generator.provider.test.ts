import { describe, it, expect, vi, beforeEach, afterEach } from "vite-plus/test";
import { RandomGeneratorProvider } from "./random-generator.provider";

describe("RandomGeneratorProvider", () => {
  let provider: RandomGeneratorProvider;

  beforeEach(() => {
    provider = new RandomGeneratorProvider();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should generate a random number within the given range", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    const result = provider.generateRandomNumber(1, 10);
    // Math.floor(0.5 * (10 - 1 + 1)) + 1 = Math.floor(0.5 * 10) + 1 = 5 + 1 = 6
    expect(result).toBe(6);
  });

  it("should return the minimum value when Math.random is exactly 0", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    const result = provider.generateRandomNumber(1, 10);
    expect(result).toBe(1);
  });

  it("should return the maximum value when Math.random is close to 1", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.99999999);
    const result = provider.generateRandomNumber(1, 10);
    expect(result).toBe(10);
  });

  it("should handle floating point limits by ceiling the min and flooring the max", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.99999999);
    // min = 1.1 -> ceiled to 2
    // max = 10.9 -> floored to 10
    // range: 2 to 10
    const result = provider.generateRandomNumber(1.1, 10.9);
    expect(result).toBe(10);
  });

  it("should throw an error if min is greater than max", () => {
    expect(() => provider.generateRandomNumber(10, 1)).toThrow(
      "Minimum value cannot be greater than maximum value.",
    );
  });
});

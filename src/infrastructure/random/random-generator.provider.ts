import type { RandomGeneratorPort } from "../../application/ports/random-generator.port";

export class RandomGeneratorProvider implements RandomGeneratorPort {
  generateRandomNumber = (min: number, max: number): number => {
    if (min > max) {
      throw new Error("Minimum value cannot be greater than maximum value.");
    }
    const ceiledMin = Math.ceil(min);
    const flooredMax = Math.floor(max);
    return Math.floor(Math.random() * (flooredMax - ceiledMin + 1)) + ceiledMin;
  };
}

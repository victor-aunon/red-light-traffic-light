import type { RandomNumberGenerator } from "../../domain/services/traffic-light-timing.service";

export interface RandomGeneratorPort {
  generateRandomNumber: RandomNumberGenerator;
}

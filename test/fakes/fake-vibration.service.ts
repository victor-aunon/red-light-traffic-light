import type { VibrationServicePort } from "../../src/application/ports/vibration-service.port";

export class FakeVibrationService implements VibrationServicePort {
  public stepVibrationsCount = 0;
  public penaltyVibrationsCount = 0;

  vibrateStep(): void {
    this.stepVibrationsCount++;
  }

  vibratePenalty(): void {
    this.penaltyVibrationsCount++;
  }

  reset(): void {
    this.stepVibrationsCount = 0;
    this.penaltyVibrationsCount = 0;
  }
}

import type { VibrationServicePort } from "../../application/ports/vibration-service.port";

export class NavigatorVibrationService implements VibrationServicePort {
  vibrateStep(): void {
    if ("vibrate" in navigator) {
      navigator.vibrate(40);
    }
  }

  vibratePenalty(): void {
    if ("vibrate" in navigator) {
      navigator.vibrate([80, 40, 400]);
    }
  }
}

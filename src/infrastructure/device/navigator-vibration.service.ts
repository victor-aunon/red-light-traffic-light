import type { VibrationServicePort } from "../../application/ports/vibration-service.port";

export class NavigatorVibrationService implements VibrationServicePort {
  vibrateStep(): void {
    if ("vibrate" in navigator) {
      // 100ms guarantees sufficient electrical pulse to overcome mechanical motor inertia
      navigator.vibrate(100);
    }
  }

  vibratePenalty(): void {
    if ("vibrate" in navigator) {
      // Distinct buzz-pause-long buzz pattern for penalty
      navigator.vibrate([150, 100, 500]);
    }
  }
}

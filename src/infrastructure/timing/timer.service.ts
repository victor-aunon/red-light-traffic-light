import type {
  TimerServicePort,
  CancelTimerFunction,
} from "../../application/ports/timer-service.port";

export class BrowserTimerService implements TimerServicePort {
  startTimer(durationMs: number, callback: () => void): CancelTimerFunction {
    if (durationMs < 0) {
      throw new Error("Duration must be a non-negative number");
    }

    const timerId = window.setTimeout(callback, durationMs);
    return () => window.clearTimeout(timerId);
  }
}

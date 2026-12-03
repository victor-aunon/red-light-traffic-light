import type { TimerServicePort } from "../../src/application/ports/timer-service.port";

export class FakeTimerService implements TimerServicePort {
  private pendingCallbacks: Array<{ id: number; callback: () => void }> = [];
  private nextId = 1;

  startTimer(_durationMs: number, onTimeout: () => void): () => void {
    const id = this.nextId++;
    this.pendingCallbacks.push({ id, callback: onTimeout });

    return () => {
      this.pendingCallbacks = this.pendingCallbacks.filter((entry) => entry.id !== id);
    };
  }

  public triggerNextTimer(): void {
    const next = this.pendingCallbacks.shift();
    if (next) {
      next.callback();
    }
  }

  public get pendingTimersCount(): number {
    return this.pendingCallbacks.length;
  }
}

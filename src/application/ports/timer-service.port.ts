export interface TimerServicePort {
  startTimer(durationMs: number, callback: () => void): () => void;
}

export type CancelTimerFunction = () => void;

export interface AudioServicePort {
  grantPermission(): Promise<void>;
  play(): Promise<void>;
  pause(): void;
  stop(): void;
  setPlaybackRate(rate: number): void;
}

import type { AudioServicePort } from "../../src/application/ports/audio-service.port";

export class FakeAudioService implements AudioServicePort {
  public isPlaying = false;
  public currentRate = 1.0;
  public isGranted = false;

  async grantPermission(): Promise<void> {
    this.isGranted = true;
  }

  async play(): Promise<void> {
    this.isPlaying = true;
  }

  pause(): void {
    this.isPlaying = false;
  }

  stop(): void {
    this.isPlaying = false;
    this.currentRate = 1.0;
  }

  setPlaybackRate(rate: number): void {
    this.currentRate = rate;
  }
}

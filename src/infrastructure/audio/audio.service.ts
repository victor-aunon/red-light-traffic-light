import type { AudioServicePort } from "../../application/ports/audio-service.port";

export class AudioService implements AudioServicePort {
  private audio: HTMLAudioElement;
  private isGranted = false;

  constructor(soundUrl: string) {
    this.audio = new Audio(soundUrl);
    this.audio.loop = true;
    this.audio.preload = "auto";
  }

  async grantPermission(): Promise<void> {
    if (this.isGranted) return;

    try {
      await this.audio.play();
      this.audio.pause();
      this.audio.currentTime = 0;
      this.isGranted = true;
    } catch (error) {
      console.error("Error granting audio permission:", error);
    }
  }

  async play(): Promise<void> {
    try {
      await this.audio.play();
    } catch (error) {
      console.error("Error playing audio:", error);
    }
  }

  pause(): void {
    this.audio.pause();
  }

  stop(): void {
    this.audio.pause();
    this.audio.currentTime = 0;
    this.audio.playbackRate = 1;
  }

  setPlaybackRate(rate: number): void {
    this.audio.playbackRate = rate;
  }
}

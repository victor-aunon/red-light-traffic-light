import { describe, it, expect, vi, beforeEach, afterEach } from "vite-plus/test";
import { AudioService } from "./audio.service";

describe("AudioService", () => {
  let audioService: AudioService;
  let mockAudioInstance: any;

  beforeEach(() => {
    // Create a mock audio instance that we will return from the stubbed Audio constructor
    mockAudioInstance = {
      play: vi.fn().mockResolvedValue(undefined),
      pause: vi.fn(),
      loop: false,
      currentTime: 0,
      playbackRate: 1,
    };

    // Stub the global Audio object using a class so it can be instantiated with `new`
    class MockAudio {
      constructor(url: string) {
        mockAudioInstance.src = url;
        return mockAudioInstance;
      }
    }
    vi.stubGlobal("Audio", MockAudio);

    // Spy on console.error to prevent it from printing during tests and allow assertions
    vi.spyOn(console, "error").mockImplementation(() => {});

    audioService = new AudioService("test-sound.mp3");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("should initialize with the correct sound URL and loop set to true", () => {
    expect(mockAudioInstance.src).toBe("test-sound.mp3");
    expect(mockAudioInstance.loop).toBe(true);
  });

  describe("play", () => {
    it("should call play on the audio element", async () => {
      await audioService.play();
      expect(mockAudioInstance.play).toHaveBeenCalled();
    });

    it("should log an error if play fails", async () => {
      const error = new Error("Play failed");
      mockAudioInstance.play.mockRejectedValueOnce(error);

      await audioService.play();

      expect(mockAudioInstance.play).toHaveBeenCalled();
      expect(console.error).toHaveBeenCalledWith("Error playing audio:", error);
    });
  });

  describe("pause", () => {
    it("should call pause on the audio element", () => {
      audioService.pause();
      expect(mockAudioInstance.pause).toHaveBeenCalled();
    });
  });

  describe("stop", () => {
    it("should pause, reset time, and reset playback rate", () => {
      audioService.setPlaybackRate(2.0); // Set to non-default first
      mockAudioInstance.currentTime = 50;

      audioService.stop();

      expect(mockAudioInstance.pause).toHaveBeenCalled();
      expect(mockAudioInstance.currentTime).toBe(0);
      expect(mockAudioInstance.playbackRate).toBe(1);
    });
  });

  describe("setPlaybackRate", () => {
    it("should set the playback rate on the audio element", () => {
      audioService.setPlaybackRate(1.5);
      expect(mockAudioInstance.playbackRate).toBe(1.5);
    });
  });
});

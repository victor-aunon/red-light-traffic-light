import { describe, it, expect, vi, beforeEach, afterEach } from "vite-plus/test";
import { GameEngine } from "./game-engine";
import { Player } from "../domain/entities/player.entity";
import type { PlayerRepository } from "../domain/ports/player-repository.port";
import type { RandomGeneratorPort } from "./ports/random-generator.port";
import type { GameConfigPort } from "./ports/game-config.port";
import { FakeTimerService } from "../../test/fakes/fake-timer.service";
import { FakeAudioService } from "../../test/fakes/fake-audio.service";
import { FakeVibrationService } from "../../test/fakes/fake-vibration.service";

describe("GameEngine", () => {
  let gameEngine: GameEngine;
  let playerRepositoryMock: PlayerRepository;
  let randomGeneratorMock: RandomGeneratorPort;
  let fakeTimer: FakeTimerService;
  let fakeAudio: FakeAudioService;
  let fakeVibration: FakeVibrationService;
  let configMock: GameConfigPort;

  beforeEach(() => {
    playerRepositoryMock = {
      findByUsername: vi.fn(),
      save: vi.fn(),
      getAll: vi.fn().mockResolvedValue([]),
      setActiveUser: vi.fn(),
      resetActiveUser: vi.fn(),
      getActiveUser: vi.fn(),
    };

    randomGeneratorMock = {
      generateRandomNumber: vi.fn().mockReturnValue(0),
    };

    fakeTimer = new FakeTimerService();
    fakeAudio = new FakeAudioService();
    fakeVibration = new FakeVibrationService();

    configMock = {
      redLightDurationMs: 3000,
      initialGreenLightDurationMs: 10000,
      minGreenLightDurationMs: 2000,
      scorePenaltyPerPointMs: 100,
      rushTimeMs: 2000,
    } as any;

    gameEngine = new GameEngine(
      playerRepositoryMock,
      randomGeneratorMock,
      fakeTimer,
      fakeAudio,
      fakeVibration,
      configMock,
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("startGame", () => {
    it("should start the game and create a new player if they don't exist", async () => {
      vi.mocked(playerRepositoryMock.findByUsername).mockResolvedValue(null);

      await gameEngine.startGame("NewPlayer");

      expect(playerRepositoryMock.findByUsername).toHaveBeenCalledWith("NewPlayer");
      expect(playerRepositoryMock.save).toHaveBeenCalled();
      expect(playerRepositoryMock.setActiveUser).toHaveBeenCalledWith("NewPlayer");

      const snapshot = gameEngine.getSnapshot();
      expect(snapshot.status).toBe("IN_PROGRESS");
      expect(snapshot.player?.username).toBe("NewPlayer");
      expect(snapshot.lightColor).toBe("RED");

      // Should have started the red light timer and paused audio
      expect(fakeTimer.pendingTimersCount).toBe(1);
      expect(fakeAudio.isPlaying).toBe(false);
    });

    it("should start the game with an existing player", async () => {
      const existingPlayer = new Player("ExistingPlayer", 10, 20);
      vi.mocked(playerRepositoryMock.findByUsername).mockResolvedValue(existingPlayer);

      await gameEngine.startGame("ExistingPlayer");

      expect(playerRepositoryMock.findByUsername).toHaveBeenCalledWith("ExistingPlayer");
      expect(playerRepositoryMock.setActiveUser).toHaveBeenCalledWith("ExistingPlayer");

      const snapshot = gameEngine.getSnapshot();
      expect(snapshot.status).toBe("IN_PROGRESS");
      expect(snapshot.player?.username).toBe("ExistingPlayer");
      expect(snapshot.player?.score).toBe(10);
      expect(snapshot.lightColor).toBe("RED");
    });

    it("should throw an error if the game is already in progress", async () => {
      vi.mocked(playerRepositoryMock.findByUsername).mockResolvedValue(new Player("Player"));
      await gameEngine.startGame("Player");

      await expect(gameEngine.startGame("AnotherPlayer")).rejects.toThrow(
        "Game is already in progress",
      );
    });
  });

  describe("restoreSession", () => {
    it("should return true if game is already in progress", async () => {
      vi.mocked(playerRepositoryMock.findByUsername).mockResolvedValue(new Player("Player"));
      await gameEngine.startGame("Player");

      const result = await gameEngine.restoreSession();

      expect(result).toBe(true);
      expect(playerRepositoryMock.getActiveUser).not.toHaveBeenCalled();
    });

    it("should return false if there is no active user", async () => {
      vi.mocked(playerRepositoryMock.getActiveUser).mockResolvedValue(null);

      const result = await gameEngine.restoreSession();

      expect(result).toBe(false);
      expect(playerRepositoryMock.findByUsername).not.toHaveBeenCalled();
    });

    it("should return false and reset active user if the active user is not found in repository", async () => {
      vi.mocked(playerRepositoryMock.getActiveUser).mockResolvedValue("GhostPlayer");
      vi.mocked(playerRepositoryMock.findByUsername).mockResolvedValue(null);

      const result = await gameEngine.restoreSession();

      expect(result).toBe(false);
      expect(playerRepositoryMock.findByUsername).toHaveBeenCalledWith("GhostPlayer");
      expect(playerRepositoryMock.resetActiveUser).toHaveBeenCalled();
    });

    it("should restore the session, set player and start the red light", async () => {
      const existingPlayer = new Player("ReturningPlayer", 15, 25);
      vi.mocked(playerRepositoryMock.getActiveUser).mockResolvedValue("ReturningPlayer");
      vi.mocked(playerRepositoryMock.findByUsername).mockResolvedValue(existingPlayer);

      const result = await gameEngine.restoreSession();

      expect(result).toBe(true);
      const snapshot = gameEngine.getSnapshot();
      expect(snapshot.status).toBe("IN_PROGRESS");
      expect(snapshot.player?.username).toBe("ReturningPlayer");
      expect(snapshot.lightColor).toBe("RED");
      expect(fakeTimer.pendingTimersCount).toBe(1);
      expect(fakeAudio.isPlaying).toBe(false);
    });
  });

  describe("advanceStep", () => {
    it("should throw an error if the game is not in progress", () => {
      expect(() => gameEngine.advanceStep("LEFT")).toThrow("Game is not in progress");
    });

    it("should process a step and reset score if light is RED", async () => {
      const player = new Player("Player", 5, 5);
      vi.mocked(playerRepositoryMock.findByUsername).mockResolvedValue(player);
      await gameEngine.startGame("Player");
      // The light starts as RED

      const result = gameEngine.advanceStep("LEFT");

      expect(result).toEqual({ scoreDelta: 0, isReset: true });
      expect(fakeVibration.penaltyVibrationsCount).toBe(1);
      expect(fakeVibration.stepVibrationsCount).toBe(0);
      const snapshot = gameEngine.getSnapshot();
      expect(snapshot.player?.score).toBe(0); // RED light resets score
      expect(snapshot.lastStep).toBeNull();
      expect(playerRepositoryMock.save).toHaveBeenCalledWith(snapshot.player);
    });

    it("should increase score when light is GREEN and steps are alternating", async () => {
      const player = new Player("Player", 5, 5);
      vi.mocked(playerRepositoryMock.findByUsername).mockResolvedValue(player);
      await gameEngine.startGame("Player");

      // We manually trigger the timer callback to turn the light green for testing
      fakeTimer.triggerNextTimer(); // enterGreenLight()

      let snapshot = gameEngine.getSnapshot();
      expect(snapshot.lightColor).toBe("GREEN");

      const result1 = gameEngine.advanceStep("LEFT");
      expect(result1).toEqual({ scoreDelta: 1, isReset: false });
      expect(fakeVibration.stepVibrationsCount).toBe(1);
      snapshot = gameEngine.getSnapshot();
      expect(snapshot.player?.score).toBe(6);
      expect(snapshot.lastStep).toBe("LEFT");

      const result2 = gameEngine.advanceStep("RIGHT");
      expect(result2).toEqual({ scoreDelta: 1, isReset: false });
      expect(fakeVibration.stepVibrationsCount).toBe(2);
      expect(fakeVibration.penaltyVibrationsCount).toBe(0);
      snapshot = gameEngine.getSnapshot();
      expect(snapshot.player?.score).toBe(7);
      expect(snapshot.lastStep).toBe("RIGHT");
    });

    it("should decrease score when light is GREEN and steps are repeated", async () => {
      const player = new Player("Player", 5, 5);
      vi.mocked(playerRepositoryMock.findByUsername).mockResolvedValue(player);
      await gameEngine.startGame("Player");

      fakeTimer.triggerNextTimer(); // enterGreenLight()

      gameEngine.advanceStep("LEFT");
      const result = gameEngine.advanceStep("LEFT"); // Consecutive same step

      expect(result).toEqual({ scoreDelta: -1, isReset: false });
      expect(fakeVibration.stepVibrationsCount).toBe(2);
      expect(fakeVibration.penaltyVibrationsCount).toBe(0);
      const snapshot = gameEngine.getSnapshot();
      expect(snapshot.player?.score).toBe(5);
      expect(snapshot.lastStep).toBe("LEFT");
    });
  });

  describe("audio and timer logic (GREEN/RED states)", () => {
    it("should play audio and increase playback rate when entering green light", async () => {
      vi.mocked(playerRepositoryMock.findByUsername).mockResolvedValue(new Player("Player"));
      await gameEngine.startGame("Player");

      expect(fakeAudio.isPlaying).toBe(false); // Initially RED

      // Enter Green Light
      fakeTimer.triggerNextTimer();

      expect(fakeAudio.isPlaying).toBe(true);
      expect(fakeAudio.currentRate).toBe(1.0);

      // Trigger the speed up timer (rush time)
      fakeTimer.triggerNextTimer();

      expect(fakeAudio.currentRate).toBe(1.5);

      // Trigger end of green light -> RED
      fakeTimer.triggerNextTimer();

      expect(fakeAudio.isPlaying).toBe(false);
      expect(gameEngine.getSnapshot().lightColor).toBe("RED");
    });
  });

  describe("lifecycle and timers", () => {
    it("should cancel timers, stop audio and change state to IDLE on stopGame", async () => {
      vi.mocked(playerRepositoryMock.findByUsername).mockResolvedValue(new Player("Player"));

      await gameEngine.startGame("Player");
      expect(fakeTimer.pendingTimersCount).toBe(1);

      gameEngine.stopGame();

      expect(fakeTimer.pendingTimersCount).toBe(0);
      expect(fakeAudio.isPlaying).toBe(false);
      expect(fakeAudio.currentRate).toBe(1.0); // verify stop was called
      const snapshot = gameEngine.getSnapshot();
      expect(snapshot.status).toBe("IDLE");
    });
  });

  describe("grantAudioPermission", () => {
    it("should delegate to audioService", async () => {
      await gameEngine.grantAudioPermission();
      expect(fakeAudio.isGranted).toBe(true);
    });
  });

  describe("subscribe", () => {
    it("should notify listeners immediately on subscription and on state changes", async () => {
      const listener = vi.fn();
      const unsubscribe = gameEngine.subscribe(listener);

      expect(listener).toHaveBeenCalledTimes(1);
      expect(listener.mock.calls[0][0].status).toBe("IDLE");

      vi.mocked(playerRepositoryMock.findByUsername).mockResolvedValue(new Player("Player"));

      // startGame calls enterRedLight which calls notify
      await gameEngine.startGame("Player");

      // Check that notify was called
      expect(listener.mock.calls[1][0].status).toBe("IN_PROGRESS");
      expect(listener.mock.calls[1][0].lightColor).toBe("RED");

      unsubscribe();
      gameEngine.advanceStep("LEFT");
      // Advance step usually notifies, but we unsubscribed, so we shouldn't get more than the ones already fired
      // startGame emits 1 time due to enterRedLight
      // Total calls = 2
      expect(listener).toHaveBeenCalledTimes(2);
    });
  });

  describe("getTopRanking", () => {
    it("should return players sorted by highScore descending and limited by default to 10", async () => {
      const players = [
        new Player("P1", 5, 10),
        new Player("P2", 0, 50),
        new Player("P3", 2, 30),
        new Player("P4", 0, 5),
        new Player("P5", 0, 25),
        new Player("P6", 0, 15),
        new Player("P7", 0, 45),
        new Player("P8", 0, 55),
        new Player("P9", 0, 2),
        new Player("P10", 0, 60),
        new Player("P11", 0, 1),
        new Player("P12", 0, 70),
      ];

      vi.mocked(playerRepositoryMock.getAll).mockResolvedValue(players);

      const topRanking = await gameEngine.getTopRanking();

      expect(playerRepositoryMock.getAll).toHaveBeenCalled();
      expect(topRanking).toHaveLength(10);
      expect(topRanking.map((p) => p.username)).toEqual([
        "P12", // 70
        "P10", // 60
        "P8", // 55
        "P2", // 50
        "P7", // 45
        "P3", // 30
        "P5", // 25
        "P6", // 15
        "P1", // 10
        "P4", // 5
      ]);
    });

    it("should respect custom limit if provided", async () => {
      const players = [new Player("P1", 0, 10), new Player("P2", 0, 50), new Player("P3", 0, 30)];

      vi.mocked(playerRepositoryMock.getAll).mockResolvedValue(players);

      const top3 = await gameEngine.getTopRanking(2);

      expect(top3).toHaveLength(2);
      expect(top3.map((p) => p.username)).toEqual(["P2", "P3"]);
    });

    it("should return empty array if no players exist", async () => {
      vi.mocked(playerRepositoryMock.getAll).mockResolvedValue([]);

      const result = await gameEngine.getTopRanking();

      expect(result).toEqual([]);
    });
  });
});

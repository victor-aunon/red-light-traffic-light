import { Player } from "../domain/entities/player.entity";
// evaluateStep is a pure domain function, so it can be imported and used directly in the GameEngine without needing to be a service or port.
import { evaluateStep } from "../domain/services/step-evaluator.service";
import { calculateGreenLightDuration } from "../domain/services/traffic-light-timing.service";
import type { PlayerRepository } from "../domain/ports/player-repository.port";
import type { RandomGeneratorPort } from "./ports/random-generator.port";
import type { TimerServicePort } from "./ports/timer-service.port";
import type { AudioServicePort } from "./ports/audio-service.port";
import type { VibrationServicePort } from "./ports/vibration-service.port";
import type { GameConfigPort } from "./ports/game-config.port";
import type { TrafficLightColor, FootStep, ScoreRuleResult } from "../domain/models";

export type GameStatus = "IDLE" | "IN_PROGRESS";

export interface GameSnapshot {
  readonly status: GameStatus;
  readonly player: Player | null;
  readonly lightColor: TrafficLightColor;
  readonly lastStep: FootStep | null;
}

export class GameEngine {
  private _status: GameStatus = "IDLE";
  private _lightColor: TrafficLightColor = "RED";
  private _lastStep: FootStep | null = null;
  private _player: Player | null = null;
  private _cancelCurrentTimer: (() => void) | null = null;
  private _cancelSpeedTimer: (() => void) | null = null;
  private _listeners: Set<(state: GameSnapshot) => void> = new Set();

  constructor(
    private readonly playerRepository: PlayerRepository,
    private readonly randomGenerator: RandomGeneratorPort,
    private readonly timerService: TimerServicePort,
    private readonly audioService: AudioServicePort,
    private readonly vibrationService: VibrationServicePort,
    private readonly config: GameConfigPort,
  ) {}

  private validateGameInProgress(): void {
    if (this._status !== "IN_PROGRESS") {
      throw new Error("Game is not in progress");
    }
  }

  private validateGameNotInProgress(): void {
    if (this._status === "IN_PROGRESS") {
      throw new Error("Game is already in progress");
    }
  }

  private getPlayer(): Player {
    if (!this._player) {
      throw new Error("Player is not set");
    }
    return this._player;
  }

  public subscribe(listener: (state: GameSnapshot) => void): () => void {
    this._listeners.add(listener);
    listener(this.getSnapshot());

    return () => this._listeners.delete(listener);
  }

  public async startGame(username: string): Promise<void> {
    this.validateGameNotInProgress();

    let player = await this.playerRepository.findByUsername(username);
    if (!player) {
      player = new Player(username);
      await this.playerRepository.save(player);
    }
    await this.playerRepository.setActiveUser(username);

    this._player = player;
    this._status = "IN_PROGRESS";
    this._lastStep = null;
    // Traffic light starts with RED, so we set it and enter the red light phase
    this._lightColor = "RED";
    this.enterRedLight();
  }

  public advanceStep(step: FootStep): ScoreRuleResult {
    this.validateGameInProgress();
    const player = this.getPlayer();

    const result = evaluateStep(this._lightColor, this._lastStep, step);
    if (result.isReset) {
      this.vibrationService.vibratePenalty();
      player.resetScore();
      this._lastStep = null;
    } else {
      this.vibrationService.vibrateStep();
      player.updateScore(result.scoreDelta);
      this._lastStep = step;
    }

    void this.playerRepository.save(player);
    this.notify();

    return result;
  }

  public enterRedLight(): void {
    this.validateGameInProgress();
    if (this._cancelSpeedTimer) this._cancelSpeedTimer();

    this.audioService.pause();
    this._lightColor = "RED";
    this.notify();

    this._cancelCurrentTimer = this.timerService.startTimer(this.config.redLightDurationMs, () => {
      this.enterGreenLight();
    });
  }

  private enterGreenLight(): void {
    this.validateGameInProgress();

    this._lightColor = "GREEN";
    this.notify();

    const greenLightDurationMs = calculateGreenLightDuration(
      this.getPlayer().score,
      this.randomGenerator.generateRandomNumber,
      {
        initialGreenLightDurationMs: this.config.initialGreenLightDurationMs,
        minGreenLightDurationMs: this.config.minGreenLightDurationMs,
        scorePenaltyPerPointMs: this.config.scorePenaltyPerPointMs,
      },
    );

    this.audioService.setPlaybackRate(1.0);
    void this.audioService.play();

    const rushTimeVarianceMs = this.randomGenerator.generateRandomNumber(-500, 500);
    const rushTimeMs = Math.max(
      0,
      greenLightDurationMs - this.config.rushTimeMs + rushTimeVarianceMs,
    );
    this._cancelSpeedTimer = this.timerService.startTimer(rushTimeMs, () => {
      this.audioService.setPlaybackRate(1.5);
    });

    this._cancelCurrentTimer = this.timerService.startTimer(greenLightDurationMs, () => {
      this.enterRedLight();
    });
  }

  public stopGame(): void {
    if (this._cancelCurrentTimer) this._cancelCurrentTimer();
    if (this._cancelSpeedTimer) this._cancelSpeedTimer();
    this.audioService.stop();
    this._status = "IDLE";
    this.notify();
  }

  public async restoreSession(): Promise<boolean> {
    if (this._status === "IN_PROGRESS") {
      return true;
    }
    const username = await this.playerRepository.getActiveUser();
    if (!username) {
      return false;
    }
    const player = await this.playerRepository.findByUsername(username);
    if (!player) {
      await this.playerRepository.resetActiveUser();
      return false;
    }

    this._player = player;
    this._status = "IN_PROGRESS";
    this._lastStep = null;
    this._lightColor = "RED";
    this.enterRedLight();
    return true;
  }

  public async getTopRanking(limit: number = 10): Promise<Player[]> {
    const allPlayers = await this.playerRepository.getAll();
    return allPlayers
      .slice()
      .sort((a, b) => b.highScore - a.highScore)
      .slice(0, limit);
  }

  public async grantAudioPermission(): Promise<void> {
    await this.audioService.grantPermission();
  }

  private notify(): void {
    const snapshot = this.getSnapshot();
    this._listeners.forEach((listener) => listener(snapshot));
  }

  public getSnapshot(): GameSnapshot {
    return {
      status: this._status,
      player: this._player,
      lightColor: this._lightColor,
      lastStep: this._lastStep,
    };
  }
}

import { LocalStoragePlayerRepository } from "./infrastructure/storage/local-storage-player.repository";
import { RandomGeneratorProvider } from "./infrastructure/random/random-generator.provider";
import { BrowserTimerService } from "./infrastructure/timing/timer.service";
import { AudioService } from "./infrastructure/audio/audio.service";
import { NavigatorVibrationService } from "./infrastructure/device/navigator-vibration.service";
import { GameEngine } from "./application/game-engine";
import { env } from "./config/env";

export const gameEngineInstance = new GameEngine(
  new LocalStoragePlayerRepository(),
  new RandomGeneratorProvider(),
  new BrowserTimerService(),
  new AudioService("/audio.mp3"),
  new NavigatorVibrationService(),
  {
    redLightDurationMs: env.RED_LIGHT_DURATION_MS,
    initialGreenLightDurationMs: env.INITIAL_GREEN_LIGHT_DURATION_MS,
    minGreenLightDurationMs: env.MIN_GREEN_LIGHT_DURATION_MS,
    scorePenaltyPerPointMs: env.SCORE_PENALTY_PER_POINT_MS,
    rushTimeMs: env.RUSH_TIME_MS,
  },
);

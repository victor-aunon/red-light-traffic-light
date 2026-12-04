import type { ReactiveController, ReactiveControllerHost } from "lit";
import type { GameEngine, GameSnapshot } from "../../application/game-engine";
import type { FootStep } from "../../domain/models";

export class GameController implements ReactiveController {
  private unsubscribe?: () => void;
  public state!: GameSnapshot;

  constructor(
    private host: ReactiveControllerHost,
    private gameEngine: GameEngine,
  ) {
    // Register the controller with the host component
    this.host.addController(this);
    this.state = this.gameEngine.getSnapshot();
  }

  // Called when the host component is connected to the DOM
  hostConnected(): void {
    this.unsubscribe = this.gameEngine.subscribe((state) => {
      this.state = state;
      this.host.requestUpdate();
    });
  }

  // Called when the host component is disconnected from the DOM
  hostDisconnected(): void {
    if (this.unsubscribe) this.unsubscribe();
    this.gameEngine.stopGame();
  }

  // Called on the host component's update cycle
  step(step: FootStep) {
    return this.gameEngine.advanceStep(step);
  }

  // Called to stop the game
  stopGame(): void {
    this.gameEngine.stopGame();
  }

  // Called to restore the game session
  async restoreSession(): Promise<boolean> {
    return this.gameEngine.restoreSession();
  }
}

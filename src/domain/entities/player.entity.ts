export class Player {
  constructor(
    public readonly username: string,
    private _score: number = 0,
    private _highScore: number = 0,
  ) {
    if (!username || username.trim().length === 0) {
      throw new Error("Username cannot be empty");
    }
  }

  get score(): number {
    return this._score;
  }

  get highScore(): number {
    return this._highScore;
  }

  updateScore(scoreDelta: number): void {
    this._score = Math.max(0, this._score + scoreDelta);
    if (this._score > this._highScore) {
      this._highScore = this._score;
    }
  }

  resetScore(): void {
    this._score = 0;
  }
}

import { Player } from "../../domain/entities/player.entity";
import type { PlayerRepository } from "../../domain/ports/player-repository.port";

export class LocalStoragePlayerRepository implements PlayerRepository {
  private readonly STORAGE_KEY = "traffic-light-game-players";

  private normalizeUsername(username: string): string {
    return username.trim().toLowerCase();
  }

  async findByUsername(username: string): Promise<Player | null> {
    const data = await this.getAll();
    if (!data) return null;

    const normalizedUsername = this.normalizeUsername(username);
    const raw = data.find((p) => this.normalizeUsername(p.username) === normalizedUsername);
    return raw ?? null;
  }

  async save(player: Player): Promise<void> {
    const players = await this.getAll();
    const normalizedUsername = this.normalizeUsername(player.username);
    const updatedPlayers = players.filter(
      (p) => this.normalizeUsername(p.username) !== normalizedUsername,
    );
    updatedPlayers.push(player);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedPlayers));
  }

  async getAll(): Promise<Player[]> {
    const data = localStorage.getItem(this.STORAGE_KEY);
    const playersData = data ? JSON.parse(data) : [];
    return playersData.map(
      (p: any) => new Player(p.username, p.score ?? p._score, p.highScore ?? p._highScore),
    );
  }

  async setActiveUser(username: string): Promise<void> {
    localStorage.setItem("activeUser", username);
  }

  async getActiveUser(): Promise<string | null> {
    return localStorage.getItem("activeUser");
  }

  async resetActiveUser(): Promise<void> {
    localStorage.removeItem("activeUser");
  }
}

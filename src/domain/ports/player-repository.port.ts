import { Player } from "../entities/player.entity";

export interface PlayerRepository {
  findByUsername(username: string): Promise<Player | null>;
  save(player: Player): Promise<void>;
  getAll(): Promise<Player[]>;
  setActiveUser(username: string): Promise<void>;
  getActiveUser(): Promise<string | null>;
  resetActiveUser(): Promise<void>;
}

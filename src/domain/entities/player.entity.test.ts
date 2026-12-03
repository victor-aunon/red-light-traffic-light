import { describe, it, expect } from "vite-plus/test";
import { Player } from "./player.entity";

describe("Player", () => {
  describe("constructor", () => {
    it("should create a player with a valid username and default scores", () => {
      const player = new Player("Player1");
      expect(player.username).toBe("Player1");
      expect(player.score).toBe(0);
      expect(player.highScore).toBe(0);
    });

    it("should create a player with provided initial scores", () => {
      const player = new Player("Player2", 10, 20);
      expect(player.username).toBe("Player2");
      expect(player.score).toBe(10);
      expect(player.highScore).toBe(20);
    });

    it("should throw an error if username is empty", () => {
      expect(() => new Player("")).toThrow("Username cannot be empty");
    });

    it("should throw an error if username contains only whitespaces", () => {
      expect(() => new Player("   ")).toThrow("Username cannot be empty");
    });
  });

  describe("updateScore", () => {
    it("should increase the score when given a positive delta", () => {
      const player = new Player("Player1");
      player.updateScore(5);
      expect(player.score).toBe(5);
    });

    it("should update the high score when the new score exceeds the current high score", () => {
      const player = new Player("Player1");
      player.updateScore(10);
      expect(player.score).toBe(10);
      expect(player.highScore).toBe(10);

      player.updateScore(5);
      expect(player.score).toBe(15);
      expect(player.highScore).toBe(15);
    });

    it("should decrease the score when given a negative delta", () => {
      const player = new Player("Player1", 10, 10);
      player.updateScore(-3);
      expect(player.score).toBe(7);
      // High score should remain unchanged
      expect(player.highScore).toBe(10);
    });

    it("should not decrease the score below 0", () => {
      const player = new Player("Player1", 5, 5);
      player.updateScore(-10);
      expect(player.score).toBe(0);
      // High score should remain unchanged
      expect(player.highScore).toBe(5);
    });
  });

  describe("resetScore", () => {
    it("should set the score to 0 but keep the high score", () => {
      const player = new Player("Player1", 10, 20);
      player.resetScore();
      expect(player.score).toBe(0);
      expect(player.highScore).toBe(20);
    });
  });
});

import { describe, it, expect, vi, beforeEach, afterEach } from "vite-plus/test";
import { BrowserTimerService } from "./timer.service";

describe("BrowserTimerService", () => {
  let timerService: BrowserTimerService;

  beforeEach(() => {
    vi.useFakeTimers();
    // Vitest's useFakeTimers automatically mocks global.setTimeout in Node
    // We point window.setTimeout to the globalThis.setTimeout so it gets caught by fake timers
    vi.stubGlobal("window", {
      setTimeout: globalThis.setTimeout,
      clearTimeout: globalThis.clearTimeout,
    });
    timerService = new BrowserTimerService();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.clearAllTimers();
  });

  describe("startTimer", () => {
    it("should execute the callback after the specified duration", () => {
      const callback = vi.fn();

      timerService.startTimer(1000, callback);

      expect(callback).not.toHaveBeenCalled();

      // Advance time by 500ms
      vi.advanceTimersByTime(500);
      expect(callback).not.toHaveBeenCalled();

      // Advance time by another 500ms
      vi.advanceTimersByTime(500);
      expect(callback).toHaveBeenCalledTimes(1);
    });

    it("should not execute the callback if the timer is cancelled", () => {
      const callback = vi.fn();

      const cancel = timerService.startTimer(1000, callback);

      // Advance half the time
      vi.advanceTimersByTime(500);

      // Cancel the timer
      cancel();

      // Advance past the original duration
      vi.advanceTimersByTime(1000);

      expect(callback).not.toHaveBeenCalled();
    });

    it("should throw an error if the duration is negative", () => {
      const callback = vi.fn();

      expect(() => timerService.startTimer(-100, callback)).toThrow(
        "Duration must be a non-negative number",
      );

      expect(callback).not.toHaveBeenCalled();
    });
  });
});

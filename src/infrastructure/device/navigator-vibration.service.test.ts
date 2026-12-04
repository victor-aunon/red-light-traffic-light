import { describe, it, expect, vi, beforeEach, afterEach } from "vite-plus/test";
import { NavigatorVibrationService } from "./navigator-vibration.service";

describe("NavigatorVibrationService", () => {
  let service: NavigatorVibrationService;
  let mockVibrate: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    service = new NavigatorVibrationService();
    mockVibrate = vi.fn().mockReturnValue(true);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe("when navigator.vibrate is supported", () => {
    beforeEach(() => {
      vi.stubGlobal("navigator", {
        vibrate: mockVibrate,
      });
    });

    it("should trigger a 100ms vibration for step", () => {
      service.vibrateStep();
      expect(mockVibrate).toHaveBeenCalledWith(100);
    });

    it("should trigger a pattern vibration for penalty", () => {
      service.vibratePenalty();
      expect(mockVibrate).toHaveBeenCalledWith([150, 100, 500]);
    });
  });

  describe("when navigator.vibrate is NOT supported (e.g. iOS or desktop)", () => {
    beforeEach(() => {
      vi.stubGlobal("navigator", {});
    });

    it("should not throw error on vibrateStep", () => {
      expect(() => service.vibrateStep()).not.toThrow();
      expect(mockVibrate).not.toHaveBeenCalled();
    });

    it("should not throw error on vibratePenalty", () => {
      expect(() => service.vibratePenalty()).not.toThrow();
      expect(mockVibrate).not.toHaveBeenCalled();
    });
  });
});

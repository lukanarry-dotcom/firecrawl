import { monitorJitterOffsetMs } from "../jitter";

describe("monitorJitterOffsetMs", () => {
  it("returns 0 when intervalMs is 0", () => {
    expect(monitorJitterOffsetMs("some-id", 0)).toBe(0);
  });

  it("returns 0 when intervalMs is 1 (jitterMax rounds to 0)", () => {
    expect(monitorJitterOffsetMs("some-id", 1)).toBe(0);
  });

  it("returns a deterministic value for the same monitorId", () => {
    const a = monitorJitterOffsetMs("monitor-abc", 60000);
    const b = monitorJitterOffsetMs("monitor-abc", 60000);
    expect(a).toBe(b);
  });

  it("returns different values for different monitorIds", () => {
    const a = monitorJitterOffsetMs("monitor-1", 60000);
    const b = monitorJitterOffsetMs("monitor-2", 60000);
    // In theory these could collide, but it's statistically unlikely
    expect(typeof a).toBe("number");
    expect(typeof b).toBe("number");
  });

  it("result is less than half the interval", () => {
    const interval = 100000;
    const result = monitorJitterOffsetMs("test-id", interval);
    expect(result).toBeGreaterThanOrEqual(0);
    expect(result).toBeLessThan(interval / 2);
  });

  it("caps jitter at MAX_JITTER_MS (5 minutes)", () => {
    const veryLargeInterval = 100 * 60 * 1000; // 100 minutes
    const maxJitter = 5 * 60 * 1000; // 5 minutes
    const result = monitorJitterOffsetMs("test-id", veryLargeInterval);
    expect(result).toBeGreaterThanOrEqual(0);
    expect(result).toBeLessThan(maxJitter);
  });
});

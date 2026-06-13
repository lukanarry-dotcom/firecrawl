import {
  serializeTransportableError,
  deserializeTransportableError,
} from "../error-serde";
import {
  ScrapeJobTimeoutError,
  UnknownError,
  MapTimeoutError,
  MapFailedError,
  TransportableError,
} from "../error";
import { NoEnginesLeftError, SSLError } from "../../scraper/scrapeURL/error";

describe("error-serde", () => {
  describe("serializeTransportableError", () => {
    it("serializes a ScrapeJobTimeoutError", () => {
      const error = new ScrapeJobTimeoutError("custom timeout");
      const serialized = serializeTransportableError(error);
      expect(serialized).toMatch(/^SCRAPE_TIMEOUT\|/);
      const payload = JSON.parse(serialized.split("|").slice(1).join("|"));
      expect(payload.message).toBe("custom timeout");
    });

    it("serializes a MapTimeoutError", () => {
      const error = new MapTimeoutError();
      const serialized = serializeTransportableError(error);
      expect(serialized).toMatch(/^MAP_TIMEOUT\|/);
    });

    it("serializes a MapFailedError", () => {
      const error = new MapFailedError("map broke");
      const serialized = serializeTransportableError(error);
      expect(serialized).toMatch(/^MAP_FAILED\|/);
      const payload = JSON.parse(serialized.split("|").slice(1).join("|"));
      expect(payload.message).toBe("map broke");
    });
  });

  describe("deserializeTransportableError", () => {
    it("round-trips a ScrapeJobTimeoutError", () => {
      const original = new ScrapeJobTimeoutError("timeout msg");
      const serialized = serializeTransportableError(original);
      const deserialized = deserializeTransportableError(serialized);
      expect(deserialized).not.toBeNull();
      expect(deserialized!.message).toBe("timeout msg");
      expect(deserialized!.code).toBe("SCRAPE_TIMEOUT");
    });

    it("round-trips a NoEnginesLeftError with fallbackList", () => {
      const original = new NoEnginesLeftError([
        "fetch",
        "fire-engine;chrome-cdp",
      ]);
      const serialized = serializeTransportableError(original);
      const deserialized = deserializeTransportableError(serialized);
      expect(deserialized).not.toBeNull();
      expect((deserialized as NoEnginesLeftError).fallbackList).toEqual([
        "fetch",
        "fire-engine;chrome-cdp",
      ]);
    });

    it("round-trips an SSLError", () => {
      const original = new SSLError(false);
      const serialized = serializeTransportableError(original);
      const deserialized = deserializeTransportableError(serialized);
      expect(deserialized).not.toBeNull();
      expect((deserialized as SSLError).skipTlsVerification).toBe(false);
    });

    it("returns null for unknown error code", () => {
      const result = deserializeTransportableError(
        'NONEXISTENT_CODE|{"message":"hi"}',
      );
      expect(result).toBeNull();
    });

    it("returns null for BAD_REQUEST (mapped to null in errorMap)", () => {
      const result = deserializeTransportableError(
        'BAD_REQUEST|{"message":"bad"}',
      );
      expect(result).toBeNull();
    });

    it("handles serialized data containing pipe characters", () => {
      const original = new ScrapeJobTimeoutError("message|with|pipes");
      const serialized = serializeTransportableError(original);
      const deserialized = deserializeTransportableError(serialized);
      expect(deserialized).not.toBeNull();
      expect(deserialized!.message).toBe("message|with|pipes");
    });
  });
});

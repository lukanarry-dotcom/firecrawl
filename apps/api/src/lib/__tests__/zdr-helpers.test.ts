import {
  getScrapeZDR,
  getSearchZDR,
  getSearchForcedKind,
  getIgnoreRobots,
  getCustomRobotsAgent,
} from "../zdr-helpers";
import { TeamFlags } from "../../controllers/v2/types";

describe("zdr-helpers", () => {
  describe("getScrapeZDR", () => {
    it("returns 'disabled' for undefined flags", () => {
      expect(getScrapeZDR(undefined)).toBe("disabled");
    });

    it("returns 'disabled' for empty flags", () => {
      expect(getScrapeZDR({} as TeamFlags)).toBe("disabled");
    });

    it("returns 'forced' when scrapeZDR is 'forced'", () => {
      expect(getScrapeZDR({ scrapeZDR: "forced" } as TeamFlags)).toBe("forced");
    });

    it("returns 'allowed' when scrapeZDR is 'allowed'", () => {
      expect(getScrapeZDR({ scrapeZDR: "allowed" } as TeamFlags)).toBe(
        "allowed",
      );
    });

    it("returns 'forced' for legacy forceZDR boolean", () => {
      expect(getScrapeZDR({ forceZDR: true } as TeamFlags)).toBe("forced");
    });

    it("returns 'allowed' for legacy allowZDR boolean", () => {
      expect(getScrapeZDR({ allowZDR: true } as TeamFlags)).toBe("allowed");
    });

    it("'forced' takes precedence over 'allowed'", () => {
      expect(
        getScrapeZDR({
          scrapeZDR: "forced",
          allowZDR: true,
        } as TeamFlags),
      ).toBe("forced");
    });
  });

  describe("getSearchZDR", () => {
    it("returns 'disabled' for undefined flags", () => {
      expect(getSearchZDR(undefined)).toBe("disabled");
    });

    it("returns 'forced-zdr' for searchZDR 'forced-zdr'", () => {
      expect(getSearchZDR({ searchZDR: "forced-zdr" } as TeamFlags)).toBe(
        "forced-zdr",
      );
    });

    it("returns 'forced-zdr' for deprecated searchZDR 'forced'", () => {
      expect(getSearchZDR({ searchZDR: "forced" } as TeamFlags)).toBe(
        "forced-zdr",
      );
    });

    it("returns 'forced-zdr' for legacy forceZDR boolean", () => {
      expect(getSearchZDR({ forceZDR: true } as TeamFlags)).toBe("forced-zdr");
    });

    it("returns 'forced-anon' for searchZDR 'forced-anon'", () => {
      expect(getSearchZDR({ searchZDR: "forced-anon" } as TeamFlags)).toBe(
        "forced-anon",
      );
    });

    it("returns 'allowed' for searchZDR 'allowed'", () => {
      expect(getSearchZDR({ searchZDR: "allowed" } as TeamFlags)).toBe(
        "allowed",
      );
    });

    it("returns 'allowed' for legacy allowZDR boolean", () => {
      expect(getSearchZDR({ allowZDR: true } as TeamFlags)).toBe("allowed");
    });
  });

  describe("getSearchForcedKind", () => {
    it("returns null when not forced", () => {
      expect(getSearchForcedKind(undefined)).toBeNull();
      expect(getSearchForcedKind({} as TeamFlags)).toBeNull();
    });

    it("returns 'zdr' for forced-zdr mode", () => {
      expect(
        getSearchForcedKind({ searchZDR: "forced-zdr" } as TeamFlags),
      ).toBe("zdr");
    });

    it("returns 'anon' for forced-anon mode", () => {
      expect(
        getSearchForcedKind({ searchZDR: "forced-anon" } as TeamFlags),
      ).toBe("anon");
    });

    it("returns null for 'allowed' mode", () => {
      expect(
        getSearchForcedKind({ searchZDR: "allowed" } as TeamFlags),
      ).toBeNull();
    });
  });

  describe("getIgnoreRobots", () => {
    it("returns 'disabled' for undefined flags", () => {
      expect(getIgnoreRobots(undefined)).toBe("disabled");
    });

    it("returns 'forced' when ignoreRobots is 'forced'", () => {
      expect(getIgnoreRobots({ ignoreRobots: "forced" } as TeamFlags)).toBe(
        "forced",
      );
    });

    it("returns 'allowed' when ignoreRobots is 'allowed'", () => {
      expect(getIgnoreRobots({ ignoreRobots: "allowed" } as TeamFlags)).toBe(
        "allowed",
      );
    });

    it("returns 'disabled' for empty flags", () => {
      expect(getIgnoreRobots({} as TeamFlags)).toBe("disabled");
    });
  });

  describe("getCustomRobotsAgent", () => {
    it("returns 'disabled' for undefined flags", () => {
      expect(getCustomRobotsAgent(undefined)).toBe("disabled");
    });

    it("returns 'allowed' when customRobotsAgent is 'allowed'", () => {
      expect(
        getCustomRobotsAgent({ customRobotsAgent: "allowed" } as TeamFlags),
      ).toBe("allowed");
    });

    it("returns 'disabled' for empty flags", () => {
      expect(getCustomRobotsAgent({} as TeamFlags)).toBe("disabled");
    });
  });
});

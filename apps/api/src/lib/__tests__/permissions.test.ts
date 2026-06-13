import { checkPermissions } from "../permissions";
import { TeamFlags } from "../../controllers/v2/types";

describe("checkPermissions", () => {
  describe("ZDR permissions", () => {
    it("allows request without zeroDataRetention", () => {
      const result = checkPermissions({});
      expect(result.error).toBeUndefined();
    });

    it("blocks ZDR when scrapeZDR is disabled", () => {
      const result = checkPermissions(
        { zeroDataRetention: true },
        {} as TeamFlags,
      );
      expect(result.error).toContain("Zero Data Retention");
    });

    it("allows ZDR when scrapeZDR is 'allowed'", () => {
      const result = checkPermissions({ zeroDataRetention: true }, {
        scrapeZDR: "allowed",
      } as TeamFlags);
      expect(result.error).toBeUndefined();
    });

    it("allows ZDR when scrapeZDR is 'forced'", () => {
      const result = checkPermissions({ zeroDataRetention: true }, {
        scrapeZDR: "forced",
      } as TeamFlags);
      expect(result.error).toBeUndefined();
    });

    it("allows ZDR with legacy forceZDR flag", () => {
      const result = checkPermissions({ zeroDataRetention: true }, {
        forceZDR: true,
      } as TeamFlags);
      expect(result.error).toBeUndefined();
    });

    it("allows ZDR with legacy allowZDR flag", () => {
      const result = checkPermissions({ zeroDataRetention: true }, {
        allowZDR: true,
      } as TeamFlags);
      expect(result.error).toBeUndefined();
    });
  });

  describe("ignoreRobotsTxt permissions", () => {
    it("blocks ignoreRobotsTxt when not allowed", () => {
      const result = checkPermissions(
        { crawlerOptions: { ignoreRobotsTxt: true } },
        {} as TeamFlags,
      );
      expect(result.error).toContain("ignoreRobotsTxt");
    });

    it("allows ignoreRobotsTxt when ignoreRobots is 'allowed'", () => {
      const result = checkPermissions(
        { crawlerOptions: { ignoreRobotsTxt: true } },
        { ignoreRobots: "allowed" } as TeamFlags,
      );
      expect(result.error).toBeUndefined();
    });

    it("allows ignoreRobotsTxt when ignoreRobots is 'forced'", () => {
      const result = checkPermissions(
        { crawlerOptions: { ignoreRobotsTxt: true } },
        { ignoreRobots: "forced" } as TeamFlags,
      );
      expect(result.error).toBeUndefined();
    });
  });

  describe("robotsUserAgent permissions", () => {
    it("blocks robotsUserAgent when not allowed", () => {
      const result = checkPermissions(
        { crawlerOptions: { robotsUserAgent: "MyBot" } },
        {} as TeamFlags,
      );
      expect(result.error).toContain("robotsUserAgent");
    });

    it("allows robotsUserAgent when customRobotsAgent is 'allowed'", () => {
      const result = checkPermissions(
        { crawlerOptions: { robotsUserAgent: "MyBot" } },
        { customRobotsAgent: "allowed" } as TeamFlags,
      );
      expect(result.error).toBeUndefined();
    });
  });

  describe("IP whitelist permissions", () => {
    it("blocks us-whitelist location when ipWhitelist flag is not set", () => {
      const result = checkPermissions(
        { location: { country: "us-whitelist" } },
        {} as TeamFlags,
      );
      expect(result.error).toContain("Static IP");
    });

    it("allows us-whitelist location when ipWhitelist flag is true", () => {
      const result = checkPermissions(
        { location: { country: "us-whitelist" } },
        { ipWhitelist: true } as TeamFlags,
      );
      expect(result.error).toBeUndefined();
    });

    it("blocks us-whitelist in scrapeOptions.location", () => {
      const result = checkPermissions(
        { scrapeOptions: { location: { country: "us-whitelist" } } },
        {} as TeamFlags,
      );
      expect(result.error).toContain("Static IP");
    });

    it("allows non-whitelist location without flag", () => {
      const result = checkPermissions(
        { location: { country: "US" } },
        {} as TeamFlags,
      );
      expect(result.error).toBeUndefined();
    });
  });
});

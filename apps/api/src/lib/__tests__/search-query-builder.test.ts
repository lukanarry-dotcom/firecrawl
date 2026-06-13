import {
  buildSearchQuery,
  getCategoryFromUrl,
  getDefaultResearchSites,
} from "../search-query-builder";

describe("search-query-builder", () => {
  describe("buildSearchQuery", () => {
    it("returns base query unchanged when no categories or domain options", () => {
      const result = buildSearchQuery("firecrawl");
      expect(result.query).toBe("firecrawl");
      expect(result.categoryMap.size).toBe(0);
    });

    it("adds github site filter for string 'github' category", () => {
      const result = buildSearchQuery("test", ["github"]);
      expect(result.query).toContain("site:github.com");
      expect(result.categoryMap.get("github.com")).toBe("github");
    });

    it("adds research site filters for string 'research' category", () => {
      const result = buildSearchQuery("test", ["research"]);
      expect(result.query).toContain("site:arxiv.org");
      expect(result.query).toContain("site:scholar.google.com");
      expect(result.categoryMap.get("arxiv.org")).toBe("research");
    });

    it("adds filetype:pdf filter for string 'pdf' category", () => {
      const result = buildSearchQuery("test", ["pdf"]);
      expect(result.query).toContain("filetype:pdf");
      expect(result.categoryMap.get("__pdf__")).toBe("pdf");
    });

    it("handles object-format github category", () => {
      const result = buildSearchQuery("test", [{ type: "github" }]);
      expect(result.query).toContain("site:github.com");
      expect(result.categoryMap.get("github.com")).toBe("github");
    });

    it("handles object-format research with custom sites", () => {
      const customSites = ["custom-research.org", "my-journal.com"];
      const result = buildSearchQuery("test", [
        { type: "research", sites: customSites },
      ]);
      expect(result.query).toContain("site:custom-research.org");
      expect(result.query).toContain("site:my-journal.com");
      expect(result.query).not.toContain("site:arxiv.org");
      expect(result.categoryMap.get("custom-research.org")).toBe("research");
    });

    it("handles object-format pdf category", () => {
      const result = buildSearchQuery("test", [{ type: "pdf" }]);
      expect(result.query).toContain("filetype:pdf");
    });

    it("adds includeDomains filters", () => {
      const result = buildSearchQuery("test", [], {
        includeDomains: ["example.com", "test.org"],
      });
      expect(result.query).toContain("site:example.com");
      expect(result.query).toContain("site:test.org");
    });

    it("adds excludeDomains filters", () => {
      const result = buildSearchQuery("test", [], {
        excludeDomains: ["spam.com"],
      });
      expect(result.query).toContain("-site:spam.com");
    });

    it("combines categories and domain options", () => {
      const result = buildSearchQuery("test", ["github"], {
        excludeDomains: ["spam.com"],
      });
      expect(result.query).toContain("site:github.com");
      expect(result.query).toContain("-site:spam.com");
    });

    it("handles multiple categories together", () => {
      const result = buildSearchQuery("test", ["github", "pdf"]);
      expect(result.query).toContain("site:github.com");
      expect(result.query).toContain("filetype:pdf");
    });
  });

  describe("getCategoryFromUrl", () => {
    it("returns 'github' for github.com URLs", () => {
      const categoryMap = new Map([["github.com", "github"]]);
      expect(getCategoryFromUrl("https://github.com/repo", categoryMap)).toBe(
        "github",
      );
    });

    it("returns 'github' for subdomain of github.com", () => {
      const categoryMap = new Map([["github.com", "github"]]);
      expect(
        getCategoryFromUrl("https://gist.github.com/user/123", categoryMap),
      ).toBe("github");
    });

    it("returns 'pdf' for URLs ending in .pdf when pdf category exists", () => {
      const categoryMap = new Map([["__pdf__", "pdf"]]);
      expect(
        getCategoryFromUrl("https://example.com/file.pdf", categoryMap),
      ).toBe("pdf");
    });

    it("returns the category for matching sites in map", () => {
      const categoryMap = new Map([["arxiv.org", "research"]]);
      expect(
        getCategoryFromUrl("https://arxiv.org/abs/1234", categoryMap),
      ).toBe("research");
    });

    it("returns undefined for URLs not matching any category", () => {
      const categoryMap = new Map([["github.com", "github"]]);
      expect(
        getCategoryFromUrl("https://example.com/page", categoryMap),
      ).toBeUndefined();
    });

    it("returns undefined for invalid URLs", () => {
      const categoryMap = new Map([["github.com", "github"]]);
      expect(getCategoryFromUrl("not-a-url", categoryMap)).toBeUndefined();
    });
  });

  describe("getDefaultResearchSites", () => {
    it("returns a non-empty array", () => {
      const sites = getDefaultResearchSites();
      expect(sites.length).toBeGreaterThan(0);
    });

    it("includes known research sites", () => {
      const sites = getDefaultResearchSites();
      expect(sites).toContain("arxiv.org");
      expect(sites).toContain("scholar.google.com");
    });

    it("returns a new array (not a reference)", () => {
      const a = getDefaultResearchSites();
      const b = getDefaultResearchSites();
      expect(a).not.toBe(b);
      expect(a).toEqual(b);
    });
  });
});

jest.mock("../logger", () => ({
  logger: { error: jest.fn() },
}));

import {
  performCosineSimilarity,
  performCosineSimilarityV2,
} from "../map-cosine";
import { MapDocument } from "../../controllers/v2/types";

describe("map-cosine", () => {
  describe("performCosineSimilarity", () => {
    it("returns links sorted by relevance to search query", () => {
      const links = [
        "https://example.com/about",
        "https://example.com/docs/api",
        "https://example.com/contact",
      ];
      const result = performCosineSimilarity(links, "api docs");
      expect(result).toHaveLength(3);
      // The link containing 'api' and 'docs' should rank first
      expect(result[0]).toBe("https://example.com/docs/api");
    });

    it("returns empty array when given empty input", () => {
      expect(performCosineSimilarity([], "test")).toEqual([]);
    });

    it("returns all links even when query has no overlap", () => {
      const links = ["https://a.com", "https://b.com"];
      const result = performCosineSimilarity(links, "xyz");
      expect(result).toHaveLength(2);
    });

    it("preserves all links in output", () => {
      const links = [
        "https://example.com/page1",
        "https://example.com/page2",
        "https://example.com/page3",
      ];
      const result = performCosineSimilarity(links, "page");
      expect(result.sort()).toEqual(links.sort());
    });
  });

  describe("performCosineSimilarityV2", () => {
    it("returns MapDocuments sorted by relevance", () => {
      const links: MapDocument[] = [
        { url: "https://example.com/about" },
        { url: "https://example.com/api/docs" },
        { url: "https://example.com/contact" },
      ];
      const result = performCosineSimilarityV2(links, "api docs");
      expect(result).toHaveLength(3);
      expect(result[0].url).toBe("https://example.com/api/docs");
    });

    it("returns empty array when given empty input", () => {
      expect(performCosineSimilarityV2([], "test")).toEqual([]);
    });

    it("preserves all documents in output", () => {
      const links: MapDocument[] = [
        { url: "https://a.com" },
        { url: "https://b.com" },
      ];
      const result = performCosineSimilarityV2(links, "something");
      expect(result).toHaveLength(2);
    });
  });
});

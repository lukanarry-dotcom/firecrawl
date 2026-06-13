import { createWebhookSchema, webhookSchema } from "../schema";

describe("webhook/schema", () => {
  describe("createWebhookSchema", () => {
    const schema = createWebhookSchema(["completed", "failed"]);

    it("accepts a string URL and expands it to an object", () => {
      const result = schema.parse("https://example.com/hook");
      expect(result.url).toBe("https://example.com/hook");
      expect(result.headers).toEqual({});
      expect(result.metadata).toEqual({});
      expect(result.events).toEqual(["completed", "failed"]);
    });

    it("accepts a full object with url, headers, metadata, and events", () => {
      const result = schema.parse({
        url: "https://example.com/hook",
        headers: { Authorization: "Bearer token" },
        metadata: { source: "test" },
        events: ["completed"],
      });
      expect(result.url).toBe("https://example.com/hook");
      expect(result.headers).toEqual({ Authorization: "Bearer token" });
      expect(result.metadata).toEqual({ source: "test" });
      expect(result.events).toEqual(["completed"]);
    });

    it("defaults events to all provided event types", () => {
      const result = schema.parse({ url: "https://example.com/hook" });
      expect(result.events).toEqual(["completed", "failed"]);
    });

    it("rejects blacklisted headers (x-firecrawl-signature)", () => {
      expect(() =>
        schema.parse({
          url: "https://example.com/hook",
          headers: { "X-Firecrawl-Signature": "tampered" },
        }),
      ).toThrow();
    });

    it("rejects invalid URLs", () => {
      expect(() => schema.parse("not-a-url")).toThrow();
    });

    it("rejects invalid event types", () => {
      expect(() =>
        schema.parse({
          url: "https://example.com/hook",
          events: ["nonexistent"],
        }),
      ).toThrow();
    });
  });

  describe("webhookSchema", () => {
    it("includes all standard event types by default", () => {
      const result = webhookSchema.parse("https://example.com/hook");
      expect(result.events).toEqual(
        expect.arrayContaining(["completed", "failed", "page", "started"]),
      );
    });

    it("accepts partial event selection", () => {
      const result = webhookSchema.parse({
        url: "https://example.com/hook",
        events: ["page"],
      });
      expect(result.events).toEqual(["page"]);
    });
  });
});

import { deprecationMiddleware } from "../deprecations";
import { Request, Response, NextFunction } from "express";

function mockReqResNext() {
  const req = {} as Request;
  const headers: Record<string, string> = {};
  const res = {
    setHeader: jest.fn((name: string, value: string) => {
      headers[name] = value;
    }),
    json: jest.fn(),
    _headers: headers,
  } as unknown as Response;
  const next = jest.fn() as NextFunction;
  return { req, res, next, headers };
}

describe("deprecationMiddleware", () => {
  it("sets Deprecation header to 'true'", () => {
    const mw = deprecationMiddleware("v0_scrape");
    const { req, res, next } = mockReqResNext();
    mw(req, res, next);
    expect(res.setHeader).toHaveBeenCalledWith("Deprecation", "true");
  });

  it("sets Warning header with the deprecation message", () => {
    const mw = deprecationMiddleware("v0_scrape");
    const { req, res, next } = mockReqResNext();
    mw(req, res, next);
    expect(res.setHeader).toHaveBeenCalledWith(
      "Warning",
      expect.stringContaining("/v0/scrape is deprecated"),
    );
  });

  it("sets Link header with successor-version when replacement exists", () => {
    const mw = deprecationMiddleware("v0_scrape");
    const { req, res, next } = mockReqResNext();
    mw(req, res, next);
    expect(res.setHeader).toHaveBeenCalledWith(
      "Link",
      expect.stringContaining("/v2/scrape"),
    );
  });

  it("calls next()", () => {
    const mw = deprecationMiddleware("v0_scrape");
    const { req, res, next } = mockReqResNext();
    mw(req, res, next);
    expect(next).toHaveBeenCalled();
  });

  it("patches res.json to add warnings to response body", () => {
    const mw = deprecationMiddleware("v0_scrape");
    const { req, res, next } = mockReqResNext();

    // Store original json to verify it's called
    const origJson = jest.fn().mockReturnValue(res);
    res.json = origJson;

    mw(req, res, next);

    // Call the patched json
    const body = { data: "hello" };
    res.json(body);

    expect(origJson).toHaveBeenCalled();
    const passedBody = origJson.mock.calls[0][0];
    expect(passedBody.warnings).toContain(
      "/v0/scrape is deprecated. Use /v2/scrape instead.",
    );
    expect(passedBody.replacement).toBe("/v2/scrape");
  });

  it("does not set Sunset header when not specified", () => {
    const mw = deprecationMiddleware("v0_scrape");
    const { req, res, next } = mockReqResNext();
    mw(req, res, next);
    const calls = (res.setHeader as jest.Mock).mock.calls;
    const sunsetCalls = calls.filter(([name]: [string]) => name === "Sunset");
    expect(sunsetCalls).toHaveLength(0);
  });

  it("works for deprecations without replacement", () => {
    const mw = deprecationMiddleware("v1_llmstxt");
    const { req, res, next } = mockReqResNext();
    mw(req, res, next);
    expect(res.setHeader).toHaveBeenCalledWith("Deprecation", "true");
    expect(res.setHeader).toHaveBeenCalledWith(
      "Warning",
      expect.stringContaining("/v1/llmstxt is deprecated"),
    );
    // Should not set Link header when no replacement or docs
    const calls = (res.setHeader as jest.Mock).mock.calls;
    const linkCalls = calls.filter(([name]: [string]) => name === "Link");
    expect(linkCalls).toHaveLength(0);
  });
});

import { CustomError } from "../custom-error";

describe("CustomError", () => {
  it("creates an error with statusCode, status, and message", () => {
    const err = new CustomError(404, "not_found", "Resource not found");
    expect(err.statusCode).toBe(404);
    expect(err.status).toBe("not_found");
    expect(err.message).toBe("Resource not found");
    expect(err).toBeInstanceOf(Error);
    expect(err).toBeInstanceOf(CustomError);
  });

  it("defaults message to empty string", () => {
    const err = new CustomError(500, "error");
    expect(err.message).toBe("");
  });

  it("stores dataIngestionJob when provided", () => {
    const job = { id: "abc", url: "http://example.com" };
    const err = new CustomError(400, "bad_request", "Bad", job);
    expect(err.dataIngestionJob).toEqual(job);
  });

  it("leaves dataIngestionJob undefined when not provided", () => {
    const err = new CustomError(500, "error", "oops");
    expect(err.dataIngestionJob).toBeUndefined();
  });

  it("has a proper stack trace", () => {
    const err = new CustomError(500, "error", "test");
    expect(err.stack).toBeDefined();
  });

  it("is correctly identified via instanceof", () => {
    const err = new CustomError(403, "forbidden", "no access");
    expect(err instanceof CustomError).toBe(true);
    expect(err instanceof Error).toBe(true);
  });
});

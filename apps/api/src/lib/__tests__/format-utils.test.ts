import { hasFormatOfType, includesFormat } from "../format-utils";
import { FormatObject } from "../../controllers/v2/types";

describe("format-utils", () => {
  describe("hasFormatOfType", () => {
    it("returns the format object when found", () => {
      const formats: FormatObject[] = [{ type: "markdown" }, { type: "html" }];
      const result = hasFormatOfType(formats, "markdown");
      expect(result).toEqual({ type: "markdown" });
    });

    it("returns undefined when format type is not found", () => {
      const formats: FormatObject[] = [{ type: "html" }];
      expect(hasFormatOfType(formats, "markdown")).toBeUndefined();
    });

    it("returns undefined when formats is undefined", () => {
      expect(hasFormatOfType(undefined, "markdown")).toBeUndefined();
    });

    it("returns undefined when formats array is empty", () => {
      expect(hasFormatOfType([], "html")).toBeUndefined();
    });

    it("returns the first matching format when duplicates exist", () => {
      const formats: FormatObject[] = [
        { type: "markdown" },
        { type: "markdown" },
      ];
      const result = hasFormatOfType(formats, "markdown");
      expect(result).toEqual({ type: "markdown" });
    });
  });

  describe("includesFormat", () => {
    it("returns true for v2-style object array with matching type", () => {
      const formats: FormatObject[] = [{ type: "markdown" }, { type: "html" }];
      expect(includesFormat(formats, "markdown")).toBe(true);
    });

    it("returns false for v2-style object array without matching type", () => {
      const formats: FormatObject[] = [{ type: "html" }];
      expect(includesFormat(formats, "markdown")).toBe(false);
    });

    it("returns true for v1-style string array with matching type", () => {
      expect(includesFormat(["markdown", "html"], "markdown")).toBe(true);
    });

    it("returns false for v1-style string array without matching type", () => {
      expect(includesFormat(["html"], "markdown")).toBe(false);
    });

    it("returns false when formats is undefined", () => {
      expect(includesFormat(undefined, "markdown")).toBe(false);
    });

    it("returns false for empty array", () => {
      expect(includesFormat([], "markdown")).toBe(false);
    });

    it("handles mixed string and object formats", () => {
      const formats: (string | FormatObject)[] = ["markdown", { type: "html" }];
      expect(includesFormat(formats, "markdown")).toBe(true);
      expect(includesFormat(formats, "html")).toBe(true);
      expect(includesFormat(formats, "rawHtml")).toBe(false);
    });
  });
});

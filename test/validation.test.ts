import { describe, expect, test } from "bun:test";

import { generateCode, isValidCode, isValidUrl } from "../src/validation";

describe("validation", () => {
  test("accepts only HTTP(S) URLs", () => {
    expect(isValidUrl("https://ifes.edu.br")).toBe(true);
    expect(isValidUrl("http://localhost:3000")).toBe(true);
    expect(isValidUrl("ftp://example.com")).toBe(false);
    expect(isValidUrl("not-a-url")).toBe(false);
  });

  test("accepts alphanumeric codes between 4 and 10 characters", () => {
    expect(isValidCode("Ab12")).toBe(true);
    expect(isValidCode("Ab12xy7890")).toBe(true);
    expect(isValidCode("abc")).toBe(false);
    expect(isValidCode("with-dash")).toBe(false);
  });

  test("generates deterministic code when random source is injected", () => {
    expect(generateCode(6, () => 0)).toBe("AAAAAA");
    expect(() => generateCode(3)).toThrow(RangeError);
  });
});

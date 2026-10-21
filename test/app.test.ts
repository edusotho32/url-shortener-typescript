import { afterEach, beforeEach, describe, expect, test } from "bun:test";

import { createHandler } from "../src/app";
import { SqliteUrlRepository } from "../src/repository";

let repository: SqliteUrlRepository;
let handle: ReturnType<typeof createHandler>;

beforeEach(() => {
  repository = new SqliteUrlRepository(":memory:");
  handle = createHandler(repository, { codeGenerator: () => "Gen123" });
});
afterEach(() => repository.close());

describe("HTTP handler", () => {
  test("creates a short URL and rejects duplicate custom code", async () => {
    const first = await handle(
      new Request("http://localhost/api/shorten", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalUrl: "https://example.com/article",
          code: "Docs42",
        }),
      }),
    );
    expect(first.status).toBe(201);

    const duplicate = await handle(
      new Request("http://localhost/api/shorten", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalUrl: "https://example.com/other",
          code: "Docs42",
        }),
      }),
    );
    expect(duplicate.status).toBe(409);
  });

  test("redirects and increments the access counter", async () => {
    repository.insert("Go1234", "https://example.com/target");
    const response = await handle(
      new Request("http://localhost/Go1234", { redirect: "manual" }),
    );

    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe("https://example.com/target");
    expect(repository.findByCode("Go1234")?.accessCount).toBe(1);
  });

  test("rejects malformed URL", async () => {
    const response = await handle(
      new Request("http://localhost/api/shorten", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ originalUrl: "javascript:alert(1)" }),
      }),
    );
    expect(response.status).toBe(400);
  });
});

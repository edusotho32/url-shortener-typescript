import { afterEach, describe, expect, test } from "bun:test";

import { SqliteUrlRepository } from "../src/repository";

let repository: SqliteUrlRepository | undefined;

afterEach(() => {
  repository?.close();
  repository = undefined;
});
describe("SqliteUrlRepository", () => {
  test("inserts, finds and counts access in an isolated database", () => {
    repository = new SqliteUrlRepository(":memory:");
    const inserted = repository.insert("Ab12", "https://example.com/path");

    expect(inserted.accessCount).toBe(0);
    repository.incrementAccess("Ab12");
    expect(repository.findByCode("Ab12")?.accessCount).toBe(1);
    expect(repository.list()).toHaveLength(1);
  });
});

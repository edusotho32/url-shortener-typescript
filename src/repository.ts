import { Database } from "bun:sqlite";
import { dirname } from "node:path";
import { mkdirSync } from "node:fs";

import type { ShortUrl, UrlRepository } from "./types";

type DatabaseRow = {
  id: number;
  code: string;
  originalUrl: string;
  accessCount: number;
  createdAt: string;
};

export class SqliteUrlRepository implements UrlRepository {
  private readonly database: Database;

  constructor(filename = Bun.env.DATABASE_PATH ?? "data/urls.db") {
    if (filename !== ":memory:") {
      mkdirSync(dirname(filename), { recursive: true });
    }

    this.database = new Database(filename, { create: true });
    this.database.exec("PRAGMA journal_mode = WAL;");
    this.database.exec(`
      CREATE TABLE IF NOT EXISTS urls (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT NOT NULL UNIQUE,
        original_url TEXT NOT NULL,
        access_count INTEGER NOT NULL DEFAULT 0 CHECK (access_count >= 0),
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `);
  }

  insert(code: string, originalUrl: string): ShortUrl {
    const row = this.database
      .query<DatabaseRow, [string, string]>(`
        INSERT INTO urls (code, original_url)
        VALUES (?, ?)
        RETURNING
          id,
          code,
          original_url AS originalUrl,
          access_count AS accessCount,
          created_at AS createdAt
      `)
      .get(code, originalUrl);

    if (!row) throw new Error("database did not return inserted row");
    return row;
  }

  findByCode(code: string): ShortUrl | null {
    return this.database
      .query<DatabaseRow, [string]>(`
        SELECT
          id,
          code,
          original_url AS originalUrl,
          access_count AS accessCount,
          created_at AS createdAt
        FROM urls
        WHERE code = ?
      `)
      .get(code);
  }

  incrementAccess(code: string): void {
    this.database
      .query<unknown, [string]>(
        "UPDATE urls SET access_count = access_count + 1 WHERE code = ?",
      )
      .run(code);
  }

  list(): ShortUrl[] {
    return this.database
      .query<DatabaseRow, []>(`
        SELECT
          id,
          code,
          original_url AS originalUrl,
          access_count AS accessCount,
          created_at AS createdAt
        FROM urls
        ORDER BY id DESC
      `)
      .all();
  }

  close(): void {
    this.database.close();
  }
}

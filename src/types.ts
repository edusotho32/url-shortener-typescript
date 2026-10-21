export interface ShortUrl {
  id: number;
  code: string;
  originalUrl: string;
  accessCount: number;
  createdAt: string;
}
export interface UrlRepository {
  insert(code: string, originalUrl: string): ShortUrl;
  findByCode(code: string): ShortUrl | null;
  incrementAccess(code: string): void;
  list(): ShortUrl[];
  close(): void;
}

export interface ErrorResponse {
  error: string;
}

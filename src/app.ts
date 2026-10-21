import type { ErrorResponse, UrlRepository } from "./types";
import { generateCode, isValidCode, isValidUrl } from "./validation";

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

function json(data: unknown, status = 200): Response {
  return Response.json(data, { status, headers: JSON_HEADERS });
}
function error(message: string, status: number): Response {
  const body: ErrorResponse = { error: message };
  return json(body, status);
}

type HandlerOptions = {
  codeGenerator?: () => string;
};

export function createHandler(
  repository: UrlRepository,
  options: HandlerOptions = {},
): (request: Request) => Promise<Response> {
  const codeGenerator = options.codeGenerator ?? (() => generateCode());

  return async (request: Request): Promise<Response> => {
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: JSON_HEADERS });
    }

    if (request.method === "POST" && path === "/api/shorten") {
      let body: { originalUrl?: unknown; code?: unknown };
      try {
        body = (await request.json()) as typeof body;
      } catch {
        return error("Invalid JSON body.", 400);
      }

      if (typeof body.originalUrl !== "string" || !isValidUrl(body.originalUrl)) {
        return error("Provide a valid HTTP or HTTPS URL.", 400);
      }

      let code: string;
      if (body.code !== undefined) {
        if (typeof body.code !== "string" || !isValidCode(body.code)) {
          return error("Code must be alphanumeric and 4 to 10 characters long.", 400);
        }
        if (repository.findByCode(body.code)) {
          return error("Code is already in use.", 409);
        }
        code = body.code;
      } else {
        do {
          code = codeGenerator();
        } while (repository.findByCode(code));
      }

      try {
        return json(repository.insert(code, body.originalUrl), 201);
      } catch {
        return error("Could not persist the shortened URL.", 409);
      }
    }

    if (request.method === "GET" && path === "/api/urls") {
      return json(repository.list());
    }

    if (request.method === "GET" && /^\/[A-Za-z0-9]{4,10}$/.test(path)) {
      const code = path.slice(1);
      const record = repository.findByCode(code);
      if (!record) return error("Code not found.", 404);

      repository.incrementAccess(code);
      return Response.redirect(record.originalUrl, 302);
    }

    if (request.method === "GET" && path === "/") {
      return new Response(Bun.file("public/index.html"));
    }

    if (request.method === "GET" && path === "/app.js") {
      return new Response(Bun.file("public/app.js"), {
        headers: { "Content-Type": "text/javascript; charset=utf-8" },
      });
    }

    return error("Route not found.", 404);
  };
}

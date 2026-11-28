import { AsyncLocalStorage } from "node:async_hooks";

const cookieStorage = new AsyncLocalStorage<string>();

type CookieOptions = {
  httpOnly?: boolean;
  sameSite?: "strict" | "lax" | "none";
  secure?: boolean;
  path?: string;
  maxAge?: number;
};

export class NextResponse extends Response {
  readonly cookies = {
    set: (name: string, value: string, options: CookieOptions = {}) => {
      const parts = [`${name}=${encodeURIComponent(value)}`];

      if (options.maxAge !== undefined) parts.push(`Max-Age=${options.maxAge}`);
      if (options.path) parts.push(`Path=${options.path}`);
      if (options.httpOnly) parts.push("HttpOnly");
      if (options.secure) parts.push("Secure");
      if (options.sameSite) {
        parts.push(`SameSite=${options.sameSite[0].toUpperCase()}${options.sameSite.slice(1)}`);
      }

      this.headers.append("Set-Cookie", parts.join("; "));
    },
  };

  static json(body: unknown, init?: ResponseInit) {
    const headers = new Headers(init?.headers);
    headers.set("Content-Type", "application/json");

    return new NextResponse(JSON.stringify(body), { ...init, headers });
  }
}

export async function cookies() {
  const header = cookieStorage.getStore() ?? "";

  return {
    get(name: string) {
      const item = header
        .split(";")
        .map((part) => part.trim())
        .find((part) => part.startsWith(`${name}=`));

      if (!item) return undefined;

      const value = item.slice(name.length + 1);

      try {
        return { name, value: decodeURIComponent(value) };
      } catch {
        return { name, value };
      }
    },
  };
}

export function withRequestCookies<T>(
  header: string | string[] | undefined,
  callback: () => T
) {
  return cookieStorage.run(
    Array.isArray(header) ? header.join("; ") : header ?? "",
    callback
  );
}
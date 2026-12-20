// Password gate for prestonbrimley.com.
// Visitors without the access cookie see the public landing page (/gate/).
// The password lives in the Netlify environment variable SITE_PASSWORD.
// If SITE_PASSWORD is not set, nobody can get past the landing page.

import type { Config, Context } from "https://edge.netlify.com";

const COOKIE = "pb_access";
const MAX_AGE = 60 * 60 * 24 * 30; // stay signed in for 30 days

async function tokenFor(password: string): Promise<string> {
  const data = new TextEncoder().encode(`prestonbrimley.com|${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

function same(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function safeNext(value: unknown): string {
  const next = typeof value === "string" ? value : "/";
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return "/";
  return next;
}

function readPassword(): string {
  // deno-lint-ignore no-explicit-any
  const g = globalThis as any;
  return (g.Netlify?.env?.get("SITE_PASSWORD") ?? g.Deno?.env?.get("SITE_PASSWORD") ?? "").trim();
}

export default async (request: Request, context: Context) => {
  const url = new URL(request.url);
  const password = readPassword();
  const expected = password ? await tokenFor(password) : "";

  if (url.pathname === "/enter-site") {
    if (request.method !== "POST") {
      return new Response(null, { status: 303, headers: { Location: "/" } });
    }
    const form = await request.formData();
    const next = safeNext(form.get("next"));
    const given = String(form.get("password") ?? "");
    if (expected && same(await tokenFor(given), expected)) {
      return new Response(null, {
        status: 303,
        headers: {
          Location: next,
          "Set-Cookie": `${COOKIE}=${expected}; Path=/; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Lax`,
          "Cache-Control": "no-store",
        },
      });
    }
    const back = new URL(next, url);
    back.searchParams.set("denied", "1");
    return new Response(null, {
      status: 303,
      headers: { Location: back.pathname + back.search, "Cache-Control": "no-store" },
    });
  }

  const cookie = context.cookies.get(COOKIE) ?? "";
  if (expected && cookie && same(cookie, expected)) {
    return context.next();
  }

  const landing = await fetch(new URL("/gate/", url));
  const html = await landing.text();
  const isHome = url.pathname === "/";
  return new Response(html, {
    status: isHome ? 200 : 401,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      ...(isHome ? {} : { "X-Robots-Tag": "noindex" }),
    },
  });
};

export const config: Config = {
  path: "/*",
  excludedPath: ["/gate", "/gate/*", "/assets/*", "/robots.txt"],
};

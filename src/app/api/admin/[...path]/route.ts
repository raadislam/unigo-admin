import { NextRequest, NextResponse } from "next/server";
import { createHmac } from "node:crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const API_URL = process.env.UNIGO_API_URL;
const SECRET = process.env.UNIGO_ADMIN_API_SECRET;
const ADMIN_USER = process.env.UNIGO_ADMIN_USER || "UniGo Admin";

function signature(timestamp: string, body: string) {
  return createHmac("sha256", SECRET as string).update(`${timestamp}.${body}`).digest("hex");
}

async function proxy(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  if (!API_URL || !SECRET) return NextResponse.json({ message: "Admin API is not configured." }, { status: 503 });
  const { path } = await context.params;
  const incomingUrl = new URL(request.url);
  const body = ["GET", "HEAD"].includes(request.method) ? "" : await request.text();
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const headers = new Headers({ Accept: "application/json", "X-UniGo-Timestamp": timestamp, "X-UniGo-Signature": signature(timestamp, body), "X-UniGo-Admin-User": ADMIN_USER });
  if (body) headers.set("Content-Type", request.headers.get("content-type") || "application/json");
  try {
    const upstream = await fetch(`${API_URL.replace(/\/$/, "")}/admin/${path.join("/")}${incomingUrl.search}`, { method: request.method, headers, body: body || undefined, cache: "no-store" });
    const content = await upstream.text();
    return new NextResponse(content, { status: upstream.status, headers: { "Content-Type": upstream.headers.get("content-type") || "application/json", "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ message: "Could not connect to the UniGo API." }, { status: 502 });
  }
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;

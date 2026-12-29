import { NextRequest, NextResponse } from "next/server";
import { API_URL, ACCESS_TOKEN_COOKIE } from "@/lib/server-api";

async function forward(request: NextRequest, pathSegments: string[]) {
  const targetPath = pathSegments.join("/");
  const search = request.nextUrl.search;
  const targetUrl = `${API_URL}/api/${targetPath}${search}`;

  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  if (contentType) {
    headers.set("Content-Type", contentType);
  }

  const token = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const hasBody = !["GET", "HEAD", "DELETE"].includes(request.method);
  const body = hasBody ? await request.text() : undefined;

  try {
    const backendResponse = await fetch(targetUrl, {
      method: request.method,
      headers,
      body: body && body.length > 0 ? body : undefined,
      cache: "no-store",
    });

    const responseHeaders = new Headers();
    const backendContentType = backendResponse.headers.get("content-type");
    if (backendContentType) {
      responseHeaders.set("Content-Type", backendContentType);
    }

    if (backendResponse.status === 204) {
      return new NextResponse(null, { status: 204, headers: responseHeaders });
    }

    const buffer = await backendResponse.arrayBuffer();
    return new NextResponse(buffer, {
      status: backendResponse.status,
      headers: responseHeaders,
    });
  } catch {
    return NextResponse.json(
      { status: 503, code: "BACKEND_UNAVAILABLE", message: "Chưa kết nối được API Backend." },
      { status: 503 }
    );
  }
}

export async function GET(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  return forward(request, path);
}

export async function POST(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  return forward(request, path);
}

export async function PUT(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  return forward(request, path);
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  return forward(request, path);
}

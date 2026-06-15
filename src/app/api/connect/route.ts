import { generateOAuthUrl } from "corsair/oauth";
import { corsair } from "@/server/corsair";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { auth } from "@/server/utils/auth";

const REDIRECT_URI = `${process.env.APP_URL}/api/auth`;

export async function getUserIdFromSession(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  return session?.user.id ?? null;
}

export async function GET(request: NextRequest) {
  const tenantId = await getUserIdFromSession(request);

  if (!tenantId) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const plugin = new URL(request.url).searchParams.get("plugin")!;

  const { url, state } = await generateOAuthUrl(corsair, plugin, {
    tenantId,
    redirectUri: REDIRECT_URI,
  });

  const response = NextResponse.redirect(url);
  response.cookies.set("oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 10,
  });
  return response;
}

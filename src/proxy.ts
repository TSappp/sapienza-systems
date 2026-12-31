import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, fits, isOpen, isPage } from "@/lib/surprise-door.mjs";

// The Surprise me website asks for a password. Nothing else on the site passes through here.
export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (isOpen(path) || fits(request.cookies.get(COOKIE)?.value)) return NextResponse.next();
  if (!isPage(path)) return new NextResponse("Password needed", { status: 401, headers: { "Cache-Control": "no-store" } });
  return NextResponse.rewrite(new URL("/surprise-me/door.html", request.url), {
    headers: { "Cache-Control": "no-store", Vary: "Cookie" },
  });
}

export const config = { matcher: "/surprise-me/:path*" };

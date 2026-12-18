import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

const secret = new TextEncoder().encode(process.env.AUTH_SECRET || "dev-secret-change-me");
const prefixRole = { "/admin": "ADMIN", "/teacher": "TEACHER", "/student": "STUDENT" };

export async function middleware(req) {
  const path = req.nextUrl.pathname;
  const prefix = Object.keys(prefixRole).find((p) => path.startsWith(p));
  const token = req.cookies.get("session")?.value;
  try {
    const { payload } = await jwtVerify(token, secret);
    if (payload.role !== prefixRole[prefix]) throw new Error("wrong role");
    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL("/login", req.url));
  }
}

export const config = { matcher: ["/admin/:path*", "/teacher/:path*", "/student/:path*"] };

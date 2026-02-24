import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// 루트(/) 접속 시 우리가 만든 정적 페이지(학, 벚꽃, 화투 시작 화면)를 보여줌
export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname === "/") {
    return NextResponse.rewrite(new URL("/index.html", request.url));
  }
  return NextResponse.next();
}

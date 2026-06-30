import { cookies } from "next/headers";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { NextRequest, NextResponse } from "next/server";

// Make isAuthenticated async and use await in the middleware
const isAuthenticated = async () => {
  const cookieStore = await cookies();
  const tokenData = cookieStore.get("token");
  return Boolean(tokenData);
};

// instance of rate limit
const rateLimit = new Ratelimit({
  redis: Redis.fromEnv(),
  analytics: true,
  limiter: Ratelimit.fixedWindow(3, "60s"),
});

export default async function middleware(req: NextRequest) {
  // verified path
  const unauthUser = !(await isAuthenticated());

  if (unauthUser) {
    const signInUrl = req.nextUrl.clone();
    signInUrl.pathname = "auth/signIn";
    return NextResponse.redirect(signInUrl);
  }

  // applying rate limiting to only the api route path
  if (req.nextUrl.pathname.startsWith("/api/")) {
    // Retrieve the IP address
    const ip = req.headers.get("x-forwarded-for") || "127.0.0.1";
    console.log("Client IP:", ip);

    try {
      // 1.5s timeout to prevent request blocking when Redis is unreachable or slow
      const limitPromise = rateLimit.limit(ip);
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Timeout")), 1500)
      );

      const res = await Promise.race([limitPromise, timeoutPromise]) as { success: boolean };
      if (!res.success) {
        return new NextResponse("Too many requests", { status: 429 });
      }
    } catch (limitError) {
      console.error("Upstash Rate Limit bypassed/failed:", limitError instanceof Error ? limitError.message : limitError);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/chat", "/dashboard"],
};

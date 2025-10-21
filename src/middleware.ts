import { cookies } from "next/headers";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { NextRequest, NextResponse } from "next/server";
import { toast } from "react-toast";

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

export default async function middleware(req: NextRequest, res: NextResponse) {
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

    // Destructure the success bool from the rate limit
    const { success, remaining, reset } = await rateLimit.limit(ip);

    // console.log("Success:", success, "Remaining:", remaining, "Reset in:", reset);

    if (success) {
      return NextResponse.next();
    } else {
      // console.log("error");
      toast("Exceeded limit of 3 requests per min. Try later!")
      return new NextResponse("Too many requests", { status: 429 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/chat", "/dashboard"],
};

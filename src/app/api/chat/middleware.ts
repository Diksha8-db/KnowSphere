import {Ratelimit} from "@upstash/ratelimit";
import {Redis} from "@upstash/redis";
import { NextRequest, NextResponse } from "next/server";

// instance of ratelimit
const rateLimit = new Ratelimit({
    redis : Redis.fromEnv(),
    analytics : true,
    limiter : Ratelimit.slidingWindow(4, "60s") // 4 requests in a min
})

export default async function middleware(req:NextRequest,res:NextResponse) : Promise<Response | undefined>{
    // retrieve the IP address
    const ip = req.headers.get("x-forwarded-for") || "127.0.0.1";

    console.log(ip);

    // destructing the success bool
    const {success} = await rateLimit.limit(ip);

    if (success) {
        return NextResponse.next(); 
    } else {
        return new NextResponse("Too many requests", { status: 429 }); 
    }
}
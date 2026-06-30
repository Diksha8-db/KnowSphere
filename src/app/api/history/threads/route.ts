import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import connectDB from "@/dbConfig/connectDB";
import { Message } from "@/models/messageModel";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) {
      return NextResponse.json({ message: "Unauthorized", success: false }, { status: 401 });
    }

    let userId: string;
    try {
      const decoded = jwt.verify(token, process.env.JWT_TOKEN_SECRET!) as { id: string; email: string };
      userId = decoded.id;
    } catch (err) {
      return NextResponse.json({ message: "Unauthorized", success: false }, { status: 401 });
    }

    await connectDB();

    const userObjectId = new mongoose.Types.ObjectId(userId);
    const threads = await Message.aggregate([
      { $match: { userId: userObjectId } },
      { $sort: { createdAt: 1 } },
      {
        $group: {
          _id: "$conversationId",
          firstMessage: { $first: "$content" },
          lastActive: { $last: "$createdAt" },
        },
      },
      { $sort: { lastActive: -1 } },
    ]);

    const formattedThreads = threads
      .filter((thread) => thread._id)
      .map((thread) => {
        let title = thread.firstMessage || "New Chat";
        if (title.length > 30) {
          title = title.substring(0, 30) + "...";
        }
        return {
          id: thread._id,
          title: title,
        };
      });

    return NextResponse.json({ success: true, threads: formattedThreads }, { status: 200 });
  } catch (error: unknown) {
    console.error("Error fetching chat threads:", error);
    return NextResponse.json({ message: "Internal Server Error", success: false }, { status: 500 });
  }
}

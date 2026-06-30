import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import connectDB from "@/dbConfig/connectDB";
import { Message } from "@/models/messageModel";

export async function GET(req: Request) {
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

    const { searchParams } = new URL(req.url);
    const conversationId = searchParams.get("conversationId");

    await connectDB();
    
    // Filter by conversationId if provided
    const filter = conversationId ? { userId, conversationId } : { userId };
    const chatHistory = await Message.find(filter).sort({ createdAt: 1 });

    const formattedHistory = chatHistory.map((msg) => ({
      id: msg._id.toString(),
      role: msg.role,
      content: msg.content,
    }));

    return NextResponse.json({ success: true, messages: formattedHistory }, { status: 200 });
  } catch (error: unknown) {
    console.error("Error fetching chat history:", error);
    return NextResponse.json({ message: "Internal Server Error", success: false }, { status: 500 });
  }
}

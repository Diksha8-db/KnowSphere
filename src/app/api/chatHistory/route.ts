import { Chat } from "@/models/chatModel";
import { Message } from "@/models/messageModel";
import { NextRequest, NextResponse } from "next/server";

export default async function POST(req: NextRequest) {
  try {
    const { role, content, chatId } = await req.json();

    if (!role || !content || !chatId) {
      throw new Error("All fields are required!");
    }

    const newMessage = new Message({
      chatId: chatId,
      content: content,
      role: role,
    });

    await newMessage.save();

    const chat = await Chat.findById(chatId);
    
    if (chat) {
      chat.messages.push(newMessage._id as any); 
      await chat.save();
    } 
    return NextResponse.json({
      message: "Message saved successfully!",
      data: newMessage,
      success: true,
    });
  } catch (error) {
    return NextResponse.json({
      message: "Error saving message",
      success: false,
    });
  }
}

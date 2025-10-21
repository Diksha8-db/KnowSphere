import { Chat } from "@/models/chatModel";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { title} = await req.json();

    if (!title) {
      throw new Error("All fields are required!");
    }

    const newChat = new Chat({
        title : title
    })

    await newChat.save();
    return NextResponse.json({
      message: "chatssaved successfully!",
      data: newChat,
      success: true,
    });
  } catch (error) {
    return NextResponse.json({
      message: "Error saving chats",
      success: false,
    });
  }
}


export async function GET(){
    try {
        const chat = await (Chat as any).find({}).populate("messages").lean();

        if(!chat){
            throw new Error("Chat not found!")
        }
        
        return NextResponse.json({
            message : "Chat fetched successfully!",
            data : chat,
            success : true
        })
    } 
    catch (error) {
        return NextResponse.json({
            message : "Error fetchig chats",
            success : false
        })
    }
}
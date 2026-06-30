import { DataAPIClient } from "@datastax/astra-db-ts";
import { GoogleGenAI } from "@google/genai";
import { convertToCoreMessages } from "ai";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import connectDB from "@/dbConfig/connectDB";
import { Message } from "@/models/messageModel";

// Environment variables
const {
  ASTRA_DB_NAMESPACE,
  ASTRA_DB_COLLECTION,
  ASTRA_DB_API_ENDPOINT,
  ASTRA_DB_APPLICATION_TOKEN,
  GEMINI_API_KEY,
} = process.env;

// Initialize the GoogleGenAI API with the provided key
const genAI = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

// Initialize the Astra DB client
const client = new DataAPIClient(ASTRA_DB_APPLICATION_TOKEN);
const db = client.db(ASTRA_DB_API_ENDPOINT, { keyspace: ASTRA_DB_NAMESPACE });

// Helper function to handle embedding retrieval and database query
async function getDocumentContext(latestMessage: string) {
  try {
    // Get embeddings for the latest message
    const embeddingResponse = await genAI.models.embedContent({
      model: "gemini-embedding-001",
      contents: latestMessage,
      config: {
        outputDimensionality: 768
      }
    });

    // Extract the embedding values
    const embedding = embeddingResponse.embeddings[0]?.values;

    if (!embedding) {
      throw new Error("Embedding could not be generated.");
    }

    // Query Astra DB using the generated embedding
    const collection = db.collection(ASTRA_DB_COLLECTION);
    const cursor = collection.find(null, {
      sort: { $vector: embedding },
      limit: 10,
    });

    // Fetch documents and map to text
    const documents = await cursor.toArray();
    return documents?.map((doc) => doc.text) || [];
  } catch (err) {
    console.error("Error generating embeddings or querying DB:", err);
    return [];
  }
}

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) {
      return new Response("Unauthorized", { status: 401 });
    }

    let userId: string;
    try {
      const decoded = jwt.verify(token, process.env.JWT_TOKEN_SECRET!) as { id: string; email: string };
      userId = decoded.id;
    } catch (err) {
      return new Response("Unauthorized", { status: 401 });
    }

    const { messages, conversationId } = await req.json();
    const latestMessage = messages[messages?.length - 1]?.content;

    if (!latestMessage) {
      throw new Error("No valid message content received.");
    }

    // Generate or parse the active conversation ID
    const activeConversationId = conversationId || crypto.randomUUID();

    // Connect to MongoDB and save user message
    await connectDB();
    await Message.create({
      userId,
      conversationId: activeConversationId,
      role: "user",
      content: latestMessage,
    });

    // Fetch document context based on the latest message
    const docContext = await getDocumentContext(latestMessage);

    // Prepare the system template with augmented context
    const template = {
      role: "system",
      content: `
        You are an AI assistant who knows everything about technology and software development. Use the below context to augment what you know about tech-related topics.
        The context will provide you with the most recent page data from tech sources such as Wikipedia, StackOverflow, official documentation, and more.
        If the context doesn't include the information you need, answer based on your existing knowledge.
        Don't mention the source of your information or the context limitations.

        -------------------
        START CONTEXT
        ${JSON.stringify(docContext)}
        END CONTEXT

        CURRENT TIME: ${Date.now()}
        ---------------------
        QUESTION: ${latestMessage}
        -----------------------
      `,
    };

    // Convert incoming messages to core format
    const coreMessages = convertToCoreMessages(messages).filter(
      (message) => message.content.length > 0
    );

    console.log("core msg : ", coreMessages)
    // Create the appropriate structure based on the updated SDK
    const generateParams = {
      model: "gemini-2.5-flash",
      contents: [template.content],
      maxTokens: 150,
      temperature: 0.7,
    };

    // Using the correct method for generating the response
    const responseStream = await genAI.models.generateContentStream(
      generateParams
    );

    // Handle the streaming response
    let responseText = "";
    for await (const chunk of responseStream) {
      responseText += chunk.text || chunk;
    }

    // Save assistant response in MongoDB
    await Message.create({
      userId,
      conversationId: activeConversationId,
      role: "assistant",
      content: responseText,
    });

    // Return the response as JSON containing text and conversationId
    return NextResponse.json({ text: responseText, conversationId: activeConversationId });
  }
  catch (error) {
    console.error("Error in POST request:", error);
    return new Response("Error generating info", { status: 500 });
  }
}

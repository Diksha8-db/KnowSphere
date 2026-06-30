import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function run() {
  try {
    const response = await genAI.models.embedContent({
      model: "gemini-embedding-001",
      contents: "Hello world",
      config: {
        outputDimensionality: 768,
      }
    });
    console.log("Vector length:", response.embeddings[0]?.values?.length);
  } catch (err) {
    console.error("Error:", err);
  }
}

run();

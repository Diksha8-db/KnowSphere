import { DataAPIClient } from "@datastax/astra-db-ts";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { techData } from "./techData.js";

dotenv.config();

const {
  ASTRA_DB_NAMESPACE,
  ASTRA_DB_COLLECTION,
  ASTRA_DB_API_ENDPOINT,
  ASTRA_DB_APPLICATION_TOKEN,
  GEMINI_API_KEY
} = process.env;

if (!ASTRA_DB_APPLICATION_TOKEN || !ASTRA_DB_API_ENDPOINT || !ASTRA_DB_COLLECTION) {
  console.error("Missing Astra DB configuration in environment variables.");
  process.exit(1);
}

if (!GEMINI_API_KEY) {
  console.error("Missing GEMINI_API_KEY in environment variables.");
  process.exit(1);
}

const genAI = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
const client = new DataAPIClient(ASTRA_DB_APPLICATION_TOKEN);
const db = client.db(ASTRA_DB_API_ENDPOINT, { keyspace: ASTRA_DB_NAMESPACE });

async function createCollection() {
  try {
    console.log(`Checking/Creating collection: ${ASTRA_DB_COLLECTION}...`);
    try {
      console.log("Dropping existing empty collection to resolve dimension mismatch (aiming for 768)...");
      await db.dropCollection(ASTRA_DB_COLLECTION);
      console.log("Collection dropped successfully.");
    } catch (e) {
      console.log("Drop collection gracefully ignored/skipped:", e instanceof Error ? e.message : e);
    }
    const res = await db.createCollection(ASTRA_DB_COLLECTION, {
      vector: {
        dimension: 768,
        metric: "dot_product",
      }
    });
    console.log("Collection structure configured successfully:", res);
  } catch (error: unknown) {
    // If collection already exists, it might throw an error or just log. We handle gracefully.
    const message = error instanceof Error ? error.message : String(error);
    console.log("Collection status:", message);
  }
}

async function seedData() {
  try {
    const collection = db.collection(ASTRA_DB_COLLECTION);
    console.log(`Starting to seed ${techData.length} records...`);

    for (let i = 0; i < techData.length; i++) {
      const chunk = techData[i];
      console.log(`[${i + 1}/${techData.length}] Generating embedding for: "${chunk.substring(0, 50)}..."`);
      
      const embeddingResponse = await genAI.models.embedContent({
        model: "gemini-embedding-001",
        contents: chunk,
        config: {
          outputDimensionality: 768
        }
      });

      const vector = embeddingResponse.embeddings?.[0]?.values;
      if (!vector) {
        console.error(`Failed to generate embedding for chunk: ${i}`);
        continue;
      }

      console.log(`[${i + 1}/${techData.length}] Inserting into Astra DB...`);
      const res = await collection.insertOne({
        $vector: vector,
        text: chunk,
        category: "technology_overview",
        seededAt: new Date().toISOString()
      });

      console.log(`[${i + 1}/${techData.length}] Inserted successfully:`, res.insertedId);
    }

    console.log("Seeding process completed!");
  } catch (error) {
    console.error("Error during seeding process:", error);
  }
}

async function countRecords() {
  try {
    const collection = db.collection(ASTRA_DB_COLLECTION);
    const count = await collection.estimatedDocumentCount();
    console.log(`Total documents in collection '${ASTRA_DB_COLLECTION}': ${count}`);
  } catch (error) {
    console.error("Error counting documents:", error);
  }
}

(async () => {
  await createCollection();
  await seedData();
  await countRecords();
})();

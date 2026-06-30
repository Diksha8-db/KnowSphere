import { DataAPIClient} from "@datastax/astra-db-ts";
// import {WebBaseLoader} from "langchain/document_loaders/web/base" (deprecated)
// using google gemini api
import {GoogleGenAI} from "@google/genai";

// to split larger body into smaller chunks
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

import dotenv from "dotenv";

dotenv.config();

const {
    ASTRA_DB_NAMESPACE,
    ASTRA_DB_COLLECTION,
    ASTRA_DB_API_ENDPOINT,
    ASTRA_DB_APPLICATION_TOKEN,
    GEMINI_API_KEY
} = process.env

const genAI = new GoogleGenAI({apiKey : GEMINI_API_KEY});

type SimilarityMetric = "dot_product" | "cosine" | "euclidean"

// const TechDataSource = [
//     "https://techlomedia.in/news/",
//     "https://feeds.arstechnica.com/arstechnica/technology-lab",
//     "https://www.theverge.com/",
//     "https://analyticsindiamag.com/news/india-tech/",
//     "https://bluesoft.com/blog/the-top-10-tech-trends-in-2025",
//     "https://www.geeksforgeeks.org/blogs/top-programming-languages/"
// ];

const TechDataSource = [
  "https://techcrunch.com/feed/",
  "https://www.theverge.com/rss/index.xml",
  "https://feeds.arstechnica.com/arstechnica/index/",
  "https://www.analyticsvidhya.com/blog/feed/",
  "https://towardsdatascience.com/feed",
  "https://developers.googleblog.com/feeds/posts/default",
  "https://dev.to/feed",
  "https://www.geeksforgeeks.org/feed/",
  "https://huggingface.co/blog/feed.xml"
];


const client = new DataAPIClient(ASTRA_DB_APPLICATION_TOKEN)

const db = client.db(ASTRA_DB_API_ENDPOINT, { keyspace : ASTRA_DB_NAMESPACE })

const splitter = new RecursiveCharacterTextSplitter({
    chunkSize : 512,
    chunkOverlap : 100
})

const createCollection = async(SimilarityMetric : SimilarityMetric = "dot_product") => {
    try {
        const res = await db.createCollection(ASTRA_DB_COLLECTION, {
            vector : {
               dimension : 768,
               metric : SimilarityMetric,
            }
        });
        console.log("Collection created successfully:", res);
    } catch (error: unknown) {
        console.log("Collection status/creation check:", error instanceof Error ? error.message : error);
    }
  }

  console.log(createCollection)

  async function scrapePage(url: string): Promise<string> {
    try {
      console.log("Scraping:", url);
      const response = await fetch(url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "en-US,en;q=0.5",
          "Connection": "keep-alive",
        },
      });
      
  
      if (!response.ok) {
        console.error(`HTTP error ${response.status} for ${url}`);
        return "";
      }
  
      const html = await response.text();
      // Strip HTML tags & compress whitespace
      const cleanText = html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
      console.log(`Scraped ${url} (${cleanText.length} chars)`);
      return cleanText.slice(0, 20000); 
    } 
    catch (error: unknown) {
      if (error instanceof Error) {
        console.error(`Failed to scrape ${url}:`, error.message);
      } else {
        console.error(`Failed to scrape ${url}:`, error);
      }
      return "";
    }
  }

const loadSampleData = async() => {
    const collection = db.collection(ASTRA_DB_COLLECTION)
    for await (const url of TechDataSource){
        const content = await scrapePage(url);
        if (!content) {
            console.log("Skipping empty scrape content for:", url);
            continue;
        }
        
        const dataChunks = await splitter.splitText(content);

        for await (const chunk of dataChunks){
            try {
                const embedding = await genAI.models.embedContent({
                    model : "gemini-embedding-001",
                    contents : chunk,
                    config: {
                        outputDimensionality: 768
                    }
                });

                const vector = embedding.embeddings?.[0]?.values;
                if (!vector) {
                    console.error("No embedding vector generated for chunk.");
                    continue;
                }

                const res = await collection.insertOne({
                    $vector : vector,
                    text : chunk
                });

                console.log("Inserted chunk:", res.insertedId);
            } catch (err) {
                console.error("Error embedding/inserting chunk:", err instanceof Error ? err.message : err);
            }
        }
    }
}

const countRec = async() => {
  try {
    const collection =  db.collection(ASTRA_DB_COLLECTION);
    const count = await collection.estimatedDocumentCount({});
    console.log("Total is ", count); // 1000+ records
  } 
  catch (error) {
    console.error("Error counting documents:", error);
  }
}

(async () => {
  await createCollection();
  await loadSampleData();
  await countRec();
})();

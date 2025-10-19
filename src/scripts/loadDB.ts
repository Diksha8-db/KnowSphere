import { DataAPIClient, Db } from "@datastax/astra-db-ts";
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

const TechDataSource = [
    "https://techlomedia.in/news/",
    "https://feeds.arstechnica.com/arstechnica/technology-lab",
    "https://www.theverge.com/",
    "https://analyticsindiamag.com/news/india-tech/",
    "https://bluesoft.com/blog/the-top-10-tech-trends-in-2025",
    "https://www.geeksforgeeks.org/blogs/top-programming-languages/"
];
  

const client = new DataAPIClient(ASTRA_DB_APPLICATION_TOKEN)

const db = client.db(ASTRA_DB_API_ENDPOINT, { keyspace : ASTRA_DB_NAMESPACE })

const splitter = new RecursiveCharacterTextSplitter({
    chunkSize : 512,
    chunkOverlap : 100
})

const createCollection = async(SimilarityMetric : SimilarityMetric = "dot_product") => {
    const res = await db.createCollection(ASTRA_DB_COLLECTION, {
        vector : {
           dimension : 768,
           metric : SimilarityMetric,
        }
    })

    console.log(res);
  }

  async function scrapePage(url: string): Promise<string> {
    try {
      console.log("Scraping:", url);
      const response = await fetch(url, {
        headers: { "User-Agent": "Mozilla/5.0" },
      });
  
      if (!response.ok) {
        console.error(`HTTP error ${response.status} for ${url}`);
        return "";
      }
  
      const html = await response.text();
      // Strip HTML tags & compress whitespace
      const cleanText = html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
      console.log(`✅ Scraped ${url} (${cleanText.length} chars)`);
      return cleanText.slice(0, 20000); 
    } 
    catch (error: any) {
      console.error(`Failed to scrape ${url}:`, error.message);
      return "";
    }
  }

const loadSampleData = async() => {
    const collection = db.collection(ASTRA_DB_COLLECTION)
    for await (const url of TechDataSource){
        const content = await scrapePage(url);
        
        const dataChunks = await splitter.splitText(content);

        for await (const chunk of dataChunks){
            const embedding = await genAI.models.embedContent({
                model : "gemini-embedding-001",
                contents : chunk,
            });

            const vector = embedding.embeddings.values;

            const res = await collection.insertOne({
                $vector : vector,
                text : chunk
            });

            console.log(res);
        }
    }
}

loadSampleData()

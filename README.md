# 🌐 KnowSphere – A RAG-Based Chatbot

An intelligent chatbot built with **Next.js**, **LangChain**, **Gemini (Google GenAI)**, and **Astra DB**, designed to answer technical questions using real-world documentation and sources.

---
## 🔗 Try it out :

👉 **[Click here to try it out](https://know-sphere-wnl9.vercel.app/)**

---

## 🚀 Project Objective

Build a fully functional RAG chatbot that can:
- Retrieve contextually relevant information from a document source using vector search.
- Generate accurate, informative, and contextual responses using RAG.
- Allow user authentication.
- Enforce per-user rate limiting (3 requests per minute).
- Be deployed online using **Vercel**.

---

## 🛠️ Features

- ✨ RAG-powered question answering
- 🔐 User authentication (JWT)
- ⏱️ Rate limiting (3 requests/min)
- 🖥️ Responsive UI using **Tailwind CSS**, **Framer Motion**
- ☁️ Deployed on Vercel

---

## 📚 Tech Stack

| Feature | Technology |
|--------|------------|
| Framework | [Next.js](https://nextjs.org/) |
| Language | TypeScript |
| RAG Model | [Gemini API](https://ai.google.dev/gemini-api/docs/quickstart#javascript) |
| Embeddings | [Gemini Embedding API](https://ai.google.dev/gemini-api/docs/embeddings) |
| Vector DB | [Chroma / Weaviate / Pinecone / FAISS](https://www.educative.io/courses/vector-database/introduction-to-vector-databases-and-embeddings) |
| Authentication | JWT  |
| Rate Limiting | Upstash Redis |
| UI Motion | Framer Motion |
| Deployment | [Vercel](https://vercel.com/) |

---

## Libraries used :

| Library/Tool                | Purpose                                                              |
|-----------------------------|----------------------------------------------------------------------|
| `Next.js 15`                | React-based web framework for server-side rendering and routing     |
| `LangChain` (`@langchain/...`) | Text processing and LLM interaction utilities                     |
| `@google/genai`             | Gemini API SDK for chat and embeddings                              |
| `@datastax/astra-db-ts`     | Astra DB TypeScript client for vector search                        |
| `Puppeteer`                 |  Web scraping for extra content                           |
| `Upstash\Redis`             | Request rate limiting (3 requests per minute)   |
| `Mongoose`                  | MongoDB object modeling (used for user auth and chat history)       |
| `jsonwebtoken` / `bcryptjs`| User auth and token handling                                         |
| `Tailwind CSS`              | Styling framework                                                    |
| `Framer Motion`              | Motion, animation (improves user interactivity)                      |   
| `react-toast`, `lucide-react`| UI feedback & icons                                                  |


## 📄 How It Works

1. **Document Ingestion**  
   - Source documents (Wikipedia, XML files and other tech source/docs) are embedded using Gemini Embedding API.
   - These embeddings are stored in a **vector database**.

2. **Authentication**  
   - Users must sign up or log in to use the chatbot.
   - JWT is used for secure authentication.

3. **Query Handling**  
   - The user enters a query in the chatbot.
   - The query is embedded and matched with the most relevant documents from the vector database.
   - Contextual chunks are passed along with the query to Gemini's model to generate a response.

4. **Rate Limiting**  
   - Each user is allowed up to 3 queries per minute.
   - Exceeding the limit temporarily disables input.

5. **New Chat Button**
   - Refreshes the entire page to create a new page

6. **Chat Storage(Implementing soon)**
   - Stores the chat per session in the sidebar
---

# Flow Overview
```scss
User Login -> User Dashboard -> User Query -> Embedding (Gemini) → Vector Search (Astra DB)
→ Context Injection → Gemini Chat Model → Streamed Response
```

## 📸 Screenshots

### Landing Page
<img width="1755" height="897" alt="image" src="https://github.com/user-attachments/assets/86b4dff9-3845-4e0a-a9cf-64c6e823f714" />

### Dashboard
<img width="1755" height="847" alt="image" src="https://github.com/user-attachments/assets/08287e80-8b1f-46a5-85f1-799cc0b426dd" />

---

## 🧪 Running the Project Locally

### 1.  Installation

```bash
git clone https://github.com/Diksha8-db/KnowSphere

cd knowsphere

npm install
```
If you face any dependency issues , use :
```bash
npm install ---legacy-peer-deps
```

### 2. Configure environment variable
 - Create a .env file in the root:
 ```env
ASTRA_DB_NAMESPACE=your_namespace
ASTRA_DB_COLLECTION=your_collection
ASTRA_DB_API_ENDPOINT=your_astra_db_endpoint
ASTRA_DB_APPLICATION_TOKEN=your_astra_db_token
GEMINI_API_KEY=your_gemini_api_key
MONGODB_URI=your_mongodb_uri
JWT_TOKEN_SECRET=jwt_secret
UPSTASH_REDIS_REST_URL=your_redis_rest_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_rest_token
 ```

 ### 3. Run in Development Mode

 ```bash
 npm run dev
      or
 yarn run dev
 ```

 

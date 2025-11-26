# BUBT AI Assistant - System Architecture & Flow

## 📋 Table of Contents
1. [Overview](#overview)
2. [Complete Flow: Question to Answer](#complete-flow-question-to-answer)
3. [Project Structure](#project-structure)
4. [File-by-File Explanation](#file-by-file-explanation)
5. [Data Flow Diagram](#data-flow-diagram)

---

## 🎯 Overview

This is a **Retrieval Augmented Generation (RAG)** system that:
- Stores BUBT university information as vector embeddings
- Searches for relevant information when you ask a question
- Uses Google's Gemini AI to generate answers based on retrieved context

**Key Technologies:**
- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **Backend**: Node.js + Express + TypeScript
- **AI**: Google Gemini API (for embeddings & LLM)
- **Vector Store**: Custom FAISS-like implementation (JSON-based)

---

## 🔄 Complete Flow: Question to Answer

### **Step 1: User Types Question** 
**File**: `frontend/src/components/InputBox.tsx`
- User types question in the input box
- Clicks "Send" button

### **Step 2: Frontend Captures Question**
**File**: `frontend/src/components/ChatInterface.tsx` (Line 23-36)
```typescript
const handleSend = async (text: string) => {
  // Creates user message object
  const userMessage: Message = {
    id: Date.now().toString(),
    text: trimmed,
    isUser: true,
    timestamp: new Date(),
  };
  
  // Adds to messages state (shows in UI)
  setMessages((prev) => [...prev, userMessage]);
  
  // Calls API
  const response = await api.askQuestion(trimmed);
}
```

### **Step 3: Frontend Makes API Call**
**File**: `frontend/src/services/api.ts` (Line 34-47)
```typescript
async askQuestion(question: string, topK: number = 5): Promise<ChatResponse> {
  // HTTP POST request to backend
  const response = await axios.post(`${this.baseURL}/chat/ask`, {
    question,
    topK,
  });
  return response.data;
}
```
- **HTTP Request**: `POST http://localhost:5000/api/chat/ask`
- **Payload**: `{ question: "What is the tuition fee for CSE?", topK: 5 }`

### **Step 4: Backend Receives Request**
**File**: `backend/src/index.ts` (Line 38-39)
- Express server receives the request
- Routes to: `/api/chat/ask`

**File**: `backend/src/routes/chat.ts` (Line 12-38)
```typescript
router.post('/ask', async (req: Request, res: Response) => {
  const { question, topK } = req.body;
  
  // Get RAG service from app locals
  const ragService = req.app.locals.ragService;
  
  // Process through RAG pipeline
  const response = await ragService.ask(question, topK || 5);
  
  // Send response back
  res.json({
    answer: response.answer,
    sources: response.sources,
    relevantChunks: response.relevantChunks,
  });
});
```

### **Step 5: RAG Service Processes Question**
**File**: `backend/src/services/ragService.ts` (Line 37-66)

#### **5a. Generate Embedding for Question**
```typescript
// Line 39: Convert question to vector
const queryEmbedding = await this.embeddingService.generateEmbedding(question);
```

**File**: `backend/src/services/embeddingService.ts` (Line 25-67)
- Calls **Gemini Embedding API** (`text-embedding-004`)
- Converts question text → numerical vector (e.g., 768 dimensions)
- Example: "What is the tuition fee?" → `[0.123, -0.456, 0.789, ...]`

#### **5b. Search Vector Store**
```typescript
// Line 42: Find similar chunks
const searchResults = await this.vectorStore.search(queryEmbedding, topK);
```

**File**: `backend/src/services/vectorStore.ts` (Line 45-63)
- Loads all stored vectors from `data/faiss_index.json`
- Calculates **cosine similarity** between question vector and all stored vectors
- Returns top K (e.g., 5) most similar chunks
- Example: Finds chunks about "CSE tuition fees", "fee structure", etc.

#### **5c. Build Context**
```typescript
// Line 53: Combine retrieved chunks into context
const context = this.buildContext(searchResults);
```

**File**: `backend/src/services/ragService.ts` (Line 71-77)
- Combines top K chunks into a single context string
- Format: `[Source: BUBT-Tuition-Fees-Manual, Chunk 0]\n...text...\n\n---\n\n[Source: ...]`

#### **5d. Generate Answer with Gemini**
```typescript
// Line 56: Generate answer using LLM
const answer = await this.generateAnswer(question, context);
```

**File**: `backend/src/services/ragService.ts` (Line 82-101)
- Builds prompt with:
  - **System Prompt** (`backend/src/prompts/systemPrompt.ts`): Instructions for AI behavior
  - **User Prompt** (`backend/src/prompts/userPromptTemplate.ts`): Question + Context
- Calls **Gemini LLM API** (`gemini-2.5-flash`)
- AI generates answer based on context
- Returns final answer text

### **Step 6: Response Sent Back**
**File**: `backend/src/routes/chat.ts` (Line 26-30)
```typescript
res.json({
  answer: "The tuition fee for CSE is...",
  sources: ["BUBT-Tuition-Fees-Manual"],
  relevantChunks: 5,
});
```

### **Step 7: Frontend Displays Answer**
**File**: `frontend/src/components/ChatInterface.tsx` (Line 41-48)
```typescript
const botMessage: Message = {
  id: (Date.now() + 1).toString(),
  text: response.answer,
  isUser: false,
  timestamp: new Date(),
};

setMessages((prev) => [...prev, botMessage]);
```

**File**: `frontend/src/components/MessageList.tsx`
- Renders the bot message in a styled chat bubble
- Formats markdown (bold text with `**`)
- Shows timestamp

---

## 📁 Project Structure

```
BUBT AI assistant/
│
├── frontend/                    # React Frontend
│   ├── src/
│   │   ├── App.tsx             # Main app component (layout, header)
│   │   ├── components/
│   │   │   ├── ChatInterface.tsx    # Chat state management
│   │   │   ├── MessageList.tsx      # Message rendering
│   │   │   └── InputBox.tsx         # Input field
│   │   ├── services/
│   │   │   └── api.ts          # API client (axios)
│   │   └── types/
│   │       └── index.ts        # TypeScript types
│   └── package.json
│
├── backend/                     # Node.js Backend
│   ├── src/
│   │   ├── index.ts            # Express server setup
│   │   ├── routes/
│   │   │   ├── chat.ts         # /api/chat/ask endpoint
│   │   │   ├── add-text.ts     # /api/add-text endpoint
│   │   │   ├── embed.ts        # /api/embed/embed-data (PDF)
│   │   │   └── scrape.ts       # /api/scrape (web scraping)
│   │   ├── services/
│   │   │   ├── ragService.ts        # RAG pipeline orchestration
│   │   │   ├── embeddingService.ts  # Gemini embedding API calls
│   │   │   └── vectorStore.ts       # Vector storage & search
│   │   ├── prompts/
│   │   │   ├── systemPrompt.ts      # AI behavior instructions
│   │   │   └── userPromptTemplate.ts # Prompt template
│   │   ├── utils/
│   │   │   ├── textChunker.ts       # Text splitting logic
│   │   │   ├── pdfParser.ts         # PDF text extraction
│   │   │   └── websiteScraper.ts    # Web scraping logic
│   │   └── config/
│   │       └── gemini.ts       # Gemini API configuration
│   ├── scripts/
│   │   ├── add-fee-info.js     # Script to add fee info to DB
│   │   ├── scrape-bubt-single.js # Scrape BUBT website
│   │   └── ... (other utility scripts)
│   ├── data/
│   │   └── faiss_index.json    # Vector database (stored here)
│   └── package.json
│
└── README.md
```

---

## 📄 File-by-File Explanation

### **Frontend Files**

#### `frontend/src/App.tsx`
- **Purpose**: Main application component
- **What it does**: 
  - Sets up page layout (header, background, styling)
  - Renders `<ChatInterface />` component
- **Key Code**: Layout structure, CSS classes

#### `frontend/src/components/ChatInterface.tsx`
- **Purpose**: Chat state management and orchestration
- **What it does**:
  - Manages `messages` state (array of user/bot messages)
  - Handles `handleSend()` function (triggers API call)
  - Shows loading state while waiting for response
  - Displays error messages if API fails
- **Key State**: `messages`, `isLoading`, `error`
- **Key Function**: `handleSend()` → calls `api.askQuestion()`

#### `frontend/src/components/InputBox.tsx`
- **Purpose**: Input field for typing questions
- **What it does**:
  - Textarea for user input
  - "Send" button
  - Calls `onSend()` callback when submitted
- **Key Props**: `onSend: (text: string) => void`

#### `frontend/src/components/MessageList.tsx`
- **Purpose**: Renders chat messages
- **What it does**:
  - Maps through `messages` array
  - Renders user messages (white bubble, right-aligned)
  - Renders bot messages (blue gradient bubble, left-aligned)
  - Parses markdown (`**bold**` → `<strong>bold</strong>`)
  - Formats lists and paragraphs
- **Key Function**: `renderTextSegments()` for markdown parsing

#### `frontend/src/services/api.ts`
- **Purpose**: HTTP client for backend API
- **What it does**:
  - `askQuestion()`: POST to `/api/chat/ask`
  - `embedPDF()`: POST to `/api/embed/embed-data`
  - `checkHealth()`: GET `/api/health`
- **Uses**: Axios for HTTP requests

---

### **Backend Files**

#### `backend/src/index.ts`
- **Purpose**: Express server entry point
- **What it does**:
  - Creates Express app
  - Initializes `VectorStore` and `RAGService`
  - Loads existing vectors from disk
  - Sets up routes (`/api/chat`, `/api/embed`, etc.)
  - Starts server on port 5000
- **Key Code**: Server setup, middleware, route mounting

#### `backend/src/routes/chat.ts`
- **Purpose**: Chat API endpoint
- **What it does**:
  - Handles `POST /api/chat/ask`
  - Validates request (checks for `question` field)
  - Gets `ragService` from `app.locals`
  - Calls `ragService.ask(question, topK)`
  - Returns JSON response with `answer`, `sources`, `relevantChunks`
- **Key Function**: `router.post('/ask', ...)`

#### `backend/src/services/ragService.ts`
- **Purpose**: RAG pipeline orchestration
- **What it does**:
  - **Step 1**: Generate embedding for question (`embeddingService.generateEmbedding()`)
  - **Step 2**: Search vector store (`vectorStore.search()`)
  - **Step 3**: Build context from results (`buildContext()`)
  - **Step 4**: Generate answer with Gemini (`generateAnswer()`)
- **Key Method**: `ask(question: string, topK: number)`
- **Dependencies**: `EmbeddingService`, `VectorStore`, `getLLMModel()`

#### `backend/src/services/embeddingService.ts`
- **Purpose**: Convert text to vectors using Gemini
- **What it does**:
  - `generateEmbedding(text)`: Single text → vector
  - `generateEmbeddings(texts[])`: Multiple texts → vectors
  - Calls Gemini Embedding API (`text-embedding-004`)
  - Has fallback method if API fails (hash-based, not recommended)
- **Key Method**: `generateEmbedding()` → returns `number[]`

#### `backend/src/services/vectorStore.ts`
- **Purpose**: Store and search vectors
- **What it does**:
  - `addVectors()`: Store vectors + chunks in memory
  - `search()`: Find similar vectors using cosine similarity
  - `save()`: Save to `data/faiss_index.json`
  - `load()`: Load from `data/faiss_index.json`
- **Key Method**: `search(queryVector, topK)` → returns top K similar chunks
- **Algorithm**: Cosine similarity (dot product / (normA * normB))

#### `backend/src/prompts/systemPrompt.ts`
- **Purpose**: Define AI behavior
- **What it does**:
  - Sets rules: "Only use information from context"
  - Sets tone: "Professional but friendly"
  - Prevents hallucination: "Don't make up information"
- **Content**: String constant exported as `SYSTEM_PROMPT`

#### `backend/src/prompts/userPromptTemplate.ts`
- **Purpose**: Build user prompt with context
- **What it does**:
  - Takes `question` and `context`
  - Formats into prompt: "Based on context, answer question"
  - Adds instructions: "Don't mention source names"
- **Key Function**: `buildUserPrompt({ question, context })`

#### `backend/src/routes/add-text.ts`
- **Purpose**: Add text directly to knowledge base
- **What it does**:
  - Handles `POST /api/add-text`
  - Chunks text using `TextChunker`
  - Generates embeddings using `EmbeddingService`
  - Stores in `VectorStore`
  - Saves to disk
- **Used by**: `scripts/add-fee-info.js`

#### `backend/src/utils/textChunker.ts`
- **Purpose**: Split large text into smaller chunks
- **What it does**:
  - `chunkText()`: Split by words (with overlap)
  - `chunkBySentences()`: Split by sentences (better for semantic meaning)
  - Maintains overlap between chunks (200 chars) for context
- **Key Method**: `chunkBySentences(text, source)` → returns `Chunk[]`

---

### **Scripts**

#### `backend/scripts/add-fee-info.js`
- **Purpose**: Add fee information to vector database
- **What it does**:
  - Contains `FEE_INFO` constant (all fee data)
  - POSTs to `/api/add-text` endpoint
  - Backend chunks, embeds, and stores the data
- **Usage**: `node scripts/add-fee-info.js`

#### `backend/scripts/scrape-bubt-single.js`
- **Purpose**: Scrape BUBT website and add to knowledge base
- **What it does**:
  - Scrapes list of URLs from BUBT website
  - Extracts text content
  - POSTs to `/api/add-text` for each page
- **Usage**: `node scripts/scrape-bubt-single.js`

---

## 🔀 Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER ASKS QUESTION                        │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│  frontend/src/components/InputBox.tsx                           │
│  - User types question                                          │
│  - Clicks "Send"                                                │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│  frontend/src/components/ChatInterface.tsx                      │
│  - handleSend() called                                          │
│  - Creates userMessage object                                   │
│  - Calls api.askQuestion(question)                              │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│  frontend/src/services/api.ts                                   │
│  - axios.post('/api/chat/ask', { question, topK })              │
│  - HTTP POST request to backend                                 │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│  backend/src/index.ts                                           │
│  - Express server receives request                              │
│  - Routes to /api/chat/ask                                      │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│  backend/src/routes/chat.ts                                     │
│  - Validates request                                            │
│  - Gets ragService from app.locals                              │
│  - Calls ragService.ask(question, topK)                         │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│  backend/src/services/ragService.ts                             │
│                                                                  │
│  STEP 1: Generate Embedding                                     │
│  ┌────────────────────────────────────────────┐                │
│  │ embeddingService.generateEmbedding(question)│                │
│  └────────────────────┬───────────────────────┘                │
│                       │                                          │
│                       ▼                                          │
│  ┌────────────────────────────────────────────┐                │
│  │ backend/src/services/embeddingService.ts   │                │
│  │ - Calls Gemini Embedding API               │                │
│  │ - text → vector (768 dimensions)           │                │
│  └────────────────────┬───────────────────────┘                │
│                       │                                          │
│  STEP 2: Search Vector Store                                    │
│  ┌────────────────────────────────────────────┐                │
│  │ vectorStore.search(queryEmbedding, topK)   │                │
│  └────────────────────┬───────────────────────┘                │
│                       │                                          │
│                       ▼                                          │
│  ┌────────────────────────────────────────────┐                │
│  │ backend/src/services/vectorStore.ts        │                │
│  │ - Loads vectors from data/faiss_index.json │                │
│  │ - Calculates cosine similarity             │                │
│  │ - Returns top K similar chunks             │                │
│  └────────────────────┬───────────────────────┘                │
│                       │                                          │
│  STEP 3: Build Context                                          │
│  ┌────────────────────────────────────────────┐                │
│  │ buildContext(searchResults)                │                │
│  │ - Combines chunks into context string      │                │
│  └────────────────────┬───────────────────────┘                │
│                       │                                          │
│  STEP 4: Generate Answer                                        │
│  ┌────────────────────────────────────────────┐                │
│  │ generateAnswer(question, context)          │                │
│  └────────────────────┬───────────────────────┘                │
│                       │                                          │
│                       ▼                                          │
│  ┌────────────────────────────────────────────┐                │
│  │ backend/src/prompts/systemPrompt.ts        │                │
│  │ + userPromptTemplate.ts                    │                │
│  │ - Builds full prompt                       │                │
│  └────────────────────┬───────────────────────┘                │
│                       │                                          │
│                       ▼                                          │
│  ┌────────────────────────────────────────────┐                │
│  │ Gemini LLM API (gemini-2.5-flash)          │                │
│  │ - Generates answer based on context        │                │
│  └────────────────────┬───────────────────────┘                │
│                       │                                          │
│                       ▼                                          │
│  Returns: { answer, sources, relevantChunks }                   │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│  backend/src/routes/chat.ts                                     │
│  - res.json({ answer, sources, relevantChunks })                │
│  - Sends JSON response back to frontend                         │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│  frontend/src/services/api.ts                                   │
│  - Receives response.data                                       │
│  - Returns ChatResponse object                                  │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│  frontend/src/components/ChatInterface.tsx                      │
│  - Creates botMessage object                                    │
│  - Adds to messages state                                       │
│  - Triggers re-render                                           │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│  frontend/src/components/MessageList.tsx                        │
│  - Renders bot message in chat bubble                           │
│  - Formats markdown, lists, etc.                                │
│  - Displays to user                                             │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🎓 Key Concepts

### **1. RAG (Retrieval Augmented Generation)**
- **Retrieval**: Search for relevant information from knowledge base
- **Augmented**: Add that information as context
- **Generation**: Use AI to generate answer based on context

### **2. Vector Embeddings**
- Text converted to numbers (vector)
- Similar texts have similar vectors
- Used for semantic search (not just keyword matching)

### **3. Cosine Similarity**
- Measures how similar two vectors are
- Range: -1 to 1 (1 = identical, 0 = unrelated)
- Formula: `dot(A, B) / (norm(A) * norm(B))`

### **4. Chunking**
- Large documents split into smaller pieces
- Overlap between chunks maintains context
- Each chunk embedded separately

### **5. Prompt Engineering**
- **System Prompt**: Defines AI behavior (rules, tone)
- **User Prompt**: Contains question + context
- Combined → Full prompt sent to Gemini

---

## 🚀 Summary

**When you ask a question:**
1. Frontend sends HTTP POST to backend
2. Backend converts question to vector (embedding)
3. Backend searches vector database for similar chunks
4. Backend builds context from top K chunks
5. Backend sends context + question to Gemini LLM
6. Gemini generates answer based on context
7. Backend sends answer back to frontend
8. Frontend displays answer in chat UI

**Files involved in order:**
1. `InputBox.tsx` → User input
2. `ChatInterface.tsx` → State management
3. `api.ts` → HTTP request
4. `index.ts` → Server routing
5. `chat.ts` → API endpoint
6. `ragService.ts` → RAG pipeline
7. `embeddingService.ts` → Question embedding
8. `vectorStore.ts` → Vector search
9. `ragService.ts` → Context building
10. `ragService.ts` → Answer generation (Gemini)
11. `chat.ts` → Response
12. `api.ts` → Response handling
13. `ChatInterface.tsx` → State update
14. `MessageList.tsx` → UI rendering

---

**That's how your BUBT AI Assistant works! 🎉**


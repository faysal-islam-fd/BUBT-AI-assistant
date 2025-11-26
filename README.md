# University ChatBOT - RAG System

A Retrieval Augmented Generation (RAG) chatbot system for universities, built with MERN stack and Gemini AI.

## 🏗️ Project Structure

```
university-chatbot/
├── backend/                 # Node.js + Express + TypeScript backend
│   ├── src/
│   │   ├── config/         # Configuration files (Gemini API)
│   │   ├── services/       # Core services (RAG, Embeddings, Vector Store)
│   │   ├── utils/          # Utilities (PDF Parser, Text Chunker)
│   │   ├── routes/         # API routes
│   │   ├── prompts/        # System prompts and templates
│   │   └── index.ts        # Entry point
│   ├── data/               # Vector store data (auto-generated)
│   ├── uploads/            # Temporary PDF uploads (auto-generated)
│   └── package.json
│
└── frontend/               # React + TypeScript + Tailwind frontend
    ├── src/
    │   ├── components/     # React components
    │   ├── services/       # API service
    │   ├── types/          # TypeScript types
    │   └── App.tsx         # Main app component
    └── package.json
```

## 🚀 Quick Start

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Gemini API Key ([Get it here](https://makersuite.google.com/app/apikey))

### 1. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:

```env
PORT=5000
GEMINI_API_KEY=your_gemini_api_key_here
VECTOR_DB_TYPE=faiss
FAISS_INDEX_PATH=./data/faiss_index
EMBEDDINGS_MODEL=text-embedding-004
LLM_MODEL=gemini-1.5-flash
```

Start the backend:

```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### 2. Frontend Setup

```bash
cd frontend
npm install
```

Create a `.env` file in the `frontend` directory (optional):

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend will run on `http://localhost:3000` (Vite dev server)

## 📚 How to Add New PDFs

### Method 1: Using API (Recommended)

Use a tool like Postman or curl to upload PDFs:

```bash
curl -X POST http://localhost:5000/api/embed/embed-data \
  -F "pdf=@/path/to/your/university-document.pdf"
```

### Method 2: Using Frontend (Future Enhancement)

A file upload UI can be added to the frontend for easier PDF management.

### What Happens When You Upload a PDF?

1. **PDF Parsing**: The PDF is parsed and text is extracted
2. **Text Chunking**: Text is split into smaller chunks (1000 characters with 200 character overlap)
3. **Embedding Generation**: Each chunk is converted to a vector embedding using Gemini
4. **Vector Storage**: Embeddings are stored in the vector database (FAISS)
5. **Index Saved**: The vector index is saved to disk for future use

## 🔍 How Embedding and Search Works

### Embedding Process

1. **Text Chunking**: Large documents are split into smaller, manageable chunks
   - Chunk size: 1000 characters
   - Overlap: 200 characters (to maintain context)

2. **Vector Generation**: Each chunk is converted to a numerical vector (embedding)
   - Uses Gemini's embedding model (`text-embedding-004` or `embedding-001`)
   - Embeddings capture semantic meaning of the text

3. **Storage**: Vectors are stored in a vector database
   - Uses cosine similarity for search
   - Fast retrieval of similar content

### Search Process (RAG Pipeline)

When a user asks a question:

1. **Query Embedding**: The question is converted to an embedding vector
2. **Similarity Search**: The system searches for the most similar chunks (top 5 by default)
3. **Context Building**: Relevant chunks are combined into a context
4. **LLM Generation**: Gemini LLM generates an answer based on the context
5. **Response**: The answer is returned with source citations

## 🎯 API Endpoints

### POST `/api/embed/embed-data`

Upload and process a PDF file.

**Request:**
- Method: POST
- Content-Type: multipart/form-data
- Body: `pdf` (file)

**Response:**
```json
{
  "message": "PDF processed and embedded successfully",
  "chunks": 150,
  "vectors": 150,
  "source": "university-handbook.pdf"
}
```

### POST `/api/chat/ask`

Ask a question to the chatbot.

**Request:**
```json
{
  "question": "What are the admission requirements?",
  "topK": 5
}
```

**Response:**
```json
{
  "answer": "Based on the university documents...",
  "sources": ["admission-guide.pdf", "handbook.pdf"],
  "relevantChunks": 5
}
```

### GET `/api/health`

Check API health and vector count.

**Response:**
```json
{
  "status": "ok",
  "vectors": 1500
}
```

## 🧩 Key Components Explained

### Backend Components

#### 1. **TextChunker** (`src/utils/textChunker.ts`)
- Splits large documents into smaller chunks
- Maintains context with overlapping chunks
- Supports sentence-based chunking for better semantic meaning

#### 2. **PDFParser** (`src/utils/pdfParser.ts`)
- Extracts text from PDF files
- Handles both file paths and buffers

#### 3. **EmbeddingService** (`src/services/embeddingService.ts`)
- Generates embeddings using Gemini API
- Processes multiple texts in batches
- Includes fallback method for testing

#### 4. **VectorStore** (`src/services/vectorStore.ts`)
- Stores and searches vector embeddings
- Uses cosine similarity for search
- Saves/loads index from disk

#### 5. **RAGService** (`src/services/ragService.ts`)
- Implements the complete RAG pipeline
- Combines retrieval and generation
- Manages prompts and context

### Frontend Components

#### 1. **ChatInterface** (`src/components/ChatInterface.tsx`)
- Main chat container
- Manages message state
- Handles API calls

#### 2. **MessageList** (`src/components/MessageList.tsx`)
- Displays chat messages
- Shows user and bot messages differently
- Displays source citations

#### 3. **InputBox** (`src/components/InputBox.tsx`)
- Text input for questions
- Send button
- Keyboard shortcuts (Enter to send)

## 🔧 Configuration

### Environment Variables

**Backend (.env):**
- `PORT`: Server port (default: 5000)
- `GEMINI_API_KEY`: Your Gemini API key (required)
- `EMBEDDINGS_MODEL`: Embedding model name (default: text-embedding-004)
- `LLM_MODEL`: LLM model for chat (default: gemini-2.0-flash-exp)
- `FAISS_INDEX_PATH`: Path to store vector index

**Frontend (.env):**
- `VITE_API_URL`: Backend API URL (default: http://localhost:5000/api)

**Note:** Frontend uses Vite instead of Create React App for faster development and builds.

### Model Selection

**Embedding Models:**
- `text-embedding-004` (Recommended)
- `embedding-001` (Alternative)

**LLM Models:**
- `gemini-2.5-flash` (Recommended - Stable, free tier compatible)
- `gemini-2.0-flash-001` (Stable alternative)
- `gemini-flash-latest` (Always uses latest flash model)
- `gemini-2.0-flash` (Alternative stable version)

**Note:** Run `node scripts/list-models.js` to see all available models for your API key.

Check [Gemini API documentation](https://ai.google.dev/docs) for latest available models.

## 🐛 Troubleshooting

### "Failed to generate embedding"
- Check your Gemini API key
- Verify the embedding model name is correct
- Check API quota/limits

### "No vectors found"
- Make sure you've uploaded PDFs first
- Check if the vector index file exists in `backend/data/`

### CORS Errors
- Ensure backend CORS is enabled (already configured)
- Check that frontend is calling the correct API URL

### PDF Parsing Errors
- Ensure PDFs are not password-protected
- Check PDF file is not corrupted
- Verify file size is reasonable

## 📝 System Prompts

The system uses carefully crafted prompts to ensure the bot:
- Only answers from provided context
- Clearly states when information is unavailable
- Maintains a professional tone
- Cites sources when relevant

Prompts are located in:
- `backend/src/prompts/systemPrompt.ts`
- `backend/src/prompts/userPromptTemplate.ts`

## 🚧 Future Enhancements

- [ ] Web scraping for university websites
- [ ] Support for multiple file formats (DOCX, TXT)
- [ ] User authentication
- [ ] Chat history persistence
- [ ] Admin dashboard for managing documents
- [ ] Pinecone integration for cloud vector storage
- [ ] Streaming responses for better UX

## 📄 License

ISC

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

---

**Note**: This is a beginner-friendly implementation. For production use, consider:
- Adding error handling and retries
- Implementing rate limiting
- Adding authentication
- Using a production-grade vector database (Pinecone, Weaviate)
- Adding monitoring and logging


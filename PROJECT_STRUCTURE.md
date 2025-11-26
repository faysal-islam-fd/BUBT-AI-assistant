# Project Structure Explained

This document explains the organization and purpose of each part of the University ChatBOT project.

## 📁 Root Directory

```
university-chatbot/
├── backend/          # Backend server (Node.js + Express + TypeScript)
├── frontend/         # Frontend app (React + TypeScript + Tailwind)
├── README.md         # Main documentation
├── SETUP_GUIDE.md    # Step-by-step setup instructions
└── .gitignore        # Git ignore rules
```

## 🔧 Backend Structure

```
backend/
├── src/
│   ├── config/
│   │   └── gemini.ts              # Gemini API configuration
│   │
│   ├── services/
│   │   ├── embeddingService.ts    # Generates embeddings from text
│   │   ├── vectorStore.ts         # Vector database (FAISS-like)
│   │   └── ragService.ts          # RAG pipeline implementation
│   │
│   ├── utils/
│   │   ├── pdfParser.ts           # Extracts text from PDFs
│   │   └── textChunker.ts         # Splits text into chunks
│   │
│   ├── routes/
│   │   ├── embed.ts               # PDF upload & embedding endpoint
│   │   └── chat.ts                # Chat/query endpoint
│   │
│   ├── prompts/
│   │   ├── systemPrompt.ts        # System prompt for LLM
│   │   └── userPromptTemplate.ts  # User prompt template
│   │
│   └── index.ts                   # Server entry point
│
├── data/                          # Vector store data (auto-generated)
├── uploads/                       # Temporary PDF uploads (auto-generated)
├── scripts/                       # Helper scripts
│   ├── upload-pdf.sh             # PDF upload script (Mac/Linux)
│   └── upload-pdf.ps1            # PDF upload script (Windows)
├── package.json                   # Dependencies and scripts
├── tsconfig.json                  # TypeScript configuration
└── .env                           # Environment variables (create this)
```

### Key Backend Files Explained

#### `src/index.ts`
- Main server file
- Sets up Express app
- Initializes vector store and RAG service
- Defines routes and middleware
- Starts the server

#### `src/services/ragService.ts`
- **Core RAG logic**
- Takes a question → finds relevant chunks → generates answer
- Combines retrieval (vector search) + generation (LLM)

#### `src/services/embeddingService.ts`
- Converts text to numerical vectors
- Uses Gemini embedding API
- Handles batch processing

#### `src/services/vectorStore.ts`
- Stores and searches vector embeddings
- Uses cosine similarity for search
- Saves/loads from disk

#### `src/utils/textChunker.ts`
- Splits large documents into smaller chunks
- Maintains context with overlapping chunks
- Two methods: word-based and sentence-based

#### `src/utils/pdfParser.ts`
- Extracts text from PDF files
- Handles file paths and buffers

#### `src/routes/embed.ts`
- **POST /api/embed/embed-data**
- Accepts PDF upload
- Processes: Parse → Chunk → Embed → Store

#### `src/routes/chat.ts`
- **POST /api/chat/ask**
- Accepts question
- Returns answer with sources

## 🎨 Frontend Structure

```
frontend/
├── public/
│   └── index.html                 # HTML template
│
├── src/
│   ├── components/
│   │   ├── ChatInterface.tsx      # Main chat container
│   │   ├── MessageList.tsx        # Displays messages
│   │   └── InputBox.tsx           # Input component
│   │
│   ├── services/
│   │   └── api.ts                 # API calls to backend
│   │
│   ├── types/
│   │   └── index.ts               # TypeScript type definitions
│   │
│   ├── App.tsx                    # Root component
│   ├── index.tsx                  # React entry point
│   └── index.css                  # Global styles + Tailwind
│
├── package.json                   # Dependencies
├── tsconfig.json                  # TypeScript configuration
├── tailwind.config.js             # Tailwind CSS configuration
└── postcss.config.js              # PostCSS configuration
```

### Key Frontend Files Explained

#### `src/App.tsx`
- Root React component
- Sets up layout and header
- Contains ChatInterface

#### `src/components/ChatInterface.tsx`
- **Main chat logic**
- Manages message state
- Handles API calls
- Shows loading/error states

#### `src/components/MessageList.tsx`
- Displays chat messages
- Different styles for user vs bot
- Shows source citations

#### `src/components/InputBox.tsx`
- Text input for questions
- Auto-resizing textarea
- Send button
- Keyboard shortcuts

#### `src/services/api.ts`
- All API calls to backend
- Functions: `askQuestion()`, `embedPDF()`, `checkHealth()`

## 🔄 Data Flow

### Adding a PDF (Embedding Flow)

```
1. User uploads PDF
   ↓
2. POST /api/embed/embed-data
   ↓
3. PDFParser extracts text
   ↓
4. TextChunker splits into chunks
   ↓
5. EmbeddingService generates vectors
   ↓
6. VectorStore saves vectors
   ↓
7. Index saved to disk
```

### Asking a Question (RAG Flow)

```
1. User types question
   ↓
2. POST /api/chat/ask
   ↓
3. EmbeddingService embeds question
   ↓
4. VectorStore searches for similar chunks
   ↓
5. RAGService builds context
   ↓
6. LLM generates answer
   ↓
7. Response sent to frontend
```

## 📊 Key Concepts

### Chunking
- Large documents split into smaller pieces
- Size: 1000 characters
- Overlap: 200 characters (maintains context)

### Embeddings
- Text converted to numerical vectors
- Captures semantic meaning
- Similar texts have similar vectors

### Vector Search
- Uses cosine similarity
- Finds most relevant chunks
- Returns top K results (default: 5)

### RAG (Retrieval Augmented Generation)
1. **Retrieval**: Find relevant information
2. **Augmentation**: Add context to prompt
3. **Generation**: LLM creates answer

## 🛠️ Configuration Files

### Backend `.env`
```env
PORT=5000                          # Server port
GEMINI_API_KEY=...                 # Your API key
EMBEDDINGS_MODEL=text-embedding-004 # Embedding model
LLM_MODEL=gemini-2.0-flash-exp     # Chat model
FAISS_INDEX_PATH=./data/faiss_index # Vector store path
```

### Frontend `.env` (optional)
```env
REACT_APP_API_URL=http://localhost:5000/api
```

## 📝 Adding New Features

### To add a new API endpoint:
1. Create route in `backend/src/routes/`
2. Add to `backend/src/index.ts`
3. Add API function in `frontend/src/services/api.ts`
4. Use in component

### To modify RAG behavior:
1. Edit `backend/src/services/ragService.ts`
2. Adjust prompts in `backend/src/prompts/`
3. Change chunk size in `backend/src/routes/embed.ts`

### To change UI:
1. Edit components in `frontend/src/components/`
2. Modify styles (Tailwind classes)
3. Update `frontend/src/App.tsx` for layout

## 🎯 File Naming Conventions

- **Components**: PascalCase (e.g., `ChatInterface.tsx`)
- **Services/Utils**: camelCase (e.g., `embeddingService.ts`)
- **Types**: camelCase (e.g., `index.ts`)
- **Config**: lowercase (e.g., `gemini.ts`)

## 📦 Dependencies Overview

### Backend
- `express` - Web framework
- `@google/generative-ai` - Gemini API
- `pdf-parse` - PDF text extraction
- `multer` - File upload handling
- `cors` - Cross-origin requests

### Frontend
- `react` - UI library
- `axios` - HTTP client
- `tailwindcss` - CSS framework
- `typescript` - Type safety


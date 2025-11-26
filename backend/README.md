# Backend - University ChatBOT

## Setup Instructions

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```env
PORT=5000
GEMINI_API_KEY=your_api_key_here
EMBEDDINGS_MODEL=text-embedding-004
LLM_MODEL=gemini-2.0-flash-exp
FAISS_INDEX_PATH=./data/faiss_index
```

3. Run in development mode:
```bash
npm run dev
```

4. Build for production:
```bash
npm run build
npm start
```

## Project Structure

- `src/config/` - Configuration (Gemini API setup)
- `src/services/` - Core business logic
  - `embeddingService.ts` - Generates embeddings
  - `vectorStore.ts` - Vector database operations
  - `ragService.ts` - RAG pipeline implementation
- `src/utils/` - Utility functions
  - `pdfParser.ts` - PDF text extraction
  - `textChunker.ts` - Text chunking logic
- `src/routes/` - API endpoints
  - `embed.ts` - PDF upload and embedding
  - `chat.ts` - Chat/query endpoints
- `src/prompts/` - Prompt templates

## API Endpoints

- `POST /api/embed/embed-data` - Upload and embed PDF
- `POST /api/chat/ask` - Ask a question
- `GET /api/health` - Health check


import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { SimpleVectorStore } from './services/vectorStore';
import { RAGService } from './services/ragService';
import embedRoutes from './routes/embed';
import chatRoutes from './routes/chat';
import scrapeRoutes from './routes/scrape';
import addTextRoutes from './routes/add-text';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize vector store and RAG service
const vectorStore = new SimpleVectorStore(process.env.FAISS_INDEX_PATH || './data/faiss_index');
const ragService = new RAGService(vectorStore);

// Load existing vector store if available
vectorStore.load().then(() => {
  console.log(`Loaded ${vectorStore.getVectorCount()} vectors from storage`);
}).catch((error) => {
  console.log('Starting with empty vector store');
});

// Store in app locals for route access
app.locals.vectorStore = vectorStore;
app.locals.ragService = ragService;

// Routes
app.use('/api/embed', embedRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/scrape', scrapeRoutes);
app.use('/api', addTextRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    vectors: vectorStore.getVectorCount(),
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📚 Vector store initialized with ${vectorStore.getVectorCount()} vectors`);
});


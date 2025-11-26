import express, { Request, Response } from 'express';
import { RAGService } from '../services/ragService';
import { VectorStore } from '../services/vectorStore';

const router = express.Router();

/**
 * POST /ask
 * 
 * Ask a question and get an answer using RAG
 */
router.post('/ask', async (req: Request, res: Response) => {
  try {
    const { question, topK } = req.body;

    if (!question || typeof question !== 'string') {
      return res.status(400).json({ error: 'Question is required' });
    }

    const vectorStore = req.app.locals.vectorStore as VectorStore;
    const ragService = req.app.locals.ragService as RAGService;

    // Process question through RAG pipeline
    const response = await ragService.ask(question, topK || 5);

    res.json({
      answer: response.answer,
      sources: response.sources,
      relevantChunks: response.relevantChunks,
    });
  } catch (error) {
    console.error('Error processing question:', error);
    res.status(500).json({
      error: 'Failed to process question',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;


import express, { Request, Response } from 'express';
import { TextChunker } from '../utils/textChunker';
import { EmbeddingService } from '../services/embeddingService';
import { VectorStore } from '../services/vectorStore';

const router = express.Router();

/**
 * POST /add-text
 * 
 * Add text content directly to the knowledge base (without needing a PDF)
 */
router.post('/add-text', async (req: Request, res: Response) => {
  try {
    const { text, source } = req.body;

    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'Text content is required' });
    }

    const textChunker = new TextChunker(1000, 200);
    const embeddingService = new EmbeddingService();
    const vectorStore = req.app.locals.vectorStore as VectorStore;

    // Chunk the text
    const chunks = textChunker.chunkBySentences(text, source || 'manual-input');

    if (chunks.length === 0) {
      return res.status(400).json({ error: 'No chunks created from text' });
    }

    // Generate embeddings
    const texts = chunks.map(chunk => chunk.text);
    const embeddings = await embeddingService.generateEmbeddings(texts);

    // Store in vector DB
    await vectorStore.addVectors(embeddings, chunks);
    await vectorStore.save();

    res.json({
      message: 'Text added to knowledge base successfully',
      chunks: chunks.length,
      vectors: embeddings.length,
      source: source || 'manual-input',
    });
  } catch (error) {
    console.error('Error adding text:', error);
    res.status(500).json({
      error: 'Failed to add text',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;



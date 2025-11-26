import express, { Request, Response } from 'express';
import multer from 'multer';
import fs from 'fs';
import { PDFParser } from '../utils/pdfParser';
import { TextChunker } from '../utils/textChunker';
import { EmbeddingService } from '../services/embeddingService';
import { VectorStore } from '../services/vectorStore';

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  },
});

/**
 * POST /embed-data
 * 
 * Upload PDF file, parse it, chunk it, generate embeddings, and store in vector DB
 */
router.post('/embed-data', upload.single('pdf'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file provided' });
    }

    const pdfParser = new PDFParser();
    const textChunker = new TextChunker(1000, 200); // 1000 chars per chunk, 200 overlap
    const embeddingService = new EmbeddingService();
    const vectorStore = req.app.locals.vectorStore as VectorStore;

    // Step 1: Parse PDF
    console.log('Parsing PDF:', req.file.filename);
    const fileBuffer = fs.readFileSync(req.file.path);
    const text = await pdfParser.parsePDFFromBuffer(fileBuffer);

    // Step 2: Chunk text
    console.log('Chunking text...');
    const chunks = textChunker.chunkBySentences(text, req.file.originalname || 'uploaded.pdf');

    // Step 3: Generate embeddings
    console.log('Generating embeddings for', chunks.length, 'chunks...');
    const texts = chunks.map(chunk => chunk.text);
    const embeddings = await embeddingService.generateEmbeddings(texts);

    // Step 4: Store in vector DB
    console.log('Storing vectors...');
    await vectorStore.addVectors(embeddings, chunks);
    await vectorStore.save();

    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    res.json({
      message: 'PDF processed and embedded successfully',
      chunks: chunks.length,
      vectors: embeddings.length,
      source: req.file.originalname,
    });
  } catch (error) {
    console.error('Error embedding data:', error);
    res.status(500).json({
      error: 'Failed to process PDF',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;


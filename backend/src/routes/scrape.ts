import express, { Request, Response } from 'express';
import { WebsiteScraper } from '../utils/websiteScraper';
import { TextChunker } from '../utils/textChunker';
import { EmbeddingService } from '../services/embeddingService';
import { VectorStore } from '../services/vectorStore';

const router = express.Router();
const scraper = new WebsiteScraper();

/**
 * POST /
 * 
 * Scrape a website URL and add it to the knowledge base
 * Full path: POST /api/scrape
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const { url, urls } = req.body;

    if (!url && !urls) {
      return res.status(400).json({ error: 'URL or URLs array is required' });
    }

    const textChunker = new TextChunker(1000, 200);
    const embeddingService = new EmbeddingService();
    const vectorStore = req.app.locals.vectorStore as VectorStore;

    // Determine URLs to scrape
    const urlsToScrape = urls || [url];

    console.log(`Scraping ${urlsToScrape.length} URL(s)...`);

    // Scrape pages
    const scrapedContents = await scraper.scrapePages(urlsToScrape);

    if (scrapedContents.length === 0) {
      return res.status(200).json({ 
        message: 'No pages were successfully scraped',
        urls: [],
        chunks: 0,
        vectors: 0,
      });
    }

    let totalChunks = 0;
    const sources: string[] = [];
    const errors: string[] = [];

    // Process each scraped page individually with error handling
    for (const content of scrapedContents) {
      try {
        if (!content.text || content.text.trim().length === 0) {
          console.warn(`No text content found for ${content.url}`);
          errors.push(`${content.url}: No text content`);
          continue;
        }

        // Chunk the text
        const chunks = textChunker.chunkBySentences(content.text, content.url);

        if (chunks.length === 0) {
          console.warn(`No chunks created for ${content.url}`);
          errors.push(`${content.url}: No chunks created`);
          continue;
        }

        // Generate embeddings
        const texts = chunks.map(chunk => chunk.text);
        const embeddings = await embeddingService.generateEmbeddings(texts);

        // Store in vector DB
        await vectorStore.addVectors(embeddings, chunks);
        
        totalChunks += chunks.length;
        sources.push(content.url);
        console.log(`✅ Processed ${content.url}: ${chunks.length} chunks`);
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Unknown error';
        console.error(`Error processing ${content.url}:`, errorMsg);
        errors.push(`${content.url}: ${errorMsg}`);
        // Continue with next page
      }
    }

    // Save the vector store
    await vectorStore.save();

    const response: any = {
      message: totalChunks > 0 
        ? 'Website(s) scraped and embedded successfully' 
        : 'Some pages were scraped but none were successfully processed',
      urls: sources,
      chunks: totalChunks,
      vectors: totalChunks,
    };

    if (errors.length > 0) {
      response.errors = errors;
      response.warning = `${errors.length} page(s) had errors`;
    }

    res.json(response);
  } catch (error) {
    console.error('Error scraping website:', error);
    res.status(500).json({
      error: 'Failed to scrape website',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;


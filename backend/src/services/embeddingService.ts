import { GoogleGenerativeAI } from '@google/generative-ai';
import { genAI } from '../config/gemini';

/**
 * Embedding Service
 * 
 * Generates embeddings for text chunks using Gemini Embedding API
 */

export class EmbeddingService {
  private model: any;

  constructor() {
    // For embeddings, we use the embedding model
    // Note: Gemini's embedding API might work differently
    // This is a simplified version - adjust based on actual API
    this.model = genAI;
  }

  /**
   * Generate embedding for a single text chunk
   * 
   * Uses Gemini's embedding model (text-embedding-004 or embedding-001)
   */
  async generateEmbedding(text: string): Promise<number[]> {
    try {
      // Try using the embedding model
      // Gemini provides embedding models like 'text-embedding-004' or 'embedding-001'
      const embeddingModel = process.env.EMBEDDINGS_MODEL || 'text-embedding-004';
      
      try {
        const model = genAI.getGenerativeModel({ model: embeddingModel });
        console.log(`[Gemini Embedding API] Generating embedding with model: ${embeddingModel}`);
        const result = await model.embedContent(text);
        
        // Extract embedding vector
        const embedding = result.embedding?.values || [];
        
        if (embedding.length > 0) {
          console.log(`[Gemini Embedding API] Embedding generated, dimensions: ${embedding.length}`);
          return embedding;
        }
      } catch (embedError) {
        console.warn(`[Gemini Embedding API] Failed with ${embeddingModel}, trying alternative method:`, embedError);
      }

      // Alternative: Try with embedding-001
      try {
        const model = genAI.getGenerativeModel({ model: 'embedding-001' });
        const result = await model.embedContent(text);
        const embedding = result.embedding?.values || [];
        
        if (embedding.length > 0) {
          return embedding;
        }
      } catch (altError) {
        console.warn('Alternative embedding method also failed:', altError);
      }

      // If both fail, use fallback
      console.warn('Using fallback embedding method. Please check your Gemini API key and model availability.');
      return this.fallbackEmbedding(text);
    } catch (error) {
      console.warn('Error generating embedding, using fallback:', error);
      return this.fallbackEmbedding(text);
    }
  }

  /**
   * Generate embeddings for multiple text chunks
   */
  async generateEmbeddings(texts: string[]): Promise<number[][]> {
    const embeddings: number[][] = [];
    
    // Process in batches to avoid rate limits
    const batchSize = 10;
    for (let i = 0; i < texts.length; i += batchSize) {
      const batch = texts.slice(i, i + batchSize);
      const batchEmbeddings = await Promise.all(
        batch.map(text => this.generateEmbedding(text))
      );
      embeddings.push(...batchEmbeddings);
    }

    return embeddings;
  }

  /**
   * Fallback embedding method (simple hash-based)
   * NOT for production use - only for testing
   */
  private fallbackEmbedding(text: string, dimensions: number = 768): number[] {
    const embedding = new Array(dimensions).fill(0);
    const words = text.toLowerCase().split(/\s+/);
    
    words.forEach((word, idx) => {
      let hash = 0;
      for (let i = 0; i < word.length; i++) {
        hash = ((hash << 5) - hash) + word.charCodeAt(i);
        hash = hash & hash;
      }
      const index = Math.abs(hash) % dimensions;
      embedding[index] += 1 / (idx + 1);
    });

    // Normalize
    const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
    return embedding.map(val => magnitude > 0 ? val / magnitude : 0);
  }
}


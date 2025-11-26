import fs from 'fs/promises';
import path from 'path';
import { Chunk } from '../utils/textChunker';

/**
 * Vector Store Interface
 */
export interface VectorStore {
  addVectors(vectors: number[][], chunks: Chunk[]): Promise<void>;
  search(queryVector: number[], topK: number): Promise<Array<{ chunk: Chunk; score: number }>>;
  save(): Promise<void>;
  load(): Promise<void>;
}

/**
 * Simple FAISS-like Vector Store Implementation
 * 
 * Uses cosine similarity for vector search
 * Stores vectors in memory with metadata
 */
export class SimpleVectorStore implements VectorStore {
  private vectors: number[][] = [];
  private chunks: Chunk[] = [];
  private indexPath: string;

  constructor(indexPath: string = './data/faiss_index') {
    this.indexPath = indexPath;
  }

  /**
   * Add vectors and their corresponding chunks
   */
  async addVectors(vectors: number[][], chunks: Chunk[]): Promise<void> {
    if (vectors.length !== chunks.length) {
      throw new Error('Vectors and chunks must have the same length');
    }

    this.vectors.push(...vectors);
    this.chunks.push(...chunks);
  }

  /**
   * Search for similar vectors using cosine similarity
   */
  async search(queryVector: number[], topK: number = 5): Promise<Array<{ chunk: Chunk; score: number }>> {
    if (this.vectors.length === 0) {
      return [];
    }

    // Calculate cosine similarity for all vectors
    const similarities = this.vectors.map((vector, index) => {
      const score = this.cosineSimilarity(queryVector, vector);
      return {
        chunk: this.chunks[index],
        score,
      };
    });

    // Sort by score (descending) and return top K
    return similarities
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }

  /**
   * Calculate cosine similarity between two vectors
   */
  private cosineSimilarity(vecA: number[], vecB: number[]): number {
    if (vecA.length !== vecB.length) {
      throw new Error('Vectors must have the same dimension');
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }

    const denominator = Math.sqrt(normA) * Math.sqrt(normB);
    return denominator === 0 ? 0 : dotProduct / denominator;
  }

  /**
   * Save vectors and chunks to disk
   */
  async save(): Promise<void> {
    try {
      // Ensure directory exists
      const dir = path.dirname(this.indexPath);
      await fs.mkdir(dir, { recursive: true });

      // Save data as JSON
      const data = {
        vectors: this.vectors,
        chunks: this.chunks,
      };

      await fs.writeFile(
        this.indexPath + '.json',
        JSON.stringify(data, null, 2),
        'utf-8'
      );
    } catch (error) {
      throw new Error(`Failed to save vector store: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Load vectors and chunks from disk
   */
  async load(): Promise<void> {
    try {
      const filePath = this.indexPath + '.json';
      const data = await fs.readFile(filePath, 'utf-8');
      const parsed = JSON.parse(data);

      this.vectors = parsed.vectors || [];
      this.chunks = parsed.chunks || [];
    } catch (error) {
      // File doesn't exist yet, start with empty store
      this.vectors = [];
      this.chunks = [];
    }
  }

  /**
   * Get total number of vectors stored
   */
  getVectorCount(): number {
    return this.vectors.length;
  }
}


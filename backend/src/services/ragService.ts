import { getLLMModel } from '../config/gemini';
import { EmbeddingService } from './embeddingService';
import { VectorStore } from './vectorStore';
import { SYSTEM_PROMPT } from '../prompts/systemPrompt';
import { buildUserPrompt } from '../prompts/userPromptTemplate';

/**
 * RAG Service
 * 
 * Implements Retrieval Augmented Generation pipeline:
 * 1. Generate embedding for user query
 * 2. Search for relevant chunks in vector store
 * 3. Build context from retrieved chunks
 * 4. Generate answer using LLM with context
 */

export interface RAGResponse {
  answer: string;
  sources: string[];
  relevantChunks: number;
}

export class RAGService {
  private embeddingService: EmbeddingService;
  private vectorStore: VectorStore;
  private systemPrompt: string;

  constructor(vectorStore: VectorStore, systemPrompt?: string) {
    this.embeddingService = new EmbeddingService();
    this.vectorStore = vectorStore;
    this.systemPrompt = systemPrompt || SYSTEM_PROMPT;
  }

  /**
   * Process user query through RAG pipeline
   */
  async ask(question: string, topK: number = 10): Promise<RAGResponse> {
    // Step 1: Generate embedding for the question
    const queryEmbedding = await this.embeddingService.generateEmbedding(question);

    // Step 2: Search for relevant chunks
    const searchResults = await this.vectorStore.search(queryEmbedding, topK);

    if (searchResults.length === 0) {
      return {
        answer: "I don't have enough information to answer your question. Please make sure the knowledge base has been populated with university data.",
        sources: [],
        relevantChunks: 0,
      };
    }

    // Step 3: Build context from retrieved chunks
    const context = this.buildContext(searchResults);

    // Step 4: Generate answer using LLM
    const answer = await this.generateAnswer(question, context);

    // Extract unique sources
    const sources = [...new Set(searchResults.map(result => result.chunk.metadata.source))];

    return {
      answer,
      sources,
      relevantChunks: searchResults.length,
    };
  }

  /**
   * Build context string from retrieved chunks
   */
  private buildContext(searchResults: Array<{ chunk: any; score: number }>): string {
    return searchResults
      .map((result, index) => {
        return `[Source: ${result.chunk.metadata.source}, Chunk ${result.chunk.metadata.chunkIndex}]\n${result.chunk.text}`;
      })
      .join('\n\n---\n\n');
  }

  /**
   * Generate answer using LLM with context
   */
  private async generateAnswer(question: string, context: string): Promise<string> {
    const model = getLLMModel();

    const userPrompt = buildUserPrompt({ question, context });

    try {
      // Combine system prompt and user prompt
      const fullPrompt = `${this.systemPrompt}\n\n${userPrompt}`;
      
      console.log('[Gemini API] Calling generateContent...');
      const result = await model.generateContent(fullPrompt);
      const response = await result.response;
      const answer = response.text();
      console.log('[Gemini API] Response received, length:', answer.length);
      return answer;
    } catch (error) {
      console.error('[Gemini API] Error generating answer:', error);
      throw new Error(`Failed to generate answer: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Update system prompt
   */
  setSystemPrompt(prompt: string): void {
    this.systemPrompt = prompt;
  }
}


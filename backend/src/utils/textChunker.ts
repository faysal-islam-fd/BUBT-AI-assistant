/**
 * Text Chunker Utility
 * 
 * Splits large documents into smaller chunks for embedding.
 * Uses a sliding window approach to maintain context between chunks.
 */

export interface Chunk {
  text: string;
  metadata: {
    source: string;
    chunkIndex: number;
    startChar?: number;
    endChar?: number;
  };
}

export class TextChunker {
  private chunkSize: number;
  private chunkOverlap: number;

  constructor(chunkSize: number = 1000, chunkOverlap: number = 200) {
    this.chunkSize = chunkSize;
    this.chunkOverlap = chunkOverlap;
  }

  /**
   * Split text into chunks with overlap
   */
  chunkText(text: string, source: string = 'unknown'): Chunk[] {
    const chunks: Chunk[] = [];
    const words = text.split(/\s+/);
    let currentChunk: string[] = [];
    let currentLength = 0;
    let chunkIndex = 0;

    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      const wordLength = word.length + 1; // +1 for space

      // If adding this word would exceed chunk size, save current chunk
      if (currentLength + wordLength > this.chunkSize && currentChunk.length > 0) {
        chunks.push({
          text: currentChunk.join(' '),
          metadata: {
            source,
            chunkIndex: chunkIndex++,
          },
        });

        // Start new chunk with overlap
        const overlapWords = this.getOverlapWords(currentChunk);
        currentChunk = overlapWords;
        currentLength = overlapWords.join(' ').length;
      }

      currentChunk.push(word);
      currentLength += wordLength;
    }

    // Add remaining chunk
    if (currentChunk.length > 0) {
      chunks.push({
        text: currentChunk.join(' '),
        metadata: {
          source,
          chunkIndex: chunkIndex,
        },
      });
    }

    return chunks;
  }

  /**
   * Get overlap words from the end of current chunk
   */
  private getOverlapWords(chunk: string[]): string[] {
    const overlapCount = Math.floor((this.chunkOverlap / this.chunkSize) * chunk.length);
    return chunk.slice(-overlapCount);
  }

  /**
   * Chunk text by sentences (better for semantic meaning)
   */
  chunkBySentences(text: string, source: string = 'unknown'): Chunk[] {
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
    const chunks: Chunk[] = [];
    let currentChunk: string[] = [];
    let currentLength = 0;
    let chunkIndex = 0;

    for (const sentence of sentences) {
      const sentenceLength = sentence.length;

      if (currentLength + sentenceLength > this.chunkSize && currentChunk.length > 0) {
        chunks.push({
          text: currentChunk.join(' '),
          metadata: {
            source,
            chunkIndex: chunkIndex++,
          },
        });

        // Overlap: keep last few sentences
        const overlapSentences = Math.floor(
          (this.chunkOverlap / this.chunkSize) * currentChunk.length
        );
        currentChunk = currentChunk.slice(-overlapSentences);
        currentLength = currentChunk.join(' ').length;
      }

      currentChunk.push(sentence.trim());
      currentLength += sentenceLength;
    }

    if (currentChunk.length > 0) {
      chunks.push({
        text: currentChunk.join(' '),
        metadata: {
          source,
          chunkIndex: chunkIndex,
        },
      });
    }

    return chunks;
  }
}


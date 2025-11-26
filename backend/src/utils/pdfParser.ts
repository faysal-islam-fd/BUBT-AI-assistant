import pdfParse from 'pdf-parse';
import fs from 'fs/promises';

/**
 * PDF Parser Utility
 * 
 * Extracts text content from PDF files
 */

export class PDFParser {
  /**
   * Parse PDF file and extract text
   */
  async parsePDF(filePath: string): Promise<string> {
    try {
      const dataBuffer = await fs.readFile(filePath);
      const data = await pdfParse(dataBuffer);
      return data.text;
    } catch (error) {
      throw new Error(`Failed to parse PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Parse PDF from buffer (for uploaded files)
   */
  async parsePDFFromBuffer(buffer: Buffer): Promise<string> {
    try {
      const data = await pdfParse(buffer);
      return data.text;
    } catch (error) {
      throw new Error(`Failed to parse PDF buffer: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}


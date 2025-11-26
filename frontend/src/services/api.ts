import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * API Service
 * 
 * Handles all API calls to the backend
 */

export interface ChatResponse {
  answer: string;
  sources: string[];
  relevantChunks: number;
}

export interface EmbedResponse {
  message: string;
  chunks: number;
  vectors: number;
  source: string;
}

class ApiService {
  private baseURL: string;

  constructor() {
    this.baseURL = API_BASE_URL;
  }

  /**
   * Ask a question to the chatbot
   */
  async askQuestion(question: string, topK: number = 5): Promise<ChatResponse> {
    try {
      const response = await axios.post<ChatResponse>(`${this.baseURL}/chat/ask`, {
        question,
        topK,
      });
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(error.response?.data?.message || 'Failed to get answer');
      }
      throw error;
    }
  }

  /**
   * Upload and embed a PDF file
   */
  async embedPDF(file: File): Promise<EmbedResponse> {
    try {
      const formData = new FormData();
      formData.append('pdf', file);

      const response = await axios.post<EmbedResponse>(
        `${this.baseURL}/embed/embed-data`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(error.response?.data?.message || 'Failed to embed PDF');
      }
      throw error;
    }
  }

  /**
   * Check API health
   */
  async checkHealth(): Promise<{ status: string; vectors: number }> {
    try {
      const response = await axios.get(`${this.baseURL}/health`);
      return response.data;
    } catch (error) {
      throw new Error('API is not available');
    }
  }
}

export default new ApiService();


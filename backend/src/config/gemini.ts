import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Gemini AI client
export const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// Get embedding model
export const getEmbeddingModel = () => {
  return genAI.getGenerativeModel({ 
    model: process.env.EMBEDDINGS_MODEL || 'embedding-001' 
  });
};

// Get LLM model for chat
// Default: gemini-2.5-flash (stable, free tier compatible)
// Alternatives: gemini-2.0-flash-001, gemini-flash-latest, gemini-2.0-flash
export const getLLMModel = () => {
  return genAI.getGenerativeModel({ 
    model: process.env.LLM_MODEL || 'gemini-2.5-flash' 
  });
};


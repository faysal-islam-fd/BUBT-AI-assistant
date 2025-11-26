/**
 * User Prompt Template for RAG
 * 
 * Template for building user prompts with context and question
 */

export interface PromptContext {
  question: string;
  context: string;
}

/**
 * Build user prompt with question and context
 */
export function buildUserPrompt({ question, context }: PromptContext): string {
  return `Based on the following context from the university's official documents, please answer the question accurately and helpfully.

CONTEXT:
${context}

QUESTION: ${question}

INSTRUCTIONS:
- Answer the question based ONLY on the provided context
- If the context doesn't contain enough information, clearly state that you don't have enough information
- Be concise but complete in your answer
- Do NOT mention any source names, citations, or document identifiers in your response
- Format your answer clearly and professionally
- Do not add information that is not in the context`;
}


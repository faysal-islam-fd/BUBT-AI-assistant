/**
 * Check current configuration
 */

require('dotenv').config();

console.log('📋 Current Configuration:\n');
console.log('GEMINI_API_KEY:', process.env.GEMINI_API_KEY ? '✅ Set' : '❌ Not set');
console.log('LLM_MODEL:', process.env.LLM_MODEL || 'gemini-1.5-flash (default)');
console.log('EMBEDDINGS_MODEL:', process.env.EMBEDDINGS_MODEL || 'embedding-001 (default)');
console.log('PORT:', process.env.PORT || '5000 (default)');

if (process.env.LLM_MODEL === 'gemini-2.0-flash-exp') {
  console.log('\n⚠️  WARNING: gemini-2.0-flash-exp is not available in free tier!');
  console.log('   Please change LLM_MODEL to gemini-1.5-flash in your .env file');
}



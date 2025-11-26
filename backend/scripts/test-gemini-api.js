/**
 * Test script to verify Gemini API is working
 * 
 * Usage: node scripts/test-gemini-api.js
 */

require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testGeminiAPI() {
  console.log('🔍 Testing Gemini API Configuration...\n');

  // Check API Key
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('❌ GEMINI_API_KEY not found in .env file!');
    console.log('Please add GEMINI_API_KEY=your_key_here to your .env file');
    process.exit(1);
  }

  if (apiKey.length < 20) {
    console.warn('⚠️  API key seems too short. Please verify it\'s correct.');
  } else {
    console.log(`✅ API Key found: ${apiKey.substring(0, 10)}...${apiKey.substring(apiKey.length - 4)}`);
  }

  // Initialize Gemini
  const genAI = new GoogleGenerativeAI(apiKey);

  // Test 1: Test Embedding Model
  console.log('\n📊 Test 1: Testing Embedding Model...');
  const embeddingModelName = process.env.EMBEDDINGS_MODEL || 'text-embedding-004';
  console.log(`   Model: ${embeddingModelName}`);
  
  try {
    const embeddingModel = genAI.getGenerativeModel({ model: embeddingModelName });
    const testText = 'This is a test for BUBT AI assistant';
    
    console.log('   Generating embedding...');
    const embeddingResult = await embeddingModel.embedContent(testText);
    const embedding = embeddingResult.embedding?.values || [];
    
    if (embedding.length > 0) {
      console.log(`   ✅ Embedding generated successfully!`);
      console.log(`   📏 Embedding dimensions: ${embedding.length}`);
      console.log(`   📊 First 5 values: [${embedding.slice(0, 5).map(v => v.toFixed(4)).join(', ')}...]`);
    } else {
      console.error('   ❌ Embedding is empty!');
    }
  } catch (error) {
    console.error('   ❌ Embedding API Error:', error.message);
    if (error.message.includes('API_KEY')) {
      console.error('   💡 Check if your API key is valid and has proper permissions');
    }
    if (error.message.includes('404') || error.message.includes('not found')) {
      console.error(`   💡 Model "${embeddingModelName}" might not be available. Try "text-embedding-004" or "embedding-001"`);
    }
  }

  // Test 2: Test LLM Model
  console.log('\n🤖 Test 2: Testing LLM Model...');
  const llmModelName = process.env.LLM_MODEL || 'gemini-2.5-flash';
  console.log(`   Model: ${llmModelName}`);
  
  try {
    const llmModel = genAI.getGenerativeModel({ model: llmModelName });
    const testPrompt = 'Say "Hello from BUBT AI Assistant" in one sentence.';
    
    console.log('   Generating response...');
    const result = await llmModel.generateContent(testPrompt);
    const response = await result.response;
    const text = response.text();
    
    console.log(`   ✅ LLM response generated successfully!`);
    console.log(`   💬 Response: "${text}"`);
  } catch (error) {
    console.error('   ❌ LLM API Error:', error.message);
    if (error.message.includes('API_KEY')) {
      console.error('   💡 Check if your API key is valid and has proper permissions');
    }
    if (error.message.includes('404') || error.message.includes('not found')) {
      console.error(`   💡 Model "${llmModelName}" might not be available. Try "gemini-2.5-flash" or "gemini-2.0-flash-exp"`);
    }
    if (error.message.includes('quota') || error.message.includes('rate limit')) {
      console.error('   💡 You may have hit rate limits or quota limits. Check your Google Cloud Console.');
    }
  }

  // Test 3: Test Full RAG Pipeline (if backend is running)
  console.log('\n🔄 Test 3: Testing Full RAG Pipeline (requires backend server)...');
  try {
    const axios = require('axios');
    const healthCheck = await axios.get('http://localhost:5000/api/health', { timeout: 2000 });
    console.log('   ✅ Backend server is running');
    
    console.log('   Testing chat endpoint...');
    const chatResponse = await axios.post('http://localhost:5000/api/chat/ask', {
      question: 'What is BUBT?',
      topK: 3,
    }, { timeout: 30000 });
    
    console.log('   ✅ Chat endpoint working!');
    console.log(`   💬 Answer preview: "${chatResponse.data.answer.substring(0, 100)}..."`);
    console.log(`   📊 Sources: ${chatResponse.data.sources.length}`);
    console.log(`   📦 Relevant chunks: ${chatResponse.data.relevantChunks}`);
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.log('   ⚠️  Backend server is not running. Start it with: npm run dev');
    } else {
      console.error('   ❌ RAG Pipeline Error:', error.response?.data?.message || error.message);
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log('✅ Gemini API Test Complete!');
  console.log('='.repeat(60));
}

testGeminiAPI().catch(error => {
  console.error('\n❌ Fatal Error:', error);
  process.exit(1);
});


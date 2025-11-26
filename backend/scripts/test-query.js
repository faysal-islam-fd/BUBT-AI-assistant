/**
 * Test a query to see what chunks are being retrieved
 */

require('dotenv').config();
const axios = require('axios');

const API_URL = 'http://localhost:5000/api/chat/ask';

async function testQuery(question) {
  console.log(`\n❓ Question: ${question}\n`);
  
  try {
    const response = await axios.post(API_URL, {
      question,
      topK: 10,
    });
    
    console.log(`✅ Answer:\n${response.data.answer}\n`);
    console.log(`📊 Sources: ${response.data.sources.length}`);
    console.log(`📦 Relevant chunks: ${response.data.relevantChunks}\n`);
    
    if (response.data.sources.length > 0) {
      console.log('📄 Sources:');
      response.data.sources.forEach((source, i) => {
        console.log(`   ${i + 1}. ${source}`);
      });
    }
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

// Test the tuition fees question
testQuery('What is the tuition fees of CSE?');



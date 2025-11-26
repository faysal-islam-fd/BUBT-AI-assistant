/**
 * Live test to verify Gemini API is actually being called during chat
 * This will show API calls in real-time
 */

require('dotenv').config();
const axios = require('axios');

async function testLiveGemini() {
  console.log('🧪 Live Gemini API Test\n');
  console.log('This test will make a chat request and you should see:');
  console.log('  - [Gemini Embedding API] logs for question embedding');
  console.log('  - [Gemini API] logs for answer generation\n');
  console.log('='.repeat(60));
  console.log('📤 Sending question to chat endpoint...\n');

  try {
    const response = await axios.post('http://localhost:5000/api/chat/ask', {
      question: 'What is the tuition fee for CSE program? Answer in exactly 2 sentences.',
      topK: 5,
    }, {
      timeout: 30000,
    });

    console.log('='.repeat(60));
    console.log('📥 Response received:\n');
    console.log('Answer:');
    console.log(response.data.answer);
    console.log('\n' + '-'.repeat(60));
    console.log(`Sources: ${response.data.sources.length}`);
    console.log(`Relevant chunks: ${response.data.relevantChunks}`);
    console.log('\n' + '='.repeat(60));
    console.log('\n✅ If you saw [Gemini Embedding API] and [Gemini API] logs in your backend console,');
    console.log('   then Gemini is definitely being called!');
    console.log('\n💡 Check your backend terminal/console for the API call logs.');
  } catch (error) {
    console.error('❌ Error:', error.response?.data?.message || error.message);
    if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 Make sure your backend server is running: npm run dev');
    }
  }
}

testLiveGemini();


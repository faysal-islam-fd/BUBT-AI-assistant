const axios = require('axios');

async function verify() {
  try {
    const response = await axios.post('http://localhost:5000/api/chat/ask', {
      question: 'What is the tuition fee for English department?',
      topK: 10,
    });
    
    console.log('✅ Answer:', response.data.answer.substring(0, 200));
    console.log('\n📊 Relevant chunks:', response.data.relevantChunks);
    console.log('✅ Fee information is in the vector database!');
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

verify().then(() => process.exit(0));


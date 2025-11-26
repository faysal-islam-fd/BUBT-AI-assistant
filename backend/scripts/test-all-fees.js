/**
 * Test all department fee queries
 */

const axios = require('axios');

const questions = [
  'What is the tuition fee for English department?',
  'What is the tuition fee for BBA?',
  'What is the tuition fee for Economics?',
  'What is the tuition fee for EEE?',
  'What is the tuition fee for Textile Engineering?',
  'What is the tuition fee for Civil Engineering?',
  'What is the tuition fee for LLB?',
];

async function testAll() {
  console.log('🧪 Testing Fee Queries for All Departments...\n');
  
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    try {
      const response = await axios.post('http://localhost:5000/api/chat/ask', {
        question: q,
        topK: 10,
      });
      
      console.log(`${i + 1}. ${q}`);
      console.log(`Answer: ${response.data.answer.substring(0, 300)}...`);
      console.log('---\n');
    } catch (error) {
      console.error(`Error with question "${q}":`, error.response?.data?.message || error.message);
    }
  }
}

testAll().then(() => process.exit(0)).catch(e => {
  console.error('Fatal error:', e);
  process.exit(1);
});


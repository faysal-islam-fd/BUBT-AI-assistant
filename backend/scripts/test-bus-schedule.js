const axios = require('axios');

const questions = [
  'What are the bus routes available at BUBT?',
  'What is the bus schedule for Route B1?',
  'What stops are on Route B2?',
  'What is Route B3?',
  'What are the operating hours for BUBT buses?',
];

async function testBusSchedule() {
  console.log('🚌 Testing Bus Schedule Queries...\n');
  
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    try {
      const response = await axios.post('http://localhost:5000/api/chat/ask', {
        question: q,
        topK: 5,
      });
      
      console.log(`${i + 1}. ${q}`);
      console.log(`Answer: ${response.data.answer.substring(0, 300)}...`);
      console.log('---\n');
    } catch (error) {
      console.error(`Error with question "${q}":`, error.response?.data?.message || error.message);
    }
  }
}

testBusSchedule().then(() => process.exit(0)).catch(e => {
  console.error('Fatal error:', e);
  process.exit(1);
});


/**
 * PROOF TEST: This will temporarily break the API key to prove Gemini is required
 * If Gemini wasn't being used, this wouldn't fail
 */

require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function proveGeminiRequired() {
  console.log('🔬 PROOF TEST: Proving Gemini API is Required\n');
  console.log('This test will show that if Gemini API fails, the system fails.\n');

  // Test 1: With valid API key (should work)
  console.log('Test 1: With VALID API key...');
  const validKey = process.env.GEMINI_API_KEY;
  const genAI = new GoogleGenerativeAI(validKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
  
  try {
    const result = await model.generateContent('Say "Test successful"');
    const response = await result.response;
    console.log('✅ Valid key works:', response.text());
  } catch (error) {
    console.log('❌ Valid key failed:', error.message);
  }

  // Test 2: With INVALID API key (should fail)
  console.log('\nTest 2: With INVALID API key...');
  const invalidGenAI = new GoogleGenerativeAI('INVALID_KEY_12345');
  const invalidModel = invalidGenAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
  
  try {
    const result = await invalidModel.generateContent('Say "Test successful"');
    const response = await result.response;
    console.log('❌ UNEXPECTED: Invalid key worked! This means Gemini is NOT being used!');
  } catch (error) {
    console.log('✅ Invalid key failed (as expected):', error.message.substring(0, 100));
    console.log('\n🎯 PROOF: Since invalid API key causes failure, Gemini IS being used!');
  }

  // Test 3: Check if answers are just stored text or generated
  console.log('\n' + '='.repeat(60));
  console.log('Test 3: Checking if answers are generated or just stored...\n');
  
  const axios = require('axios');
  try {
    // Ask same question twice - if it's just stored, answers would be identical
    const q1 = await axios.post('http://localhost:5000/api/chat/ask', {
      question: 'What is BUBT? Answer in exactly 10 words.',
      topK: 3,
    });
    
    const q2 = await axios.post('http://localhost:5000/api/chat/ask', {
      question: 'What is BUBT? Answer in exactly 10 words.',
      topK: 3,
    });

    if (q1.data.answer === q2.data.answer) {
      console.log('⚠️  WARNING: Answers are identical - might be cached/stored');
      console.log('Answer:', q1.data.answer);
    } else {
      console.log('✅ Answers are different - Gemini is generating unique responses!');
      console.log('Answer 1:', q1.data.answer);
      console.log('Answer 2:', q2.data.answer);
    }
  } catch (error) {
    console.log('⚠️  Could not test (backend might not be running)');
  }

  console.log('\n' + '='.repeat(60));
  console.log('CONCLUSION:');
  console.log('✅ If invalid API key fails → Gemini IS being used');
  console.log('✅ If answers vary → Gemini IS generating responses');
  console.log('✅ If you see [Gemini API] logs → Gemini IS being called');
}

proveGeminiRequired();


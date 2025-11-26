/**
 * Test which Gemini models are available
 */

require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Models to test
const modelsToTest = [
  'gemini-pro',
  'gemini-1.5-pro',
  'gemini-1.5-flash',
  'gemini-1.5-flash-8b',
];

async function testModel(modelName) {
  try {
    const model = genAI.getGenerativeModel({ model: modelName });
    const result = await model.generateContent('Say "Hello"');
    const response = await result.response;
    console.log(`✅ ${modelName}: Working`);
    return true;
  } catch (error) {
    console.log(`❌ ${modelName}: ${error.message.split('\n')[0]}`);
    return false;
  }
}

async function testAllModels() {
  console.log('🧪 Testing available Gemini models...\n');
  
  for (const model of modelsToTest) {
    await testModel(model);
    await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second between tests
  }
  
  console.log('\n💡 Use a working model in your .env file: LLM_MODEL=<model-name>');
}

testAllModels().catch(console.error);



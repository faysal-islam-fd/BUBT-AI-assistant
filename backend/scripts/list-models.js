/**
 * List all available Gemini models for your API key
 * This uses the official Gemini API to list models
 */

require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function listAvailableModels() {
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    
    console.log('🔍 Fetching available models from Gemini API...\n');
    
    // Use the REST API to list models
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + process.env.GEMINI_API_KEY);
    const data = await response.json();
    
    if (data.models && data.models.length > 0) {
      console.log('✅ Available models:\n');
      
      const generateContentModels = data.models
        .filter(model => model.supportedGenerationMethods && 
                        model.supportedGenerationMethods.includes('generateContent'))
        .map(model => ({
          name: model.name.replace('models/', ''),
          displayName: model.displayName,
          description: model.description
        }));
      
      generateContentModels.forEach((model, index) => {
        console.log(`${index + 1}. ${model.name}`);
        if (model.displayName) console.log(`   Display: ${model.displayName}`);
        if (model.description) console.log(`   ${model.description}`);
        console.log('');
      });
      
      console.log('\n💡 Recommended for free tier:');
      const freeTierModels = generateContentModels.filter(m => 
        m.name.includes('flash') || m.name.includes('1.5')
      );
      
      if (freeTierModels.length > 0) {
        freeTierModels.forEach(model => {
          console.log(`   - ${model.name}`);
        });
      } else {
        console.log('   (Check the list above for available models)');
      }
      
    } else {
      console.log('❌ No models found or error occurred');
      console.log('Response:', JSON.stringify(data, null, 2));
    }
  } catch (error) {
    console.error('❌ Error listing models:', error.message);
    console.log('\nTrying alternative method...\n');
    
    // Alternative: Try common model names
    await testCommonModels();
  }
}

async function testCommonModels() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const commonModels = [
    'gemini-1.5-flash',
    'gemini-1.5-pro',
    'gemini-1.5-flash-8b',
    'gemini-pro',
    'gemini-pro-vision',
  ];
  
  console.log('🧪 Testing common model names...\n');
  
  for (const modelName of commonModels) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent('Hi');
      await result.response;
      console.log(`✅ ${modelName}: Available`);
    } catch (error) {
      const errorMsg = error.message.split('\n')[0];
      if (errorMsg.includes('404')) {
        console.log(`❌ ${modelName}: Not found`);
      } else if (errorMsg.includes('429')) {
        console.log(`⚠️  ${modelName}: Rate limited (but model exists)`);
      } else {
        console.log(`❌ ${modelName}: ${errorMsg.substring(0, 60)}...`);
      }
    }
    await new Promise(resolve => setTimeout(resolve, 500));
  }
}

listAvailableModels().catch(console.error);



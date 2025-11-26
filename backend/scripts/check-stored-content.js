/**
 * Check what content is actually stored in the vector database
 */

const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, '../data/faiss_index.json');

if (!fs.existsSync(indexPath)) {
  console.log('❌ Vector store file not found at:', indexPath);
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(indexPath, 'utf-8'));

console.log(`📊 Vector Store Statistics:`);
console.log(`   Total vectors: ${data.vectors.length}`);
console.log(`   Total chunks: ${data.chunks.length}\n`);

// Group by source
const bySource = {};
data.chunks.forEach((chunk, index) => {
  const source = chunk.metadata.source;
  if (!bySource[source]) {
    bySource[source] = [];
  }
  bySource[source].push({
    index,
    text: chunk.text.substring(0, 200),
    fullText: chunk.text,
  });
});

console.log(`📄 Content by Source:\n`);
Object.entries(bySource).forEach(([source, chunks]) => {
  console.log(`${source}:`);
  console.log(`   Chunks: ${chunks.length}`);
  console.log(`   Sample text: ${chunks[0].text}...\n`);
});

// Search for tuition/fee related content
console.log(`\n🔍 Searching for tuition/fee related content:\n`);
const keywords = ['tuition', 'fee', 'taka', 'tk', 'cost', 'price', 'cse', 'computer science'];

data.chunks.forEach((chunk, index) => {
  const lowerText = chunk.text.toLowerCase();
  const foundKeywords = keywords.filter(kw => lowerText.includes(kw));
  
  if (foundKeywords.length >= 2) {
    console.log(`\n✅ Found in chunk ${index} (${chunk.metadata.source}):`);
    console.log(`   Keywords: ${foundKeywords.join(', ')}`);
    console.log(`   Text preview: ${chunk.text.substring(0, 300)}...`);
  }
});



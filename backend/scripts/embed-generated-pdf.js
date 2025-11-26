/**
 * Upload the generated BUBT PDF to the embedding endpoint so it becomes part
 * of the knowledge base.
 *
 * Usage:
 *   cd backend
 *   node scripts/embed-generated-pdf.js
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const FormData = require('form-data');

const PDF_PATH = path.join(__dirname, '../bubt-university-overview.pdf');
const API_URL = 'http://localhost:5000/api/embed/embed-data';

async function embedPdf() {
  console.log('📄 Preparing to upload bubt-university-overview.pdf...');

  if (!fs.existsSync(PDF_PATH)) {
    console.error('❌ PDF not found. Please generate it first:');
    console.error('   node scripts/generate-bubt-pdf.js');
    process.exit(1);
  }

  // Ensure backend is running
  try {
    await axios.get('http://localhost:5000/api/health');
  } catch (error) {
    console.error('❌ Backend server is not running.');
    console.log('   Start it with: npm run dev');
    process.exit(1);
  }

  const form = new FormData();
  form.append('pdf', fs.createReadStream(PDF_PATH), 'bubt-university-overview.pdf');

  try {
    const response = await axios.post(API_URL, form, {
      headers: form.getHeaders(),
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    });

    console.log('✅ PDF uploaded and embedded successfully!');
    console.log(`   Source: bubt-university-overview.pdf`);
    console.log(`   Chunks created: ${response.data.chunks}`);
    console.log(`   Vectors stored: ${response.data.vectors}`);
  } catch (error) {
    console.error('❌ Failed to embed PDF:', error.response?.data || error.message);
  }
}

embedPdf();



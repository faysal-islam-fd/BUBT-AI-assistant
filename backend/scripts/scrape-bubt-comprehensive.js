/**
 * Comprehensive BUBT website scraping script
 * Scrapes all important pages in batches to avoid overwhelming the server
 * 
 * Usage: node scripts/scrape-bubt-comprehensive.js
 */

const axios = require('axios');

const API_URL = 'http://localhost:5000/api/scrape';

// Comprehensive BUBT pages organized by category
const BUBT_PAGES = {
  core: [
    'https://bubt.edu.bd/',
    'https://bubt.edu.bd/about/bubt',
    'https://bubt.edu.bd/about/history',
    'https://bubt.edu.bd/about/mission-and-objectives',
  ],
  
  admission: [
    'https://bubt.edu.bd/admission/information',
    'https://bubt.edu.bd/admission/requirements-procedures',
    'https://bubt.edu.bd/admission/degree-offering',
    'https://bubt.edu.bd/admission/undergraduate-programs',
    'https://bubt.edu.bd/admission/graduate-programs',
    'https://bubt.edu.bd/admission/tuition-fees',
    'https://bubt.edu.bd/admission/scholarships-waiver',
    'https://bubt.edu.bd/admission/financial-aids',
  ],
  
  programs: [
    'https://bubt.edu.bd/academic/department/computer-science-and-engineering',
    'https://bubt.edu.bd/academic/department/electrical-and-electronic-engineering',
    'https://bubt.edu.bd/academic/department/textile-engineering',
    'https://bubt.edu.bd/academic/department/civil-engineering',
    'https://bubt.edu.bd/academic/department/finance',
    'https://bubt.edu.bd/academic/department/management',
    'https://bubt.edu.bd/academic/department/accounting',
    'https://bubt.edu.bd/academic/department/marketing',
  ],
  
  academic: [
    'https://bubt.edu.bd/academic/faculty',
    'https://bubt.edu.bd/academic/information',
    'https://bubt.edu.bd/academic/rules-and-regulations',
    'https://bubt.edu.bd/academic/evaluation-grading-system',
    'https://bubt.edu.bd/academic/semester-policy',
    'https://bubt.edu.bd/academic/academic-calendar',
  ],
  
  students: [
    'https://bubt.edu.bd/students/registration',
    'https://bubt.edu.bd/students/payment-dates-and-deadlines',
    'https://bubt.edu.bd/students/course-offering',
    'https://bubt.edu.bd/students/class-routine',
    'https://bubt.edu.bd/students/exam-routine',
  ],
  
  resources: [
    'https://bubt.edu.bd/resources/library',
    'https://bubt.edu.bd/resources/campus',
    'https://bubt.edu.bd/resources/download-center',
    'https://bubt.edu.bd/resources/faq',
  ],
};

async function scrapeBatch(category, urls) {
  console.log(`\n📦 Scraping ${category} (${urls.length} pages)...`);
  
  try {
    const response = await axios.post(API_URL, { urls });
    
    if (response.data.errors && response.data.errors.length > 0) {
      console.log(`⚠️  ${category}: ${response.data.chunks} chunks added, ${response.data.errors.length} errors`);
      if (response.data.errors.length <= 5) {
        response.data.errors.forEach(err => console.log(`   - ${err}`));
      } else {
        response.data.errors.slice(0, 3).forEach(err => console.log(`   - ${err}`));
        console.log(`   ... and ${response.data.errors.length - 3} more errors`);
      }
    } else {
      console.log(`✅ ${category}: ${response.data.chunks} chunks added`);
    }
    
    return {
      category,
      chunks: response.data.chunks,
      urls: response.data.urls ? response.data.urls.length : 0,
      errors: response.data.errors ? response.data.errors.length : 0,
    };
  } catch (error) {
    const errorMsg = error.response?.data?.message || error.message;
    console.error(`❌ Error scraping ${category}:`, errorMsg);
    if (error.response?.data?.errors) {
      console.log('   Errors:', error.response.data.errors.slice(0, 3).join(', '));
    }
    return { category, chunks: 0, urls: 0, errors: urls.length };
  }
}

async function scrapeBUBTComprehensive() {
  console.log('🚀 Starting comprehensive BUBT website scraping...\n');
  console.log('This will scrape all important pages in batches.\n');

  const results = [];
  
  // Scrape in batches
  for (const [category, urls] of Object.entries(BUBT_PAGES)) {
    const result = await scrapeBatch(category, urls);
    results.push(result);
    
    // Small delay between batches
    await new Promise(resolve => setTimeout(resolve, 2000));
  }

  // Summary
  console.log('\n' + '='.repeat(50));
  console.log('📊 Scraping Summary:');
  console.log('='.repeat(50));
  
  let totalChunks = 0;
  let totalUrls = 0;
  let totalErrors = 0;
  
  results.forEach(result => {
    const errorInfo = result.errors > 0 ? ` (${result.errors} errors)` : '';
    console.log(`${result.category.padEnd(15)}: ${result.chunks.toString().padStart(4)} chunks from ${result.urls} URLs${errorInfo}`);
    totalChunks += result.chunks;
    totalUrls += result.urls;
    totalErrors += result.errors || 0;
  });
  
  console.log('='.repeat(50));
  console.log(`Total: ${totalChunks} chunks from ${totalUrls} URLs`);
  if (totalErrors > 0) {
    console.log(`⚠️  ${totalErrors} page(s) had errors (may not exist or be accessible)`);
  }
  console.log('\n✅ Comprehensive scraping completed!');
  console.log('💡 Your chatbot now has extensive BUBT knowledge.');
}

// Check if server is running
axios.get('http://localhost:5000/api/health')
  .then(() => {
    scrapeBUBTComprehensive();
  })
  .catch(() => {
    console.error('❌ Error: Backend server is not running!');
    console.log('Please start the backend server first:');
    console.log('   cd backend && npm run dev');
    process.exit(1);
  });


/**
 * Scrape BUBT pages one at a time (more reliable)
 * 
 * Usage: node scripts/scrape-bubt-single.js
 */

const axios = require('axios');

const API_URL = 'http://localhost:5000/api/scrape';

// All important BUBT pages (using actual URLs from the website)
const BUBT_PAGES = [
  // Core - Homepage (has lots of info)
  'https://bubt.edu.bd/',
  
  // Admission - Most Important
  'https://bubt.edu.bd/admission',
  'https://bubt.edu.bd/Home/page_details/get_admission',
  'https://bubt.edu.bd/Home/page_details/Admission_Notices',
  'https://bubt.edu.bd/Home/page_details/Requirements_Procedures',
  
  // Programs
  'https://bubt.edu.bd/home/page_details/All_Programs',
  'https://bubt.edu.bd/home/view_all_departments',
  
  // Academic
  'https://bubt.edu.bd/Home/page_details/Semester_Policy',
  
  // Students
  'https://bubt.edu.bd/Home/page_details/Registration',
  'https://bubt.edu.bd/Home/page_details/Exam_Routine',
  'https://bubt.edu.bd/home/page_details/Class_Routine',
  'https://bubt.edu.bd/home/result',
  
  // Career & Resources
  'https://bubt.edu.bd/Home/page_details/career',
  'https://bubt.edu.bd/Home/page_details/Career_Guidance_Office',
  'https://bubt.edu.bd/Home/page_details/Contact_Us',
  
  // Financial Aid & International
  'https://bubt.edu.bd/Home/page_details/Scholarships_Waiver',
  'https://bubt.edu.bd/Home/page_details/International_Admission_Cell',
  'https://bubt.edu.bd/Home/page_details/Tuition_Fees',
  'https://bubt.edu.bd/Home/page_details/Credit_Transfer',
  
  // Department Pages (for tuition fees and program details)
  'https://bubt.edu.bd/department/information/english',
  'https://bubt.edu.bd/department/information/economics',
  'https://bubt.edu.bd/department/information/finance',
  'https://bubt.edu.bd/department/information/management',
  'https://bubt.edu.bd/department/information/accounting',
  'https://bubt.edu.bd/department/information/marketing',
  'https://bubt.edu.bd/department/information/textile',
  'https://bubt.edu.bd/department/information/civil-engineering',
  'https://bubt.edu.bd/department/information/mathematics-statistics',
  'https://bubt.edu.bd/department/information/law-justice',
  
  // Department Subdomains (may have fee info)
  'https://cse.bubt.edu.bd',
  'https://eee.bubt.edu.bd',
  
  // Administration & Leadership
  'https://bubt.edu.bd/Home/page_details/Office_of_the_Vice_Chancellor',
  'https://bubt.edu.bd/Home/page_details/BUBT_Administration',
  'https://bubt.edu.bd/Home/page_details/faculty-of-business',
  'https://bubt.edu.bd/Home/page_details/faculty-of-engineering',
  'https://bubt.edu.bd/Home/page_details/faculty-of-arts',
  'https://bubt.edu.bd/Home/page_details/faculty-of-social',
  'https://bubt.edu.bd/Home/page_details/faculty-of-law',
  
  // Other important pages
  'https://bubt.edu.bd/Home/all_notice',
  'https://bubt.edu.bd/downloads/index/9091', // Might be tuition fees or important docs
];

async function scrapeSingle(url) {
  try {
    const response = await axios.post(API_URL, { url });
    return {
      success: true,
      url,
      chunks: response.data.chunks || 0,
    };
  } catch (error) {
    return {
      success: false,
      url,
      error: error.response?.data?.message || error.message,
      chunks: 0,
    };
  }
}

async function scrapeAll() {
  console.log('🚀 Starting BUBT website scraping (one page at a time)...\n');
  console.log(`Total pages to scrape: ${BUBT_PAGES.length}\n`);

  const results = [];
  let successCount = 0;
  let totalChunks = 0;

  for (let i = 0; i < BUBT_PAGES.length; i++) {
    const url = BUBT_PAGES[i];
    const progress = `[${i + 1}/${BUBT_PAGES.length}]`;
    
    process.stdout.write(`${progress} Scraping ${url}... `);
    
    const result = await scrapeSingle(url);
    results.push(result);
    
    if (result.success) {
      successCount++;
      totalChunks += result.chunks;
      console.log(`✅ ${result.chunks} chunks`);
    } else {
      console.log(`❌ ${result.error.substring(0, 50)}`);
    }
    
    // Small delay between requests
    if (i < BUBT_PAGES.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 1500));
    }
  }

  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 Scraping Summary:');
  console.log('='.repeat(60));
  console.log(`✅ Successful: ${successCount}/${BUBT_PAGES.length} pages`);
  console.log(`📦 Total chunks: ${totalChunks}`);
  console.log(`❌ Failed: ${BUBT_PAGES.length - successCount} pages`);
  
  if (successCount < BUBT_PAGES.length) {
    console.log('\n⚠️  Failed pages:');
    results
      .filter(r => !r.success)
      .forEach(r => console.log(`   - ${r.url}`));
  }
  
  console.log('\n✅ Scraping completed!');
  console.log('💡 Your chatbot now has BUBT knowledge.');
}

// Check if server is running
axios.get('http://localhost:5000/api/health')
  .then(() => {
    scrapeAll();
  })
  .catch(() => {
    console.error('❌ Error: Backend server is not running!');
    console.log('Please start the backend server first:');
    console.log('   cd backend && npm run dev');
    process.exit(1);
  });


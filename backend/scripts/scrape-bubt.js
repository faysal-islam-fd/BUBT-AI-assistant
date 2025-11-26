/**
 * Script to scrape BUBT website and add to knowledge base
 * 
 * Usage: node scripts/scrape-bubt.js
 */

const axios = require('axios');

const API_URL = 'http://localhost:5000/api/scrape';

// Comprehensive BUBT pages to scrape
const BUBT_PAGES = [
  // Home and About
  'https://bubt.edu.bd/',
  'https://bubt.edu.bd/about/bubt',
  'https://bubt.edu.bd/about/history',
  'https://bubt.edu.bd/about/mission-and-objectives',
  'https://bubt.edu.bd/about/bubt-trust',
  'https://bubt.edu.bd/about/campus',
  
  // Academic - Faculties and Departments
  'https://bubt.edu.bd/academic/faculty',
  'https://bubt.edu.bd/academic/information',
  'https://bubt.edu.bd/academic/rules-and-regulations',
  'https://bubt.edu.bd/academic/evaluation-grading-system',
  'https://bubt.edu.bd/academic/semester-policy',
  'https://bubt.edu.bd/academic/academic-calendar',
  'https://bubt.edu.bd/academic/special-features-of-bubt',
  
  // Faculty of Engineering & Applied Sciences - CSE, EEE, etc.
  'https://bubt.edu.bd/academic/faculty/engineering-applied-sciences',
  'https://bubt.edu.bd/academic/department/computer-science-and-engineering',
  'https://bubt.edu.bd/academic/department/electrical-and-electronic-engineering',
  'https://bubt.edu.bd/academic/department/textile-engineering',
  'https://bubt.edu.bd/academic/department/civil-engineering',
  'https://bubt.edu.bd/academic/department/mathematics-statistics',
  
  // Faculty of Business
  'https://bubt.edu.bd/academic/faculty/business',
  'https://bubt.edu.bd/academic/department/finance',
  'https://bubt.edu.bd/academic/department/management',
  'https://bubt.edu.bd/academic/department/accounting',
  'https://bubt.edu.bd/academic/department/marketing',
  
  // Other Faculties
  'https://bubt.edu.bd/academic/faculty/arts-humanities',
  'https://bubt.edu.bd/academic/department/english',
  'https://bubt.edu.bd/academic/faculty/social-sciences',
  'https://bubt.edu.bd/academic/department/economics',
  'https://bubt.edu.bd/academic/faculty/law',
  'https://bubt.edu.bd/academic/department/law-justice',
  
  // Admission - Comprehensive
  'https://bubt.edu.bd/admission/information',
  'https://bubt.edu.bd/admission/requirements-procedures',
  'https://bubt.edu.bd/admission/degree-offering',
  'https://bubt.edu.bd/admission/undergraduate-programs',
  'https://bubt.edu.bd/admission/graduate-programs',
  'https://bubt.edu.bd/admission/tuition-fees',
  'https://bubt.edu.bd/admission/scholarships-waiver',
  'https://bubt.edu.bd/admission/financial-aids',
  'https://bubt.edu.bd/admission/payment-dates-and-deadlines',
  'https://bubt.edu.bd/admission/credit-transfer',
  'https://bubt.edu.bd/admission/apply-online',
  'https://bubt.edu.bd/admission/notices',
  
  // Students
  'https://bubt.edu.bd/students/registration',
  'https://bubt.edu.bd/students/payment-dates-and-deadlines',
  'https://bubt.edu.bd/students/course-offering',
  'https://bubt.edu.bd/students/procedure',
  'https://bubt.edu.bd/students/course-withdrawal',
  'https://bubt.edu.bd/students/info-wall',
  'https://bubt.edu.bd/students/class-routine',
  'https://bubt.edu.bd/students/exam-routine',
  'https://bubt.edu.bd/students/result-notice',
  'https://bubt.edu.bd/students/sitting-for-examinations',
  'https://bubt.edu.bd/students/id-card',
  'https://bubt.edu.bd/students/help-support-center',
  'https://bubt.edu.bd/students/career',
  'https://bubt.edu.bd/students/internship-placement',
  'https://bubt.edu.bd/students/job-offering',
  
  // Resources
  'https://bubt.edu.bd/resources/library',
  'https://bubt.edu.bd/resources/campus',
  'https://bubt.edu.bd/resources/ict',
  'https://bubt.edu.bd/resources/download-center',
  'https://bubt.edu.bd/resources/archive',
  'https://bubt.edu.bd/resources/faq',
  
  // Administration
  'https://bubt.edu.bd/about/administration',
  'https://bubt.edu.bd/about/bubt-administration',
];

async function scrapeBUBT() {
  console.log('🚀 Starting BUBT website scraping...\n');

  try {
    const response = await axios.post(API_URL, {
      urls: BUBT_PAGES,
    });

    console.log('✅ Successfully scraped and embedded BUBT website!');
    console.log(`\n📊 Statistics:`);
    console.log(`   - URLs processed: ${response.data.urls.length}`);
    console.log(`   - Total chunks: ${response.data.chunks}`);
    console.log(`   - Total vectors: ${response.data.vectors}`);
    console.log(`\n📄 Sources added:`);
    response.data.urls.forEach((url, index) => {
      console.log(`   ${index + 1}. ${url}`);
    });
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
    process.exit(1);
  }
}

// Check if server is running
axios.get('http://localhost:5000/api/health')
  .then(() => {
    scrapeBUBT();
  })
  .catch(() => {
    console.error('❌ Error: Backend server is not running!');
    console.log('Please start the backend server first:');
    console.log('   cd backend && npm run dev');
    process.exit(1);
  });


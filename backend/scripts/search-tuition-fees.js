/**
 * Search for tuition fees information on BUBT website
 */

const axios = require('axios');
const cheerio = require('cheerio');

async function searchTuitionFees() {
  console.log('🔍 Searching for tuition fees information...\n');
  
  const urlsToCheck = [
    'https://bubt.edu.bd/',
    'https://bubt.edu.bd/admission',
    'https://bubt.edu.bd/Home/page_details/get_admission',
    'https://bubt.edu.bd/Home/page_details/Requirements_Procedures',
    'https://bubt.edu.bd/home/page_details/All_Programs',
  ];

  for (const url of urlsToCheck) {
    try {
      console.log(`\n📄 Checking: ${url}`);
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
        timeout: 15000,
      });

      const $ = cheerio.load(response.data);
      const bodyText = $('body').text().toLowerCase();
      
      // Check for tuition/fee keywords
      const keywords = ['tuition', 'fee', 'cost', 'price', 'taka', 'tk', 'bdt', 'cse', 'computer science'];
      const found = keywords.filter(kw => bodyText.includes(kw));
      
      if (found.length > 0) {
        console.log(`   ✅ Found keywords: ${found.join(', ')}`);
        
        // Try to extract relevant sections
        $('script, style, nav, footer, header').remove();
        const text = $('body').text();
        
        // Look for sections with numbers and "taka" or "tk"
        const lines = text.split('\n').filter(line => {
          const lower = line.toLowerCase();
          return (lower.includes('taka') || lower.includes('tk') || lower.includes('tuition') || lower.includes('fee')) &&
                 /\d/.test(line);
        });
        
        if (lines.length > 0) {
          console.log(`   📋 Found ${lines.length} relevant lines:`);
          lines.slice(0, 5).forEach(line => {
            if (line.trim().length > 20 && line.trim().length < 200) {
              console.log(`      ${line.trim().substring(0, 150)}`);
            }
          });
        }
      } else {
        console.log(`   ❌ No tuition/fee keywords found`);
      }
    } catch (error) {
      console.log(`   ❌ Error: ${error.message}`);
    }
  }
}

searchTuitionFees();


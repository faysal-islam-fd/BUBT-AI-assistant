/**
 * Find actual URLs from BUBT website by scraping the homepage
 */

const axios = require('axios');
const cheerio = require('cheerio');

async function findBUBTUrls() {
  console.log('🔍 Finding BUBT URLs from homepage...\n');
  
  try {
    const response = await axios.get('https://bubt.edu.bd/', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
      timeout: 15000,
    });

    const $ = cheerio.load(response.data);
    const baseUrl = 'https://bubt.edu.bd';
    const urls = new Set();
    
    // Find all links
    $('a').each((_, element) => {
      const href = $(element).attr('href');
      if (href) {
        try {
          // Convert relative URLs to absolute
          let absoluteUrl;
          if (href.startsWith('http')) {
            absoluteUrl = href;
          } else if (href.startsWith('/')) {
            absoluteUrl = baseUrl + href;
          } else {
            absoluteUrl = baseUrl + '/' + href;
          }
          
          // Only include BUBT URLs
          if (absoluteUrl.startsWith(baseUrl)) {
            // Remove fragments and query params for cleaner URLs
            const url = new URL(absoluteUrl);
            url.hash = '';
            url.search = '';
            urls.add(url.href);
          }
        } catch (e) {
          // Invalid URL, skip
        }
      }
    });

    // Filter for important pages
    const importantKeywords = [
      'admission',
      'tuition',
      'fee',
      'scholarship',
      'program',
      'department',
      'cse',
      'eee',
      'academic',
      'student',
      'faculty',
      'about',
      'history',
      'mission',
    ];

    const importantUrls = Array.from(urls)
      .filter(url => {
        const lowerUrl = url.toLowerCase();
        return importantKeywords.some(keyword => lowerUrl.includes(keyword));
      })
      .sort();

    console.log(`✅ Found ${importantUrls.length} important URLs:\n`);
    
    // Group by category
    const categories = {
      admission: [],
      academic: [],
      programs: [],
      students: [],
      about: [],
      other: [],
    };

    importantUrls.forEach(url => {
      const lower = url.toLowerCase();
      if (lower.includes('admission') || lower.includes('tuition') || lower.includes('fee') || lower.includes('scholarship')) {
        categories.admission.push(url);
      } else if (lower.includes('department') || lower.includes('cse') || lower.includes('eee') || lower.includes('program')) {
        categories.programs.push(url);
      } else if (lower.includes('academic') || lower.includes('faculty')) {
        categories.academic.push(url);
      } else if (lower.includes('student')) {
        categories.students.push(url);
      } else if (lower.includes('about') || lower.includes('history') || lower.includes('mission')) {
        categories.about.push(url);
      } else {
        categories.other.push(url);
      }
    });

    // Print by category
    Object.entries(categories).forEach(([category, urls]) => {
      if (urls.length > 0) {
        console.log(`\n📁 ${category.toUpperCase()} (${urls.length}):`);
        urls.forEach(url => console.log(`   ${url}`));
      }
    });

    // Save to file
    const fs = require('fs');
    const allUrls = Array.from(urls).sort();
    fs.writeFileSync('bubt-urls-found.json', JSON.stringify({
      total: allUrls.length,
      important: importantUrls.length,
      urls: allUrls,
      categorized: categories,
    }, null, 2));
    
    console.log(`\n💾 Saved all ${allUrls.length} URLs to bubt-urls-found.json`);
    console.log(`\n📋 Important URLs to scrape (${importantUrls.length}):`);
    importantUrls.forEach((url, i) => console.log(`${i + 1}. ${url}`));

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

findBUBTUrls();


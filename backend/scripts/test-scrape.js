/**
 * Test scraping a single URL to debug issues
 */

require('dotenv').config();
const axios = require('axios');
const cheerio = require('cheerio');

async function testScrape(url) {
  console.log(`Testing: ${url}\n`);
  
  try {
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
      timeout: 15000,
    });

    console.log(`✅ Status: ${response.status}`);
    console.log(`📄 Content Length: ${response.data.length} characters\n`);

    const $ = cheerio.load(response.data);

    // Check title
    const title = $('title').text().trim();
    console.log(`📌 Title: ${title || 'No title found'}\n`);

    // Try different selectors
    console.log('🔍 Checking content selectors:');
    
    const selectors = [
      'main',
      'article',
      '.content',
      '#content',
      '.main-content',
      '.page-content',
      '.post-content',
      'body',
    ];

    for (const selector of selectors) {
      const elements = $(selector);
      if (elements.length > 0) {
        const text = elements.first().text().trim();
        const length = text.length;
        console.log(`   ${selector.padEnd(20)}: ${elements.length} element(s), ${length} chars`);
        if (length > 0 && length < 200) {
          console.log(`      Preview: ${text.substring(0, 100)}...`);
        }
      }
    }

    // Check for common content areas
    console.log('\n📋 Checking for common content patterns:');
    const bodyText = $('body').text();
    const bodyLength = bodyText.trim().length;
    console.log(`   Body text length: ${bodyLength} characters`);
    
    // Check if it's a SPA or has minimal content
    const scriptCount = $('script').length;
    const divCount = $('div').length;
    console.log(`   Scripts: ${scriptCount}, Divs: ${divCount}`);

    // Try to extract main content
    $('script, style, nav, footer, header, .navbar, .menu, .sidebar').remove();
    
    let mainText = '';
    const mainContent = $('main, article, .content, #content, .main-content, .page-content');
    
    if (mainContent.length > 0) {
      mainText = mainContent.first().text();
    } else {
      mainText = $('body').text();
    }

    // Clean up
    mainText = mainText
      .replace(/\s+/g, ' ')
      .replace(/\n\s*\n/g, '\n')
      .trim();

    console.log(`\n📝 Extracted text length: ${mainText.length} characters`);
    
    if (mainText.length > 0) {
      console.log(`\n📄 First 500 characters:`);
      console.log(mainText.substring(0, 500));
      console.log('\n...');
    } else {
      console.log('\n❌ No text content extracted!');
      console.log('\n💡 This might be a JavaScript-rendered page or the content is in a different format.');
    }

  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    if (error.response) {
      console.error(`   Status: ${error.response.status}`);
      console.error(`   Status Text: ${error.response.statusText}`);
    }
  }
}

// Test the tuition fees page
const testUrl = process.argv[2] || 'https://bubt.edu.bd/admission/tuition-fees';
testScrape(testUrl);


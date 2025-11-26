/**
 * Generate a PDF summary of BUBT information pulled from the official website.
 *
 * Usage:
 *   cd backend
 *   node scripts/generate-bubt-pdf.js
 */

const fs = require('fs');
const path = require('path');
const axios = require('axios');
const cheerio = require('cheerio');
const PDFDocument = require('pdfkit');

const OUTPUT_PATH = path.join(__dirname, '../bubt-university-overview.pdf');
const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';

const DEFAULT_SECTIONS = [
  {
    title: 'About BUBT',
    url: 'https://bubt.edu.bd/',
    description: 'General overview pulled from the university home page.',
  },
  {
    title: 'Admission Overview',
    url: 'https://bubt.edu.bd/Home/page_details/get_admission',
    description: 'Admission requirements and process.',
  },
  {
    title: 'Requirements & Procedures',
    url: 'https://bubt.edu.bd/Home/page_details/Requirements_Procedures',
    description: 'Detailed requirements for undergraduate programs.',
  },
  {
    title: 'Programs Offered',
    url: 'https://bubt.edu.bd/home/page_details/All_Programs',
    description: 'List of undergraduate and graduate programs.',
  },
  {
    title: 'Student Notices',
    url: 'https://bubt.edu.bd/Home/all_notice',
    description: 'Recent notices from the notice board.',
  },
  {
    title: 'Contact Information',
    url: 'https://bubt.edu.bd/Home/page_details/Contact_Us',
    description: 'Official contact details.',
  },
];

const AUTO_SECTION_DESCRIPTION =
  'Content automatically discovered from bubt.edu.bd (full text, minimal formatting).';

async function fetchTextFromUrl(url) {
  try {
    const response = await axios.get(url, {
      headers: { 'User-Agent': USER_AGENT },
      timeout: 20000,
    });

    const $ = cheerio.load(response.data);

    $('script, style, nav, footer, header, iframe, noscript, .navbar, .menu, .sidebar').remove();
    $('[class*="nav"], [class*="menu"], [class*="breadcrumb"]').remove();

    // Extract tables (useful for fees or program lists)
    let tableText = '';
    $('table').each((_, table) => {
      const rows = [];
      $(table)
        .find('tr')
        .each((_, row) => {
          const cells = [];
          $(row)
            .find('td, th')
            .each((_, cell) => {
              const cellText = $(cell).text().trim();
              if (cellText) cells.push(cellText);
            });
          if (cells.length) rows.push(cells.join(' | '));
        });

      if (rows.length) {
        tableText += rows.join('\n') + '\n\n';
      }
    });

    let text = $('body').text();
    text = text
      .replace(/\s+/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .trim();

    if (tableText) {
      text = `TABLE DATA:\n${tableText}\n${text}`;
    }

    return text || '';
  } catch (error) {
    console.error(`❌ Failed to fetch ${url}:`, error.message);
    return '';
  }
}

function deriveTitleFromUrl(url) {
  try {
    const { pathname } = new URL(url);
    if (!pathname || pathname === '/') return 'Additional Information';

    const parts = pathname.split('/').filter(Boolean);
    const last = parts[parts.length - 1];

    return (
      last
        .replace(/[-_]/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase()) || 'Additional Information'
    );
  } catch {
    return 'Additional Information';
  }
}

function loadAutoDiscoveredSections() {
  try {
    const filePath = path.join(__dirname, '../bubt-urls-found.json');
    if (!fs.existsSync(filePath)) {
      return [];
    }

    const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    const urls = data.urls || [];
    return urls
      .filter(
        (url) =>
          url.startsWith('https://bubt.edu.bd/') &&
          !url.includes('javascript:') &&
          !url.includes('void(') &&
          !url.includes('global_file/validityCheck')
      )
      .map((url) => ({
        title: deriveTitleFromUrl(url),
        url,
        description: AUTO_SECTION_DESCRIPTION,
      }));
  } catch (error) {
    console.warn('⚠️  Could not load bubt-urls-found.json:', error.message);
    return [];
  }
}

async function buildPdf(sections) {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const writeStream = fs.createWriteStream(OUTPUT_PATH);
      doc.pipe(writeStream);

      // Cover page
      doc
        .fontSize(20)
        .text('Bangladesh University of Business and Technology (BUBT)', {
          align: 'center',
        });
      doc.moveDown();
      doc
        .fontSize(14)
        .text('Website Summary Generated for RAG Knowledge Base', {
          align: 'center',
        });
      doc.moveDown();
      doc
        .fontSize(12)
        .text(`Generated on: ${new Date().toLocaleString()}`, {
          align: 'center',
        });
      doc.addPage();

      for (const section of sections) {
        doc.fontSize(16).text(section.title, { underline: true });
        doc.moveDown(0.3);
        doc.fontSize(10).fillColor('#555555').text(section.description);
        doc.moveDown(0.5);

        doc.fontSize(11).fillColor('#000000').text(`Source: ${section.url}`);
        doc.moveDown(0.5);

        doc.fontSize(12).fillColor('#111111').text(section.content, {
          align: 'left',
        });

        if (section !== sections[sections.length - 1]) {
          doc.addPage();
        }
      }

      doc.end();

      writeStream.on('finish', () => resolve());
      writeStream.on('error', reject);
    } catch (error) {
      reject(error);
    }
  });
}

async function generatePdf() {
  console.log('📝 Generating BUBT PDF summary...');

  const autoSections = loadAutoDiscoveredSections();

  // Merge default and auto sections (deduplicate by URL)
  const sectionMap = new Map();
  [...DEFAULT_SECTIONS, ...autoSections].forEach((section) => {
    if (!sectionMap.has(section.url)) {
      sectionMap.set(section.url, section);
    }
  });

  const sections = Array.from(sectionMap.values());

  const results = [];
  for (const section of sections) {
    console.log(`   ▹ Fetching ${section.title} (${section.url})...`);
    const text = await fetchTextFromUrl(section.url);
    const content =
      text || 'Content could not be retrieved from the website or is currently unavailable.';
    results.push({ ...section, content });
  }

  await buildPdf(results);
  console.log(`\n✅ PDF created at: ${OUTPUT_PATH}`);
  console.log('   You can now review or share this file.');
}

generatePdf().catch((error) => {
  console.error('❌ Failed to generate PDF:', error.message);
  process.exit(1);
});


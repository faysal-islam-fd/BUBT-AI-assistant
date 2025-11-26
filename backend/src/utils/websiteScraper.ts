import axios from 'axios';
import * as cheerio from 'cheerio';

/**
 * Website Scraper Utility
 * 
 * Scrapes text content from websites for RAG system
 */

export interface ScrapedContent {
  url: string;
  title: string;
  text: string;
  links?: string[];
}

export class WebsiteScraper {
  /**
   * Scrape a single webpage
   */
  async scrapePage(url: string): Promise<ScrapedContent> {
    try {
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
        timeout: 10000,
      });

      const $ = cheerio.load(response.data);

      // Remove script and style elements
      $('script, style, nav, footer, header').remove();

      // Extract title
      const title = $('title').text().trim() || url;

      // Extract main content
      // Try multiple selectors to find content
      let text = '';
      
      // Remove unwanted elements first (more aggressive)
      $('script, style, nav, footer, header, .navbar, .menu, .sidebar, .social-media, .breadcrumb, iframe, .advertisement, .ads, noscript').remove();
      
      // Remove common navigation and UI elements
      $('[class*="nav"], [class*="menu"], [class*="header"], [class*="footer"], [id*="nav"], [id*="menu"], [class*="sidebar"]').remove();
      
      // Remove Google Tag Manager and tracking scripts
      $('*').each((_, el) => {
        const $el = $(el);
        const text = $el.text();
        if (text.includes('googletagmanager') || text.includes('GTM-')) {
          $el.remove();
        }
      });
      
      // Extract table content (important for fee information)
      let tableText = '';
      $('table').each((_, table) => {
        const $table = $(table);
        const rows: string[] = [];
        $table.find('tr').each((_, row) => {
          const cells: string[] = [];
          $(row).find('td, th').each((_, cell) => {
            const cellText = $(cell).text().trim();
            if (cellText) {
              cells.push(cellText);
            }
          });
          if (cells.length > 0) {
            rows.push(cells.join(' | '));
          }
        });
        if (rows.length > 0) {
          tableText += rows.join('\n') + '\n\n';
        }
      });
      
      // Try different content selectors in order of preference
      const contentSelectors = [
        'main',
        'article',
        '.content',
        '#content',
        '.main-content',
        '.page-content',
        '.post-content',
        '.entry-content',
        '.article-content',
        '#main-content',
        '.container .row', // Bootstrap-style containers
        'body',
      ];
      
      for (const selector of contentSelectors) {
        const elements = $(selector);
        if (elements.length > 0) {
          const candidateText = elements.first().text();
          // Use this selector if it has substantial content
          if (candidateText.trim().length > 200) {
            text = candidateText;
            break;
          }
        }
      }
      
      // If still no good content, try body but filter out navigation
      if (!text || text.trim().length < 200) {
        $('nav, .nav, .navigation, .menu, .navbar, header, footer, .footer').remove();
        text = $('body').text();
      }
      
      // Prepend table content if found (tables often contain fee information)
      if (tableText) {
        text = 'TABLE DATA:\n' + tableText + '\n\n' + text;
      }

      // Clean up text more aggressively
      text = this.cleanText(text);
      
      // Additional cleanup: remove HTML entities and clean up text
      text = text
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        // Remove iframe references
        .replace(/<iframe[^>]*>.*?<\/iframe>/gi, '')
        .replace(/googletagmanager/gi, '')
        .replace(/GTM-[A-Z0-9]+/gi, '')
        // Remove HTML tags that might have slipped through
        .replace(/<[^>]+>/g, ' ')
        // Clean up multiple spaces
        .replace(/\s+/g, ' ')
        .trim();
      
      // Remove very short lines that are likely navigation/menu items
      const lines = text.split('\n').filter(line => {
        const trimmed = line.trim();
        // Keep lines that are substantial or contain important keywords
        return trimmed.length > 15 || 
               /tuition|fee|taka|tk|admission|program|course|credit|semester|degree|bdt|cost|price/i.test(trimmed);
      });
      text = lines.join('\n');

      // Extract links (optional, for crawling)
      const links: string[] = [];
      $('a').each((_, element) => {
        const href = $(element).attr('href');
        if (href) {
          try {
            const absoluteUrl = new URL(href, url).href;
            if (absoluteUrl.startsWith(new URL(url).origin)) {
              links.push(absoluteUrl);
            }
          } catch (e) {
            // Invalid URL, skip
          }
        }
      });

      return {
        url,
        title,
        text,
        links: [...new Set(links)], // Remove duplicates
      };
    } catch (error) {
      throw new Error(`Failed to scrape ${url}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Scrape multiple pages
   */
  async scrapePages(urls: string[]): Promise<ScrapedContent[]> {
    const results: ScrapedContent[] = [];
    
    for (const url of urls) {
      try {
        const content = await this.scrapePage(url);
        results.push(content);
        // Small delay to be respectful
        await this.delay(1000);
      } catch (error) {
        console.error(`Error scraping ${url}:`, error);
      }
    }

    return results;
  }

  /**
   * Clean and normalize text
   */
  private cleanText(text: string): string {
    return text
      .replace(/\s+/g, ' ') // Replace multiple whitespace with single space
      .replace(/\n\s*\n/g, '\n') // Remove multiple newlines
      .trim();
  }

  /**
   * Delay helper
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}


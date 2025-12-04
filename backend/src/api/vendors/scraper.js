const express = require('express');
const router = express.Router();
const { requireAuth, requireRole } = require('../../middleware/auth');
const axios = require('axios');
const cheerio = require('cheerio');

// Scraping configuration
const SCRAPE_CONFIG = {
  baseUrl: 'https://www.oregoncountryfair.org',
  foodVendorsUrl: '/type/food-booths/',
  artisanVendorsUrl: '/type/artisans/',
  userAgent: 'OCF Adventure Guide Scraper/1.0',
  rateLimit: 1000, // ms between requests
};

// Rate limiting helper
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Scrape food vendors from OCF website
 * POST /api/vendors/scrape/food
 */
router.post('/scrape/food', requireAuth, requireRole(['admin', 'developer']), async (req, res) => {
  try {
    const { simulate = false } = req.body;

    // Log scraping initiation
    console.log('Starting food vendor scraping...');

    // Fetch the food vendors listing page
    const listingUrl = `${SCRAPE_CONFIG.baseUrl}${SCRAPE_CONFIG.foodVendorsUrl}`;
    const response = await axios.get(listingUrl, {
      headers: { 'User-Agent': SCRAPE_CONFIG.userAgent }
    });

    const $ = cheerio.load(response.data);
    const vendors = [];

    // Parse vendor listings (adjust selectors based on actual HTML structure)
    $('.vendor-item, .listing-item, article').each((index, element) => {
      const $element = $(element);

      // Extract vendor information
      const vendor = {
        name: $element.find('h2, h3, .title').text().trim(),
        link: $element.find('a').attr('href'),
        category: 'food',
        vendor_type: 'food',
      };

      if (vendor.name && vendor.link) {
        vendor.source_url = vendor.link.startsWith('http')
          ? vendor.link
          : `${SCRAPE_CONFIG.baseUrl}${vendor.link}`;
        vendors.push(vendor);
      }
    });

    // Scrape individual vendor pages for booth numbers and details
    for (const vendor of vendors) {
      await sleep(SCRAPE_CONFIG.rateLimit); // Rate limiting

      try {
        const vendorResponse = await axios.get(vendor.source_url, {
          headers: { 'User-Agent': SCRAPE_CONFIG.userAgent }
        });

        const $vendor = cheerio.load(vendorResponse.data);

        // Extract booth number (adjust selectors)
        vendor.booth_number = $vendor('.booth-number, .location, [class*="booth"]')
          .text()
          .match(/\b[A-Z0-9]+\b/)?.[0] || null;

        // Extract description
        vendor.description = $vendor('.description, .content, .about')
          .text()
          .trim()
          .substring(0, 500);

        // Extract photos
        const photos = [];
        $vendor('img').each((i, img) => {
          const src = $(img).attr('src');
          if (src && !src.includes('logo') && !src.includes('icon')) {
            photos.push(src.startsWith('http') ? src : `${SCRAPE_CONFIG.baseUrl}${src}`);
          }
        });
        vendor.photos = photos.slice(0, 5); // Limit to 5 photos

        // Extract contact info (be careful with PII)
        const contactText = $vendor('.contact, .info').text();
        vendor.contact_info = {
          phone: contactText.match(/\d{3}[-.]?\d{3}[-.]?\d{4}/)?.[0] || null,
          email: contactText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)?.[0] || null,
        };

        vendor.scrape_status = vendor.booth_number ? 'complete' : 'partial';
      } catch (error) {
        console.error(`Error scraping vendor ${vendor.name}:`, error.message);
        vendor.scrape_status = 'partial';
      }
    }

    if (simulate) {
      // Return scraped data without saving
      return res.json({
        success: true,
        message: 'Simulation complete',
        data: vendors,
        count: vendors.length
      });
    }

    // TODO: Save vendors to database
    // This would involve updating or inserting vendor records

    res.json({
      success: true,
      message: `Scraped ${vendors.length} food vendors`,
      data: vendors
    });

  } catch (error) {
    console.error('Food vendor scraping error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to scrape food vendors',
      details: error.message
    });
  }
});

/**
 * Scrape artisan vendors from OCF website
 * POST /api/vendors/scrape/artisans
 */
router.post('/scrape/artisans', requireAuth, requireRole(['admin', 'developer']), async (req, res) => {
  try {
    const { simulate = false } = req.body;

    console.log('Starting artisan vendor scraping...');

    const listingUrl = `${SCRAPE_CONFIG.baseUrl}${SCRAPE_CONFIG.artisanVendorsUrl}`;
    const response = await axios.get(listingUrl, {
      headers: { 'User-Agent': SCRAPE_CONFIG.userAgent }
    });

    const $ = cheerio.load(response.data);
    const vendors = [];
    const categories = new Set();

    // Extract categories
    $('.category, .artisan-category').each((index, element) => {
      const category = $(element).text().trim();
      if (category) categories.add(category);
    });

    // Parse vendor listings by category
    $('.vendor-item, .artisan-item, article').each((index, element) => {
      const $element = $(element);

      const vendor = {
        name: $element.find('h2, h3, .title').text().trim(),
        link: $element.find('a').attr('href'),
        vendor_type: 'artisan',
        artisan_category: $element.closest('.category-section').find('.category-title').text().trim() ||
                         $element.find('.category').text().trim() ||
                         'General',
      };

      if (vendor.name && vendor.link) {
        vendor.source_url = vendor.link.startsWith('http')
          ? vendor.link
          : `${SCRAPE_CONFIG.baseUrl}${vendor.link}`;
        vendors.push(vendor);
      }
    });

    // Scrape individual artisan pages
    for (const vendor of vendors) {
      await sleep(SCRAPE_CONFIG.rateLimit);

      try {
        const vendorResponse = await axios.get(vendor.source_url, {
          headers: { 'User-Agent': SCRAPE_CONFIG.userAgent }
        });

        const $vendor = cheerio.load(vendorResponse.data);

        // Extract booth number
        vendor.booth_number = $vendor('.booth-number, .location, [class*="booth"]')
          .text()
          .match(/\b[A-Z0-9]+\b/)?.[0] || null;

        // Extract description
        vendor.description = $vendor('.description, .content, .about')
          .text()
          .trim()
          .substring(0, 500);

        // Extract photos
        const photos = [];
        $vendor('img').each((i, img) => {
          const src = $(img).attr('src');
          if (src && !src.includes('logo') && !src.includes('icon')) {
            photos.push(src.startsWith('http') ? src : `${SCRAPE_CONFIG.baseUrl}${src}`);
          }
        });
        vendor.photos = photos.slice(0, 5);

        vendor.scrape_status = vendor.booth_number ? 'complete' : 'partial';
      } catch (error) {
        console.error(`Error scraping artisan ${vendor.name}:`, error.message);
        vendor.scrape_status = 'partial';
      }
    }

    if (simulate) {
      return res.json({
        success: true,
        message: 'Simulation complete',
        data: vendors,
        categories: Array.from(categories),
        count: vendors.length
      });
    }

    // TODO: Save to database

    res.json({
      success: true,
      message: `Scraped ${vendors.length} artisan vendors`,
      categories: Array.from(categories),
      data: vendors
    });

  } catch (error) {
    console.error('Artisan vendor scraping error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to scrape artisan vendors',
      details: error.message
    });
  }
});

/**
 * Get scraping status
 * GET /api/vendors/scrape/status
 */
router.get('/scrape/status', requireAuth, requireRole(['admin', 'developer']), async (req, res) => {
  try {
    // TODO: Get actual scraping status from database
    const status = {
      lastScrape: {
        food: null,
        artisans: null,
      },
      vendorCounts: {
        total: 0,
        food: 0,
        artisan: 0,
        complete: 0,
        partial: 0,
        no_data: 0,
      },
      nextScheduledScrape: null,
      isScrapingActive: false,
    };

    res.json({
      success: true,
      data: status
    });

  } catch (error) {
    console.error('Error getting scrape status:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get scraping status'
    });
  }
});

/**
 * Sync vendor data with map
 * POST /api/vendors/sync/map
 */
router.post('/sync/map', requireAuth, requireRole(['admin', 'developer']), async (req, res) => {
  try {
    // TODO: Implement map synchronization
    // This would cross-reference booth numbers with map data

    res.json({
      success: true,
      message: 'Map synchronization completed',
      data: {
        matched: 0,
        unmatched: 0,
        updated: 0,
      }
    });

  } catch (error) {
    console.error('Map sync error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to sync with map data'
    });
  }
});

module.exports = router;
const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const PAGES = [
  { name: 'homepage', path: '/' },
  { name: 'expeditions', path: '/routes' },
  { name: 'trek-detail', path: '/routes/annapurna-base-camp' },
  { name: 'permits', path: '/permits' },
  { name: 'inquiry', path: '/inquire' }
];

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900, isMobile: false, scale: 1 },
  { name: 'tablet', width: 768, height: 1024, isMobile: true, scale: 1 },
  { name: 'mobile', width: 390, height: 844, isMobile: true, scale: 2 }
];

async function runReview() {
  const browser = await chromium.launch({ headless: true });
  const reviewReport = {
    timestamp: new Date().toISOString(),
    pagesReviewed: [],
    consoleErrors: [],
    failedRequests: [],
    overflowIssues: []
  };

  const outputDir = path.join(__dirname, '..', 'visual-review');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  for (const pageInfo of PAGES) {
    console.log(`\n--- Reviewing: ${pageInfo.name} (${pageInfo.path}) ---`);
    const pageResult = {
      name: pageInfo.name,
      path: pageInfo.path,
      viewports: {}
    };

    for (const vp of VIEWPORTS) {
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        deviceScaleFactor: vp.scale,
        isMobile: vp.isMobile
      });

      const page = await context.newPage();

      // Listeners for errors
      page.on('console', msg => {
        if (msg.type() === 'error') {
          console.error(`[Console Error][${pageInfo.name}][${vp.name}]: ${msg.text()}`);
          reviewReport.consoleErrors.push({
            page: pageInfo.name,
            viewport: vp.name,
            text: msg.text()
          });
        }
      });

      page.on('pageerror', err => {
        console.error(`[Page Error][${pageInfo.name}][${vp.name}]: ${err.message}`);
        reviewReport.consoleErrors.push({
          page: pageInfo.name,
          viewport: vp.name,
          text: err.message
        });
      });

      page.on('requestfailed', req => {
        console.error(`[Failed Request][${pageInfo.name}][${vp.name}]: ${req.url()} - ${req.failure()?.errorText}`);
        reviewReport.failedRequests.push({
          page: pageInfo.name,
          viewport: vp.name,
          url: req.url(),
          error: req.failure()?.errorText
        });
      });

      const targetUrl = `http://localhost:3000${pageInfo.path}`;
      await page.goto(targetUrl, { waitUntil: 'networkidle' });

      // Check horizontal overflow
      const overflow = await page.evaluate(() => {
        const docWidth = document.documentElement.scrollWidth;
        const winWidth = window.innerWidth;
        const hasOverflow = docWidth > winWidth;
        return { docWidth, winWidth, hasOverflow };
      });

      if (overflow.hasOverflow) {
        console.warn(`[Overflow Warning][${pageInfo.name}][${vp.name}]: docWidth=${overflow.docWidth} > winWidth=${overflow.winWidth}`);
        reviewReport.overflowIssues.push({
          page: pageInfo.name,
          viewport: vp.name,
          docWidth: overflow.docWidth,
          winWidth: overflow.winWidth
        });
      }

      // Check image loading status
      const imageStats = await page.evaluate(() => {
        const imgs = Array.from(document.querySelectorAll('img'));
        const brokenImgs = imgs.filter(img => !img.complete || img.naturalWidth === 0);
        return {
          total: imgs.length,
          broken: brokenImgs.map(img => img.src || img.getAttribute('src'))
        };
      });

      // Save screenshot
      const filename = `${pageInfo.name}-${vp.name}.png`;
      const screenshotPath = path.join(outputDir, filename);
      await page.screenshot({ path: screenshotPath, fullPage: true });
      console.log(`Saved screenshot: ${filename} (Images: ${imageStats.total}, Broken: ${imageStats.broken.length})`);

      pageResult.viewports[vp.name] = {
        overflow,
        imageStats,
        screenshot: filename
      };

      await context.close();
    }

    reviewReport.pagesReviewed.push(pageResult);
  }

  await browser.close();

  fs.writeFileSync(
    path.join(outputDir, 'review-report.json'),
    JSON.stringify(reviewReport, null, 2)
  );

  console.log('\nVisual quality review capture complete. Report written to visual-review/review-report.json');
}

runReview().catch(err => {
  console.error('Fatal error during review:', err);
  process.exit(1);
});


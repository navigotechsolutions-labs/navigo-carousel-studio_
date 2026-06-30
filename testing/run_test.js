const puppeteer = require('puppeteer-core');

(async () => {
  const browser = await puppeteer.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  const errors = [];
  const warnings = [];
  page.on('pageerror', e => errors.push(e.message.substring(0, 120)));
  page.on('console', m => {
    if (m.type() === 'error') errors.push('console.error: ' + m.text().substring(0, 100));
    if (m.type() === 'warning') warnings.push(m.text().substring(0, 80));
  });

  // --- LOAD ---
  await page.goto('http://localhost:8080/', { waitUntil: 'networkidle2', timeout: 25000 });
  await new Promise(r => setTimeout(r, 5000));
  await page.screenshot({ path: 'test_01_loaded.png' });

  const initState = await page.evaluate(() => ({
    slideCount: state.slides.length,
    theme: state.theme,
    gridChildren: document.getElementById('dashboard_carousel_grid').children.length
  }));
  console.log('\n=== STEP 1: Initial Load ===');
  console.log('Slides in state:', initState.slideCount);
  console.log('Theme:', initState.theme);
  console.log('Grid children:', initState.gridChildren);

  // --- STEP 2: Enter marketer prompt ---
  const marketingPrompt = [
    'OpenAI just launched GPT-5, their most powerful AI model yet.',
    'The new model scores 90% on the bar exam, writes code better than most senior engineers,',
    'and costs 50% less than GPT-4.',
    'Experts say this changes everything for startups building on AI APIs.',
    'Early testers report it handles 50k token context windows without losing focus.',
    'Seamlessly integrates with your active brand profile.',
    'Optimizes visual conversion and user engagement for social media marketers.'
  ].join(' ');

  await page.click('#pipelineInput');
  await page.$eval('#pipelineInput', (el, val) => { el.value = val; el.dispatchEvent(new Event('input')); }, marketingPrompt);
  await new Promise(r => setTimeout(r, 500));

  const promptVal = await page.$eval('#pipelineInput', el => el.value.substring(0, 60));
  console.log('\n=== STEP 2: Prompt Set ===');
  console.log('Prompt preview:', promptVal + '...');

  // --- STEP 3: Set slide count to 5 ---
  await page.$eval('#slideCountTarget', el => { el.value = '5'; el.dispatchEvent(new Event('change')); });
  console.log('Slide count target: 5');

  // --- STEP 4: Generate ---
  await page.click('#btn_generate_pipeline');
  console.log('\n=== STEP 3: Generate clicked ===');
  await page.screenshot({ path: 'test_02_generating.png' });

  // Wait for overlay to appear and then disappear (Unsplash fetch + render)
  try {
    await page.waitForSelector('#ai_loading_overlay[aria-hidden="true"]', { timeout: 18000 });
    console.log('Loading overlay dismissed (pipeline complete)');
  } catch(e) {
    console.log('Overlay wait timeout - checking state anyway');
  }
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: 'test_03_generated.png' });

  // --- STEP 5: Inspect slides ---
  const result = await page.evaluate(() => ({
    slideCount: state.slides.length,
    theme: state.theme,
    gridChildren: document.getElementById('dashboard_carousel_grid').children.length,
    canvasCount: document.querySelectorAll('canvas').length,
    slides: state.slides.map((s, i) => ({
      index: i,
      layout: s.layout,
      headline: (s.headline || '').substring(0, 60),
      hasImageSrc: !!s.customImageSrc,
      imageLoaded: !!s.customImageObj,
      imageSrc: (s.customImageSrc || '').substring(0, 70),
      isPexels: (s.customImageSrc || '').includes('pexels.com'),
      isUnsplash: (s.customImageSrc || '').includes('unsplash.com'),
      hasCredit: !!s.imageCredit,
      creditName: s.imageCredit ? s.imageCredit.photographerName : null,
      creditUrl: s.imageCredit ? s.imageCredit.photographerUrl.substring(0, 50) : null,
      hasDownloadLocation: !!(s.imageCredit && s.imageCredit.downloadLocation)
    })),
    creditElements: Array.from(document.querySelectorAll('.unsplash-credit')).map((el, i) => ({
      slide: i,
      text: el.textContent.trim().substring(0, 60),
      hasLinks: el.querySelectorAll('a').length
    }))
  }));

  console.log('\n=== STEP 4: Generated Carousel ===');
  console.log('Slide count:', result.slideCount);
  console.log('Active theme:', result.theme);
  console.log('Grid children:', result.gridChildren);
  console.log('Total canvases:', result.canvasCount);

  console.log('\n--- Slides ---');
  let allImagesLoaded = true;
  let allHaveCredits = true;
  let duplicateImages = false;
  const imageUrls = [];

  result.slides.forEach(s => {
    const imgStatus = s.imageLoaded ? 'LOADED' : (s.hasImageSrc ? 'SRC_SET_NOT_LOADED' : 'NO_IMAGE');
    const source = s.isUnsplash ? 'Unsplash' : (s.isPexels ? 'Pexels' : 'Fallback/Other');
    console.log(`Slide ${s.index + 1} [${s.layout.toUpperCase()}]`);
    console.log(`  Headline: ${s.headline}`);
    console.log(`  Image: ${imgStatus} | Source: ${source}`);
    console.log(`  Credit: ${s.creditName || 'NONE'} | Download trigger: ${s.hasDownloadLocation}`);
    if (!s.imageLoaded) allImagesLoaded = false;
    if (!s.hasCredit) allHaveCredits = false;
    if (s.imageSrc && imageUrls.includes(s.imageSrc)) duplicateImages = true;
    if (s.imageSrc) imageUrls.push(s.imageSrc);
  });

  console.log('\n--- Attribution Elements ---');
  result.creditElements.forEach(c => {
    console.log(`Credit ${c.slide + 1}: "${c.text}" | links: ${c.hasLinks}`);
  });

  console.log('\n=== ANALYSIS ===');
  console.log('All images loaded:', allImagesLoaded ? 'YES' : 'NO *** BUG ***');
  console.log('All have credits:', allHaveCredits ? 'YES' : 'NO *** BUG ***');
  console.log('Duplicate images:', duplicateImages ? 'YES *** BUG ***' : 'NONE');
  console.log('Theme switched to news:', result.theme === 'news' ? 'YES' : 'NO *** BUG ***');
  console.log('Grid populated:', result.gridChildren === result.slideCount ? 'YES' : 'NO *** BUG ***');

  // --- STEP 5: Test Download triggers Unsplash ping ---
  console.log('\n=== STEP 5: Download Test ===');
  const downloadPings = [];
  page.on('request', r => {
    if (r.url().includes('api.unsplash.com') && r.url().includes('download')) {
      downloadPings.push(r.url().substring(0, 80));
    }
  });
  const dlBtn = await page.$('.btn-download-slide');
  if (dlBtn) {
    await dlBtn.click();
    await new Promise(r => setTimeout(r, 1500));
    console.log('Download Unsplash pings fired:', downloadPings.length > 0 ? downloadPings[0] : 'NONE *** BUG ***');
  } else {
    console.log('Download button not found');
  }

  // --- STEP 6: Test short-topic preset (the meta/incognito fix) ---
  console.log('\n=== STEP 6: Short-Topic Preset (Meta / WhatsApp) ===');
  await page.$eval('#pipelineInput', el => {
    el.value = 'meta incognito whatsapp';
    el.dispatchEvent(new Event('input'));
  });
  await page.click('#btn_generate_pipeline');
  try {
    await page.waitForSelector('#ai_loading_overlay[aria-hidden="true"]', { timeout: 18000 });
  } catch(e) {}
  await new Promise(r => setTimeout(r, 2000));
  const presetResult = await page.evaluate(() => ({
    slideCount: state.slides.length,
    slide2body: state.slides[1] ? (state.slides[1].body || state.slides[1].tweetText || '').substring(0, 60) : 'missing',
    allLoaded: state.slides.every(s => !!s.customImageObj || !s.customImageSrc)
  }));
  console.log('Preset slides:', presetResult.slideCount);
  console.log('Slide 2 body:', presetResult.slide2body);
  console.log('All images loaded:', presetResult.allLoaded ? 'YES' : 'PARTIAL');
  await page.screenshot({ path: 'test_04_preset_meta.png' });

  console.log('\n=== JS ERRORS ===');
  console.log(errors.length ? errors.join('\n') : 'NONE');
  console.log('\nWarnings:', warnings.length);

  await browser.close();
  console.log('\nScreenshots saved: test_01_loaded.png, test_02_generating.png, test_03_generated.png, test_04_preset_meta.png');
})().catch(e => console.error('FATAL:', e.message, e.stack?.split('\n').slice(0,3).join(' ')));

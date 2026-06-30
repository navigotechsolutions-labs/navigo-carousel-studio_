const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

(async () => {
  console.log("🚀 Starting Comprehensive Live App Automation & Test Script...");
  const targetUrl = 'https://sm.navigotechsolutions.com/';
  console.log(`📡 Target URL: ${targetUrl}`);

  const outputDir = path.resolve(__dirname, '..', 'live_test_outputs');
  console.log(`📁 Target Output Folder: ${outputDir}`);

  // Create clean output directory
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  } else {
    // Clear old files
    for (const file of fs.readdirSync(outputDir)) {
      fs.rmSync(path.join(outputDir, file), { recursive: true, force: true });
    }
  }

  let browser;
  const browserErrors = [];
  const assert = (condition, message) => {
    if (!condition) throw new Error(message);
  };

  try {
    console.log("🖥️ Launching headless Google Chrome browser...");
    browser = await puppeteer.launch({
      headless: true,
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    
    // Capture page console/errors
    page.on('pageerror', err => {
      console.error(`❌ Browser Page Error: ${err.message}`);
      browserErrors.push(err.message);
    });
    page.on('console', msg => {
      if (msg.type() === 'error') {
        console.error(`❌ Browser Console Error: ${msg.text()}`);
        browserErrors.push(msg.text());
      }
    });

    // Set viewport
    await page.setViewport({ width: 1400, height: 1200 });

    // Enable downloads in headless Chrome (MUST set BOTH default context policy and CDP behavior)
    console.log("📡 Configuring automatic file download whitelists...");
    await browser.defaultBrowserContext().setDownloadBehavior({
      policy: 'allow',
      downloadPath: outputDir
    });

    const client = await page.target().createCDPSession();
    await client.send('Page.setDownloadBehavior', {
      behavior: 'allow',
      downloadPath: outputDir
    });

    // --- STEP 1: INITIAL LOAD ---
    console.log(`📡 Connecting to live app: ${targetUrl}`);
    await page.goto(targetUrl, { waitUntil: 'networkidle2', timeout: 30000 });
    console.log("✅ Live application loaded successfully!");

    // Capture initial dashboard state
    await page.screenshot({ path: path.join(outputDir, '01_initial_state.png'), fullPage: true });
    console.log("📸 Saved initial state screenshot.");

    // Verify page title and jsPDF
    const pageTitle = await page.title();
    console.log(`   └─ Page Title: "${pageTitle}"`);
    assert(pageTitle.includes('NaviGo Carousel Studio'), 'Unexpected page title.');

    const jsPdfLoaded = await page.evaluate(() => {
      return !!(window.jspdf && window.jspdf.jsPDF);
    });
    console.log(`   └─ jsPDF Loaded in window scope: ${jsPdfLoaded ? 'YES' : 'NO'}`);
    assert(jsPdfLoaded, 'jsPDF library not loaded on live page.');

    // Helper function to wait for download to complete
    const waitForFile = async (prefix, extension, timeoutMs = 15000) => {
      const startTime = Date.now();
      while (Date.now() - startTime < timeoutMs) {
        const files = fs.readdirSync(outputDir);
        const matched = files.find(f => f.startsWith(prefix) && f.endsWith(extension));
        if (matched) {
          // Verify it's not a temp download file and has size
          const filePath = path.join(outputDir, matched);
          const stats = fs.statSync(filePath);
          if (stats.size > 100) {
            return matched;
          }
        }
        await new Promise(r => setTimeout(r, 500));
      }
      return null;
    };

    // Helper function to handle a full Carousel test case
    const runCarouselCase = async (caseId, promptText, toneValue, slideCountValue) => {
      console.log(`\n📝 [CASE ${caseId}] Testing Carousel AI Story Pipeline...`);
      console.log(`   ├─ Input Prompt: "${promptText}"`);
      console.log(`   ├─ Tone: ${toneValue}`);
      console.log(`   └─ Slide Count Target: ${slideCountValue}`);

      // Clear any existing input and type new prompt
      await page.evaluate(() => {
        const input = document.getElementById('pipelineInput');
        if (input) input.value = '';
      });
      await page.type('#pipelineInput', promptText);
      await page.select('#aiTone', toneValue);
      await page.select('#slideCountTarget', slideCountValue);

      // Verify the live image theme indicator updated
      const detectedTheme = await page.evaluate(() => {
        return document.getElementById('pipeline_theme_label')?.textContent || '';
      });
      console.log(`   ├─ Detected Image Theme Indicator: "${detectedTheme}"`);

      // Trigger generation
      console.log("   ├─ Clicking 'Generate Carousel'...");
      await page.click('#btn_generate_pipeline');

      // Wait for AI loading overlay to complete
      await new Promise(resolve => setTimeout(resolve, 800));
      await page.waitForFunction(() => {
        const overlay = document.getElementById('ai_loading_overlay');
        return !overlay || overlay.style.display === 'none';
      }, { timeout: 25000 });

      console.log("   ├─ Carousel Generation Complete! Waiting for Content Review Modal...");
      
      // Wait for Content Review Modal to be visible
      await page.waitForSelector('#content_review_modal', { visible: true, timeout: 5000 });
      
      // Click Apply Reviewed Slides
      console.log("   ├─ Content Review Modal visible. Clicking 'Apply Reviewed Slides'...");
      await page.click('#cr_btn_apply');
      
      // Wait for modal to disappear
      await page.waitForFunction(() => {
        const modal = document.getElementById('content_review_modal');
        return !modal || modal.style.display === 'none';
      }, { timeout: 5000 });
      
      console.log("   ├─ Slides applied! Waiting for redraw...");
      await new Promise(resolve => setTimeout(resolve, 2000));

      const slideCount = await page.$$eval('#dashboard_carousel_grid canvas', canvases => canvases.length);
      console.log(`   ├─ Rendered Canvases Count: ${slideCount}`);
      assert(slideCount === parseInt(slideCountValue), `Expected ${slideCountValue} slides, found ${slideCount}.`);

      // Take a screenshot of the generated carousel
      const screenshotName = `case${caseId}_carousel_generated.png`;
      await page.screenshot({ path: path.join(outputDir, screenshotName), fullPage: true });
      console.log(`   ├─ Screenshot saved: ${screenshotName}`);

      // 1. Download PDF
      console.log("   ├─ Compiling and downloading LinkedIn PDF...");
      await page.click('#btn_download_pdf');
      
      const pdfFileName = await waitForFile('navigo_studio_carousel_deck', '.pdf', 15000);
      if (pdfFileName) {
        const originalPath = path.join(outputDir, pdfFileName);
        const targetPath = path.join(outputDir, `case${caseId}_carousel_deck.pdf`);
        fs.renameSync(originalPath, targetPath);
        const stats = fs.statSync(targetPath);
        console.log(`   ├─ PDF saved successfully to: case${caseId}_carousel_deck.pdf (${(stats.size / 1024).toFixed(1)} KB)`);
      } else {
        console.warn("   ⚠️ PDF Download timeout / file not found.");
      }

      // 2. Save JSON Draft Template
      console.log("   ├─ Exporting JSON Draft Template...");
      // Ensure the Brand Profile section is open
      await page.evaluate(() => {
        const panel = document.querySelector('#btn_save_template')?.closest('details');
        if (panel) panel.open = true;
        document.getElementById('btn_save_template')?.scrollIntoView({ block: 'center' });
      });
      await new Promise(r => setTimeout(r, 600));
      await page.click('#btn_save_template');

      const jsonFileName = await waitForFile('navigo_studio_template_draft', '.json', 10000);
      if (jsonFileName) {
        const originalPath = path.join(outputDir, jsonFileName);
        const targetPath = path.join(outputDir, `case${caseId}_template_draft.json`);
        fs.renameSync(originalPath, targetPath);
        const content = fs.readFileSync(targetPath, 'utf8');
        const parsed = JSON.parse(content);
        console.log(`   └─ JSON Draft exported successfully! Version: ${parsed.version}, Slides: ${parsed.slides.length}`);
      } else {
        console.warn("   ⚠️ JSON Draft Download timeout / file not found.");
      }
    };

    // --- CASE 1: Tech/AI Editorial Carousel ---
    // Note: Prompt is >= 180 characters to bypass the short-topic preset and test the core flexible dynamic generator!
    await runCarouselCase(
      1,
      "Google and Anthropic AI model partnership expands in late 2026. Custom image search should load clean high-quality developer aesthetics for software developers, engineers and technology innovators.",
      "editorial",
      "4"
    );

    // --- CASE 2: Viral Privacy/WhatsApp Carousel ---
    // Note: Prompt is >= 180 characters to bypass the short-topic preset and test the core flexible dynamic generator!
    await runCarouselCase(
      2,
      "Why Incognito Chat is the future of WhatsApp and Meta AI. Explore how security is taking a leap forward with private AI conversations that disappear by default, protecting user privacy at all times.",
      "viral",
      "5"
    );

    // --- CASE 3: Single Post Creator ---
    console.log("\n📝 [CASE 3] Switching to Single Post Creator tab...");
    await page.click('#mode_single');
    await new Promise(resolve => setTimeout(resolve, 1000));

    console.log("   ├─ Entering Headline and Body content...");
    await page.evaluate(() => {
      document.getElementById('sp_headline').value = '';
      document.getElementById('sp_body').value = '';
    });
    await page.type('#sp_headline', 'Robotics moves to **Physical AI** in 2026');
    await page.type('#sp_body', 'Humanoid robots are learning real-world household chores like laundry, espresso-making, and package handling autonomously.');

    // Capture Square Post
    console.log("   ├─ Changing aspect ratio to Square (1:1)...");
    await page.evaluate(() => {
      const squareBtn = document.querySelector('.sp-size-btn[data-size="square"]');
      if (squareBtn) squareBtn.click();
    });
    await new Promise(resolve => setTimeout(resolve, 800));

    const squareDataUrl = await page.evaluate(() => {
      const canvas = document.getElementById('sp_canvas');
      return canvas ? canvas.toDataURL('image/png') : null;
    });
    if (squareDataUrl) {
      const base64Data = squareDataUrl.replace(/^data:image\/png;base64,/, "");
      fs.writeFileSync(path.join(outputDir, 'case3_single_post_square.png'), base64Data, 'base64');
      console.log("   ├─ Saved Single Post canvas image: case3_single_post_square.png");
    }

    // Change back to Portrait Post and test caption generation
    console.log("   ├─ Changing aspect ratio to Portrait (4:5)...");
    await page.evaluate(() => {
      const portraitBtn = document.querySelector('.sp-size-btn[data-size="portrait"]');
      if (portraitBtn) portraitBtn.click();
    });
    await new Promise(resolve => setTimeout(resolve, 800));

    const portraitDataUrl = await page.evaluate(() => {
      const canvas = document.getElementById('sp_canvas');
      return canvas ? canvas.toDataURL('image/png') : null;
    });
    if (portraitDataUrl) {
      const base64Data = portraitDataUrl.replace(/^data:image\/png;base64,/, "");
      fs.writeFileSync(path.join(outputDir, 'case3_single_post_portrait.png'), base64Data, 'base64');
      console.log("   ├─ Saved Single Post canvas image: case3_single_post_portrait.png");
    }

    console.log("   ├─ Expanding Caption Generator panel...");
    await page.evaluate(() => {
      const panel = document.querySelector('#sp_btn_generate_caption')?.closest('details');
      if (panel) panel.open = true;
      document.getElementById('sp_btn_generate_caption')?.scrollIntoView({ block: 'center' });
    });
    await new Promise(resolve => setTimeout(resolve, 500));

    // Choose LinkedIn platform tab
    console.log("   ├─ Selecting LinkedIn platform for social caption...");
    await page.evaluate(() => {
      const linkedinTab = document.querySelector('#sp_platform_tabs .source-tab[data-platform="linkedin"]');
      if (linkedinTab) linkedinTab.click();
    });
    await new Promise(resolve => setTimeout(resolve, 300));

    // Choose B2B tone
    await page.select('#sp_caption_tone', 'b2b');

    // Click generate caption
    console.log("   ├─ Clicking 'Generate Social Caption'...");
    await page.click('#sp_btn_generate_caption');
    await new Promise(resolve => setTimeout(resolve, 1500));

    const captionOutput = await page.evaluate(() => {
      return document.getElementById('sp_caption_output')?.value || '';
    });
    console.log(`   ├─ Caption Generated! Length: ${captionOutput.length} chars.`);
    assert(captionOutput.length > 50, 'Social caption is unexpectedly short or empty.');

    const captionsFilePath = path.join(outputDir, 'case3_social_captions.txt');
    fs.writeFileSync(captionsFilePath, `--- LinkedIn B2B Caption ---\n\n${captionOutput}\n`);
    console.log("   └─ Social caption saved to case3_social_captions.txt");

    // Take screenshot of Single Post Dashboard
    await page.screenshot({ path: path.join(outputDir, '02_single_post_dashboard.png'), fullPage: true });
    console.log("📸 Saved Single Post Creator dashboard screenshot.");


    // --- CASE 4: Project Library local storage & recovery ---
    console.log("\n📝 [CASE 4] Testing Project Library LocalStorage Save/Restore...");
    console.log("   ├─ Switching back to Carousel mode...");
    await page.click('#mode_carousel');
    await new Promise(resolve => setTimeout(resolve, 800));

    // Open Project Save Bar
    console.log("   ├─ Clicking 'Save Project' to open name inputs...");
    await page.click('#btn_save_project_open');
    await new Promise(resolve => setTimeout(resolve, 300));

    // Fill project name & confirm
    console.log("   ├─ Saving current carousel to Project Library...");
    await page.evaluate(() => {
      document.getElementById('save_project_name').value = 'Automated Live Test Campaign';
      document.getElementById('save_project_notes').value = 'Generated in Case 2 via Puppeteer Script';
      document.getElementById('btn_save_project_confirm').click();
    });
    await new Promise(resolve => setTimeout(resolve, 800));

    // Verify localStorage has the project
    const projectCheck = await page.evaluate(() => {
      const listItems = document.querySelectorAll('#user_projects_list .proj-item');
      const storage = JSON.parse(localStorage.getItem('navigo_projects_v1') || '[]');
      return {
        itemCount: listItems.length,
        firstName: listItems[0]?.querySelector('.item-title')?.textContent?.trim(),
        storageCount: storage.length,
        storedName: storage[0]?.name
      };
    });

    console.log(`   ├─ Verified Saved Projects inside Workspace List: ${projectCheck.itemCount}`);
    console.log(`   ├─ Saved Project Name in list: "${projectCheck.firstName}"`);
    console.log(`   ├─ Projects in LocalStorage: ${projectCheck.storageCount}`);
    console.log(`   └─ Project Name in LocalStorage: "${projectCheck.storedName}"`);

    assert(projectCheck.itemCount > 0, 'Saved project did not render in the Project Library list.');
    assert(projectCheck.storageCount > 0, 'Saved project did not save into LocalStorage.');

    // Save final state screenshot
    await page.screenshot({ path: path.join(outputDir, '03_final_library_state.png'), fullPage: true });
    console.log("📸 Saved final Project Library state screenshot.");

    console.log("\n✨ All operations verified successfully!");
    console.log(`📂 Outputs collected in folder: ${outputDir}`);

    const outputFiles = fs.readdirSync(outputDir);
    console.log("📂 Collected files count:", outputFiles.length);
    console.log("📂 File list:");
    outputFiles.forEach(file => {
      const stats = fs.statSync(path.join(outputDir, file));
      console.log(`   - ${file} (${(stats.size / 1024).toFixed(1)} KB)`);
    });

  } catch (err) {
    console.error("❌ Fatal Error in automated live testing:", err);
    process.exitCode = 1;
  } finally {
    if (browser) {
      console.log("🖥️ Closing browser...");
      await browser.close();
    }
    console.log("🚀 Testing Process Complete.");
  }
})();

const puppeteer = require('puppeteer-core');
const fs = require('fs');
const http = require('http');
const path = require('path');

async function waitForDownload(dir, ext, timeoutMs = 15000) {
  const startTime = Date.now();
  while (Date.now() - startTime < timeoutMs) {
    const files = fs.readdirSync(dir);
    const inProgress = files.some(f => f.endsWith('.crdownload'));
    if (!inProgress) {
      const completedFile = files.find(f => f.endsWith(ext));
      if (completedFile) {
        const filePath = path.join(dir, completedFile);
        const stats = fs.statSync(filePath);
        if (stats.size > 0) return completedFile;
      }
    }
    await new Promise(r => setTimeout(r, 200));
  }
  return null;
}

(async () => {
  console.log("🚀 Launching headless browser using local Chrome...");
  let browser;
  let staticServer;
  const browserErrors = [];
  const assert = (condition, message) => {
    if (!condition) throw new Error(message);
  };
  try {
    browser = await puppeteer.launch({
      headless: true,
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
  } catch (err) {
    console.error("❌ Failed to launch Puppeteer:", err);
    process.exit(1);
  }

  try {
    const page = await browser.newPage();
    await page.setCacheEnabled(false);
    page.on('pageerror', err => {
      browserErrors.push(err.message);
      console.error(`🌐 Browser PageError: ${err.message}`);
    });
    page.on('console', msg => {
      const txt = msg.text();
      if (msg.type() === 'error') {
        browserErrors.push(txt);
        console.error(`🌐 Browser Error Console: ${txt}`);
      } else {
        console.log(`🌐 Browser Console: ${txt}`);
      }
    });
    page.on('response', response => {
      if (response.status() >= 400) {
        const errStr = `${response.status()} ${response.url()}`;
        browserErrors.push(errStr);
        console.error(`🌐 Browser HTTP Error: ${errStr}`);
      }
    });
    
    // Set viewport to capture full dashboard
    await page.setViewport({ width: 1400, height: 1200 });
    
    const outputDir = path.join(__dirname, 'test_results');
    if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });
    for (const file of fs.readdirSync(outputDir)) {
      fs.rmSync(path.join(outputDir, file), { recursive: true, force: true });
    }
    await browser.defaultBrowserContext().setDownloadBehavior({
      policy: 'allow',
      downloadPath: outputDir
    });

    // Enable Chrome DevTools Protocol to download files directly into our test results folder
    console.log("📡 Configuring automatic file download whitelists...");
    const client = await page.target().createCDPSession();
    await client.send('Page.setDownloadBehavior', {
      behavior: 'allow',
      downloadPath: outputDir
    });

    const appRoot = path.resolve(__dirname, '..');
    const mimeTypes = {
      '.html': 'text/html',
      '.css': 'text/css',
      '.js': 'application/javascript',
      '.json': 'application/json',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.svg': 'image/svg+xml'
    };
    staticServer = http.createServer((req, res) => {
      const requestPath = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
      if (requestPath === '/favicon.ico') {
        res.writeHead(204);
        res.end();
        return;
      }
      const relativePath = requestPath === '/' ? 'index.html' : requestPath.slice(1);
      const filePath = path.resolve(appRoot, relativePath);

      if (!filePath.startsWith(appRoot)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }

      fs.readFile(filePath, (err, data) => {
        if (err) {
          res.writeHead(404);
          res.end('Not found');
          return;
        }

        res.writeHead(200, {
          'Content-Type': mimeTypes[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
          'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0'
        });
        res.end(data);
      });
    });
    await new Promise((resolve, reject) => {
      staticServer.once('error', reject);
      staticServer.listen(0, '127.0.0.1', resolve);
    });

    const serverUrl = `http://127.0.0.1:${staticServer.address().port}`;
    console.log(`📡 Connecting to local server: ${serverUrl}`);
    await page.goto(serverUrl, { waitUntil: 'networkidle2' });
    
    // Verify title
    const title = await page.title();
    console.log(`✅ Page Title verified: "${title}"`);
    assert(title.includes('NaviGo Carousel Studio'), 'Unexpected page title.');
    
    // 1. Check if jsPDF library is loaded successfully
    console.log("🧠 Verifying jsPDF library in window scope...");
    const jsPdfLoaded = await page.evaluate(() => {
      return !!(window.jspdf && window.jspdf.jsPDF);
    });
    if (jsPdfLoaded) {
      console.log("   └─ jsPDF successfully loaded via CDN script tag!");
    } else {
      throw new Error("jsPDF library not found on the window scope.");
    }

    // 2. Initial State Capture
    console.log("📸 Capturing initial dashboard state...");
    await page.screenshot({ path: path.join(outputDir, '01_initial_dashboard.png'), fullPage: true });
    
    // 3. Test Carousel AI Story Auto-Pipeline
    console.log("✍️ Entering sample prompt into AI Pipeline input...");
    await page.evaluate(() => {
      const input = document.getElementById('pipelineInput');
      if (input) input.value = '';
    });
    await page.type('#pipelineInput', 'Meta Launches Incognito Chat for Meta AI and whatsapp');
    
    console.log("⚙️ Configuring writing tone and slide count...");
    await page.select('#aiTone', 'viral');
    await page.select('#slideCountTarget', '4');
    
    console.log("⚡ Triggering Carousel Generation...");
    await page.click('#btn_generate_pipeline');
    
    // Wait for the loading overlay to appear and then disappear
    console.log("⌛ Waiting for AI loading overlay to complete rendering...");
    await new Promise(resolve => setTimeout(resolve, 800));
    await page.waitForFunction(() => {
      const overlay = document.getElementById('ai_loading_overlay');
      return !overlay || overlay.style.display === 'none';
    }, { timeout: 15000 });
    console.log("🎉 Carousel generated successfully!");
    console.log("🖱️ Clicking 'Apply & Render Slides' button on Content Review Modal...");
    await page.click('#cr_btn_apply');
    await new Promise(resolve => setTimeout(resolve, 1000)); // Wait for canvas renders
    
    const generatedSlideCount = await page.$$eval('#dashboard_carousel_grid canvas', canvases => canvases.length);
    assert(generatedSlideCount === 4, `Expected 4 generated slides, found ${generatedSlideCount}.`);
    await page.screenshot({ path: path.join(outputDir, '02_carousel_generated.png'), fullPage: true });

    // 4. Test LinkedIn PDF Compiler
    console.log("📄 Testing native LinkedIn PDF Compiler...");
    await page.evaluate(() => {
      if (window.jspdf && window.jspdf.jsPDF) {
        const OriginaljsPDF = window.jspdf.jsPDF;
        const wrapped = function(...args) {
          const instance = new OriginaljsPDF(...args);
          const originalSave = instance.save;
          instance.save = function(fileName) {
            const pdfBase64 = this.output('datauristring');
            window.lastSavedPDF = {
              fileName: fileName,
              data: pdfBase64
            };
            return originalSave.apply(this, arguments);
          };
          return instance;
        };
        wrapped.prototype = OriginaljsPDF.prototype;
        
        Object.defineProperty(window.jspdf, 'jsPDF', {
          value: wrapped,
          writable: true,
          configurable: true,
          enumerable: true
        });
      }
    });
    await page.click('#btn_download_pdf');
    
    // Wait for file download to write to disk
    console.log("⌛ Waiting for PDF download compile to complete...");
    await page.waitForFunction(() => !!window.lastSavedPDF, { timeout: 20000 });
    const pdfData = await page.evaluate(() => window.lastSavedPDF);
    const pdfFile = pdfData.fileName;
    const pdfPath = path.join(outputDir, pdfFile);
    fs.writeFileSync(pdfPath, pdfData.data.split(',')[1], 'base64');
    
    const stats = fs.statSync(pdfPath);
    assert(stats.size > 1024, 'PDF download was created but appears empty.');
    console.log(`   └─ LinkedIn PDF compiled and saved successfully to: ${pdfPath} (${(stats.size / 1024).toFixed(1)} KB)`);

    // 5. Test JSON Template Export (Save Draft)
    console.log("📦 Testing JSON Template Export (Save Draft)...");
    await page.evaluate(() => {
      const panel = document.querySelector('#btn_save_template')?.closest('details');
      if (panel) panel.open = true;
      document.getElementById('btn_save_template')?.scrollIntoView({ block: 'center' });
      
      // Hijack URL.createObjectURL to intercept JSON Blob exports
      const originalCreateObjectURL = URL.createObjectURL;
      URL.createObjectURL = function(blob) {
        const url = originalCreateObjectURL.apply(this, arguments);
        if (blob instanceof Blob && blob.type === 'application/json') {
          const reader = new FileReader();
          reader.onload = () => {
            window.lastSavedJSON = {
              data: reader.result
            };
          };
          reader.readAsText(blob);
        }
        return url;
      };
    });
    await new Promise(resolve => setTimeout(resolve, 300));
    await page.click('#btn_save_template');
    
    // Wait for JSON file to write to disk
    console.log("⌛ Waiting for JSON Template download to complete...");
    await page.waitForFunction(() => !!window.lastSavedJSON, { timeout: 15000 });
    const jsonData = await page.evaluate(() => window.lastSavedJSON);
    const jsonFile = 'navigo_studio_template_draft.json';
    const savedJsonPath = path.join(outputDir, jsonFile);
    fs.writeFileSync(savedJsonPath, jsonData.data, 'utf8');

    const jsonContent = fs.readFileSync(savedJsonPath, 'utf8');
    const parsedData = JSON.parse(jsonContent);
    assert(Array.isArray(parsedData.slides), 'Saved JSON template is missing slides.');
    assert(parsedData.slides.length === 4, `Saved JSON expected 4 slides, found ${parsedData.slides.length}.`);
    assert(!parsedData.slides.some(slide => (slide.layers || []).some(layer => layer.text === slide.headline && layer.x === 80 && layer.y === 900)), 'Saved JSON contains an auto-seeded duplicate headline layer.');
    console.log(`   ├─ JSON Template serialized successfully to: ${savedJsonPath}`);
    console.log(`   ├─ Version: ${parsedData.version}`);
    console.log(`   ├─ Slide Count: ${parsedData.slides.length}`);
    console.log(`   └─ Headline slide 1: "${parsedData.slides[0].headline}"`);

    // 6. Test JSON Template Import (Load Draft)
    if (savedJsonPath) {
      console.log("🔄 Testing JSON Template Import (Load Draft)...");
      
      // Disrupt the active UI inputs first to visually test the restore
      console.log("   ├─ Disrupting UI inputs (simulating fresh editor)...");
      await page.evaluate(() => {
        document.getElementById('brandName').value = 'Temporary Disrupted Brand';
        document.getElementById('handle').value = '@disrupted_handle';
        // Dispatch events so state updates
        document.getElementById('brandName').dispatchEvent(new Event('input'));
        document.getElementById('handle').dispatchEvent(new Event('input'));
      });
      await new Promise(resolve => setTimeout(resolve, 400));
      
      const currentBrand = await page.evaluate(() => document.getElementById('brandName').value);
      console.log(`   ├─ Brand Name disrupted to: "${currentBrand}"`);
      await page.screenshot({ path: path.join(outputDir, '03_disrupted_state.png'), fullPage: true });

      // Upload the previously saved JSON draft back
      console.log("   ├─ Uploading saved JSON template draft back to input...");
      const fileInput = await page.$('#btn_load_template');
      await fileInput.uploadFile(savedJsonPath);
      
      // Wait for reader and redraw promises
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Verify state was fully recovered
      const recoveredBrand = await page.evaluate(() => document.getElementById('brandName').value);
      const recoveredHandle = await page.evaluate(() => document.getElementById('handle').value);
      console.log(`   ├─ Recovered Brand Name: "${recoveredBrand}"`);
      console.log(`   ├─ Recovered Handle: "${recoveredHandle}"`);
      
      if (recoveredBrand === 'NaviGo Studio') {
        console.log("   └─ Schema deserialization successful! Workspace fully restored.");
      } else {
        throw new Error(`Schema recovery mismatch. Expected NaviGo Studio, found "${recoveredBrand}".`);
      }
      await page.screenshot({ path: path.join(outputDir, '04_restored_dashboard.png'), fullPage: true });
    }

    // 7. Test Single Post Creator
    console.log("🔄 Switching to Single Post Creator tab...");
    await page.click('#mode_single');
    await new Promise(resolve => setTimeout(resolve, 800));
    
    console.log("✍️ Entering Single Post metadata content...");
    await page.evaluate(() => {
      document.getElementById('sp_headline').value = '';
      document.getElementById('sp_body').value = '';
    });
    await page.type('#sp_headline', 'Robotics moves to **Physical AI** in 2026');
    await page.type('#sp_body', 'Humanoid robots are learning real-world household chores like laundry, espresso-making, and package handling autonomously.');
    
    // Test size formatting: Square (1:1)
    console.log("📐 Testing square aspect-ratio format...");
    await page.evaluate(() => {
      const squareBtn = document.querySelector('.sp-size-btn[data-size="square"]');
      if (squareBtn) squareBtn.click();
    });
    await new Promise(resolve => setTimeout(resolve, 600));
    
    const squareDataUrl = await page.evaluate(() => {
      const canvas = document.getElementById('sp_canvas');
      return canvas ? canvas.toDataURL('image/png') : null;
    });
    if (squareDataUrl) {
      const base64Data = squareDataUrl.replace(/^data:image\/png;base64,/, "");
      assert(base64Data.length > 10000, 'Square single-post canvas export appears empty.');
      fs.writeFileSync(path.join(outputDir, 'single_post_square.png'), base64Data, 'base64');
      console.log("   └─ saved single post (square) canvas successfully.");
    } else {
      throw new Error('Square single-post canvas was not available.');
    }
    
    // Toggle back to Portrait size
    await page.evaluate(() => {
      const portraitBtn = document.querySelector('.sp-size-btn[data-size="portrait"]');
      if (portraitBtn) portraitBtn.click();
    });
    await new Promise(resolve => setTimeout(resolve, 600));
    
    // Test Caption Generation
    console.log("🔮 Testing Social Media Caption Generator...");
    await page.evaluate(() => {
      const panel = document.querySelector('#sp_btn_generate_caption')?.closest('details');
      if (panel) panel.open = true;
      document.getElementById('sp_btn_generate_caption')?.scrollIntoView({ block: 'center' });

      const linkedinBtn = document.querySelector('#sp_platform_tabs .source-tab[data-platform="linkedin"]');
      if (linkedinBtn) linkedinBtn.click();
    });
    await new Promise(resolve => setTimeout(resolve, 300));
    await page.select('#sp_caption_tone', 'b2b');
    
    await page.evaluate(() => {
      document.getElementById('sp_btn_generate_caption')?.click();
    });
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const caption = await page.evaluate(() => {
      return document.getElementById('sp_caption_output').value;
    });
    assert(caption.length > 120, 'Generated caption is unexpectedly short.');
    console.log(`   ├─ Generated Caption Length: ${caption.length} characters`);
    console.log(`   └─ Sample Preview: "${caption.substring(0, 120).replace(/\n/g, ' ')}..."`);
    
    const portraitDataUrl = await page.evaluate(() => {
      const canvas = document.getElementById('sp_canvas');
      return canvas ? canvas.toDataURL('image/png') : null;
    });
    if (portraitDataUrl) {
      const base64Data = portraitDataUrl.replace(/^data:image\/png;base64,/, "");
      assert(base64Data.length > 10000, 'Portrait single-post canvas export appears empty.');
      fs.writeFileSync(path.join(outputDir, 'single_post_portrait.png'), base64Data, 'base64');
      console.log("   └─ saved single post (portrait) canvas successfully.");
    } else {
      throw new Error('Portrait single-post canvas was not available.');
    }

    // 8. Test Single Post Creator Interactive Editing & Cancel (Delete) button
    console.log("🔄 Testing Single Post interactive editing & delete button...");
    
    await page.evaluate(() => {
      document.getElementById('sp_btn_add_layer')?.click();
    });
    await new Promise(resolve => setTimeout(resolve, 500));

    // Scroll the canvas back into view first!
    await page.evaluate(() => {
      document.getElementById('sp_canvas')?.scrollIntoView({ block: 'center' });
    });
    await new Promise(resolve => setTimeout(resolve, 800)); // wait for smooth scroll
    
    // We are already on Single Post tab, let's get the active layer screen coordinates
    const debugInfo = await page.evaluate(() => {
      const canvas = document.getElementById('sp_canvas');
      const rect = canvas.getBoundingClientRect();
      const active = SP_STATE.layers.find(l => l.id === SP_STATE.activeLayerId);
      if (!active) return { error: "No active layer" };
      const sX = rect.width / canvas.width;
      const sY = rect.height / canvas.height;
      const canvasX = active.x + active.maxWidth / 2;
      const canvasY = active.y - active.fontSize / 2;
      
      // Inline implementation of hitTestLayer
      const b = getLayerBounds(active, canvas);
      const P = 12;
      const hitTestPassed = (canvasX >= b.x - P && canvasX <= b.x + b.w + P && canvasY >= b.y - P && canvasY <= b.y + b.h + P);

      return {
        canvasWidth: canvas.width,
        canvasHeight: canvas.height,
        rectLeft: rect.left,
        rectTop: rect.top,
        rectWidth: rect.width,
        rectHeight: rect.height,
        layer: { id: active.id, x: active.x, y: active.y, maxWidth: active.maxWidth, fontSize: active.fontSize, text: active.text },
        clickX: rect.left + canvasX * sX, // strict viewport-relative coordinates
        clickY: rect.top + canvasY * sY,
        hitTestPassed: hitTestPassed,
        bounds: b
      };
    });
    console.log("   ├─ DEBUG INFO:", JSON.stringify(debugInfo, null, 2));

    const spLayerCoords = { x: debugInfo.clickX, y: debugInfo.clickY };
    
    assert(!!spLayerCoords, "Active layer coordinates not found in Single Post.");
    console.log(`   ├─ Dispatching double-click event on Single Post canvas at x=${Math.round(spLayerCoords.x)}, y=${Math.round(spLayerCoords.y)}`);
    await page.evaluate((coords) => {
      const canvas = document.getElementById('sp_canvas');
      const event = new MouseEvent('dblclick', {
        clientX: coords.x,
        clientY: coords.y,
        bubbles: true,
        cancelable: true,
        view: window
      });
      canvas.dispatchEvent(event);
    }, spLayerCoords);
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Assert inline editor is active
    const spEditorExists = await page.evaluate(() => !!document.getElementById('sp_inline_editor'));
    assert(spEditorExists, "Single Post inline editor did not open.");
    console.log("   ├─ Single Post inline editor successfully spawned!");
    
    // Type in editor
    await page.type('#sp_inline_editor', ' - Edited Live');
    await page.screenshot({ path: path.join(outputDir, '05_single_post_inline_editing.png'), fullPage: true });
    
    // Press Ctrl+Enter to commit
    console.log("   ├─ Pressing Ctrl+Enter to commit inline edit...");
    await page.keyboard.down('Control');
    await page.keyboard.press('Enter');
    await page.keyboard.up('Control');
    await new Promise(resolve => setTimeout(resolve, 400));
    
    // Assert inline editor is removed
    const spEditorClosed = await page.evaluate(() => !document.getElementById('sp_inline_editor'));
    assert(spEditorClosed, "Single Post inline editor did not close after commit.");
    
    // Verify text updated
    const spUpdatedText = await page.evaluate(() => SP_STATE.layers.find(l => l.id === SP_STATE.activeLayerId).text);
    console.log(`   ├─ Commited text: "${spUpdatedText}"`);
    assert(spUpdatedText.includes('Edited Live'), "Updated text was not saved.");
    await page.screenshot({ path: path.join(outputDir, '06_single_post_inline_edited.png'), fullPage: true });
    
    // Test Canvas Delete/Cancel button in Single Post
    const spDelCoords = await page.evaluate(() => {
      if (!SP_DEL_BTN_POS) return null;
      const canvas = document.getElementById('sp_canvas');
      const rect = canvas.getBoundingClientRect();
      const sX = rect.width / canvas.width;
      const sY = rect.height / canvas.height;
      return {
        x: rect.left + SP_DEL_BTN_POS.x * sX, // viewport-relative
        y: rect.top + SP_DEL_BTN_POS.y * sY
      };
    });
    
    assert(!!spDelCoords, "Single Post canvas delete button coordinates not found.");
    console.log(`   ├─ Dispatching mousedown deletion event on Single Post canvas at x=${Math.round(spDelCoords.x)}, y=${Math.round(spDelCoords.y)}`);
    const spInitialLayersCount = await page.evaluate(() => SP_STATE.layers.length);
    
    await page.evaluate((coords) => {
      const canvas = document.getElementById('sp_canvas');
      const event = new MouseEvent('mousedown', {
        clientX: coords.x,
        clientY: coords.y,
        bubbles: true,
        cancelable: true,
        view: window,
        button: 0
      });
      canvas.dispatchEvent(event);
    }, spDelCoords);
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const spFinalLayersCount = await page.evaluate(() => SP_STATE.layers.length);
    console.log(`   └─ Layers count: ${spInitialLayersCount} -> ${spFinalLayersCount}`);
    assert(spFinalLayersCount === spInitialLayersCount - 1, "Layer was not deleted successfully.");
    await page.screenshot({ path: path.join(outputDir, '07_single_post_layer_deleted.png'), fullPage: true });

    // 9. Test Carousel Creator Interactive Editing & Cancel (Delete) button
    console.log("🔄 Testing Carousel Creator interactive editing & delete button...");
    
    // Switch to Carousel Mode via direct JS click to avoid any headless tab click swallowing
    await page.evaluate(() => {
      document.getElementById('mode_carousel')?.click();
    });
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Make sure Carousel Creator layers panel details block is open and scrolled into view
    await page.evaluate(() => {
      const btn = document.getElementById('cs_btn_add_layer');
      if (btn) {
        const details = btn.closest('details');
        if (details) details.open = true;
        btn.scrollIntoView({ block: 'center' });
      }
    });
    await new Promise(resolve => setTimeout(resolve, 600));
    
    // Add two new text layers to slide 1 to satisfy minimum layer count constraint for deletion
    console.log("   ├─ Clicking 'Add Text Layer' button twice...");
    await page.evaluate(() => {
      if (typeof setCSActiveLayer === 'function') {
        setCSActiveLayer(0, state.slides[0]?.activeLayerId || (state.slides[0]?.layers[0]?.id || null));
      }
      document.getElementById('cs_btn_add_layer')?.click();
    });
    await new Promise(resolve => setTimeout(resolve, 300));
    await page.evaluate(() => {
      document.getElementById('cs_btn_add_layer')?.click();
    });
    await new Promise(resolve => setTimeout(resolve, 500));

    // Scroll Carousel Grid into view
    await page.evaluate(() => {
      document.querySelector('#dashboard_carousel_grid canvas')?.scrollIntoView({ block: 'center' });
    });
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Check visibility states of modes and containers
    const visibilityInfo = await page.evaluate(() => {
      const cSec = document.getElementById('carousel_section');
      const sSec = document.getElementById('single_post_section');
      const activeTab = document.querySelector('.header-mode-tab.active')?.id;
      const canvas = document.getElementById('canvas_s_0');
      const rect = canvas ? canvas.getBoundingClientRect() : null;
      return {
        carouselSectionDisplay: cSec?.style.display,
        singlePostSectionDisplay: sSec?.style.display,
        activeTab: activeTab,
        canvasExists: !!canvas,
        canvasRect: rect
      };
    });
    console.log("   ├─ VISIBILITY INFO:", JSON.stringify(visibilityInfo, null, 2));

    // Get coordinates of first canvas active layer
    const debugInfoCS = await page.evaluate(() => {
      const canvas = document.querySelector('#dashboard_carousel_grid canvas');
      if (!canvas) return { error: "No carousel canvas found" };
      const rect = canvas.getBoundingClientRect();
      const slide = state.slides[0];
      if (!slide) return { error: "No slide 1 found" };
      const active = slide.layers.find(l => l.id === slide.activeLayerId);
      if (!active) return { error: "No active layer in slide 1", slide: slide };
      const sX = rect.width / canvas.width;
      const sY = rect.height / canvas.height;
      const canvasX = active.x + active.maxWidth / 2;
      const canvasY = active.y - active.fontSize / 2;

      return {
        canvasWidth: canvas.width,
        canvasHeight: canvas.height,
        rectLeft: rect.left,
        rectTop: rect.top,
        rectWidth: rect.width,
        rectHeight: rect.height,
        layer: { id: active.id, x: active.x, y: active.y, maxWidth: active.maxWidth, fontSize: active.fontSize, text: active.text },
        clickX: rect.left + canvasX * sX,
        clickY: rect.top + canvasY * sY
      };
    });
    console.log("   ├─ CAROUSEL DEBUG INFO:", JSON.stringify(debugInfoCS, null, 2));

    const csLayerCoords = { x: debugInfoCS.clickX || 0, y: debugInfoCS.clickY || 0 };
    
    assert(!!csLayerCoords, "Active layer coordinates not found in Carousel Slide 1.");
    console.log(`   ├─ Dispatching double-click event on Carousel canvas at x=${Math.round(csLayerCoords.x)}, y=${Math.round(csLayerCoords.y)}`);
    await page.evaluate((coords) => {
      const canvas = document.querySelector('#dashboard_carousel_grid canvas');
      const event = new MouseEvent('dblclick', {
        clientX: coords.x,
        clientY: coords.y,
        bubbles: true,
        cancelable: true,
        view: window
      });
      canvas.dispatchEvent(event);
    }, csLayerCoords);
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Assert inline editor is active
    const csEditorExists = await page.evaluate(() => !!document.getElementById('cs_inline_editor'));
    assert(csEditorExists, "Carousel inline editor did not open.");
    console.log("   ├─ Carousel inline editor successfully spawned!");
    
    // Type in editor
    await page.type('#cs_inline_editor', ' - Edited Slide');
    await page.screenshot({ path: path.join(outputDir, '08_carousel_inline_editing.png'), fullPage: true });
    
    // Press Ctrl+Enter to commit
    console.log("   ├─ Pressing Ctrl+Enter to commit inline edit...");
    await page.keyboard.down('Control');
    await page.keyboard.press('Enter');
    await page.keyboard.up('Control');
    await new Promise(resolve => setTimeout(resolve, 400));
    
    // Assert inline editor is removed
    const csEditorClosed = await page.evaluate(() => !document.getElementById('cs_inline_editor'));
    assert(csEditorClosed, "Carousel inline editor did not close after commit.");
    
    // Verify text updated
    const csUpdatedText = await page.evaluate(() => {
      const slide = state.slides[0];
      return slide.layers.find(l => l.id === slide.activeLayerId).text;
    });
    console.log(`   ├─ Commited text: "${csUpdatedText}"`);
    assert(csUpdatedText.includes('Edited Slide'), "Updated carousel text was not saved.");
    await page.screenshot({ path: path.join(outputDir, '09_carousel_inline_edited.png'), fullPage: true });
    
    // Test Canvas Delete/Cancel button in Carousel
    const csDelCoords = await page.evaluate(() => {
      if (!CS_DEL_BTN_POS) return null;
      const canvas = document.querySelector('#dashboard_carousel_grid canvas');
      const rect = canvas.getBoundingClientRect();
      const sX = rect.width / canvas.width;
      const sY = rect.height / canvas.height;
      return {
        x: rect.left + CS_DEL_BTN_POS.x * sX,
        y: rect.top + CS_DEL_BTN_POS.y * sY
      };
    });
    
    assert(!!csDelCoords, "Carousel canvas delete button coordinates not found.");
    console.log(`   ├─ Dispatching mousedown deletion event on Carousel canvas at x=${Math.round(csDelCoords.x)}, y=${Math.round(csDelCoords.y)}`);
    const csInitialLayersCount = await page.evaluate(() => state.slides[0].layers.length);
    
    await page.evaluate((coords) => {
      const canvas = document.querySelector('#dashboard_carousel_grid canvas');
      const event = new MouseEvent('mousedown', {
        clientX: coords.x,
        clientY: coords.y,
        bubbles: true,
        cancelable: true,
        view: window,
        button: 0
      });
      canvas.dispatchEvent(event);
    }, csDelCoords);
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const csFinalLayersCount = await page.evaluate(() => state.slides[0].layers.length);
    console.log(`   └─ Slide 1 layers count: ${csInitialLayersCount} -> ${csFinalLayersCount}`);
    assert(csFinalLayersCount === csInitialLayersCount - 1, "Carousel layer was not deleted successfully.");
    await page.screenshot({ path: path.join(outputDir, '10_carousel_layer_deleted.png'), fullPage: true });

    assert(browserErrors.length === 0, `Browser console/page errors detected:\n${browserErrors.join('\n')}`);
    
    console.log("✨ All interface segments and new operations successfully tested and verified!");
    
  } catch (err) {
    console.error("❌ Error encountered during browser testing:", err);
    if (browserErrors.length > 0) {
      console.error("🌐 Browser Console/Page Errors:", browserErrors);
    }
    process.exitCode = 1;
  } finally {
    if (browser) await browser.close();
    if (staticServer) {
      await new Promise(resolve => staticServer.close(resolve));
    }
  }
})();

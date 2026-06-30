// NaviGo Carousel Studio - Drawing Engine & State Manager

// Unsplash API
let UNSPLASH_ACCESS_KEY = localStorage.getItem('UNSPLASH_ACCESS_KEY') || '';

// DeepSeek API
let DEEPSEEK_API_KEY = localStorage.getItem('DEEPSEEK_API_KEY') || '';

// Global State
const state = {
  theme: 'news', // editorial, tech, emerald, news, custom
  customTheme: {
    bgType: 'gradient', // solid, gradient, linear
    colorBg: '#0f172a',
    colorBg2: '#020617',
    colorAccent: '#3b82f6',
    colorText: '#ffffff',
    colorText2: '#94a3b8',
    fontHeader: 'Montserrat',
    styleOverlay: 'watermark'
  },
  brandName: 'NaviGo Tech Solutions',
  handle: '@navigotechsolutions',
  channelDesc: 'Web • Apps • SEO • Branding • AI Marketing',
  ctaText: "Comment **\"GROW\"** below and we'll DM you our free AI marketing automation framework!",
  
  // Dynamic Slides List (Flexible number of slides)
  slides: [
    {
      layout: 'cover',
      headline: 'AI Auto-Agents **Run the Entire** Development Pipeline',
      line1: 'AI AUTO-AGENTS',
      line2: 'RUN THE PIPELINE',
      coverStyle: 'kitchen',
      customImageSrc: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1080&q=80',
      customImageObj: null
    },
    {
      layout: 'tweet',
      headline: 'Anthropic Quietly **Doubles Claude Limits** for Power Users',
      body: 'Anthropic has rolled out massive capacity increases. Power users report running dozens of deep coding loops without hitting usage caps—changing how agency workflows scale.',
      tweetHandle: '@navigotechsolutions',
      tweetName: 'NaviGo Tech Solutions',
      tweetText: 'We have significantly increased Claude usage limits. You can now build, debug, and run code with fewer interruptions than ever before.',
      tweetEngagement: '2.4M Views  ·  12K Likes  ·  3.1K Retweets',
      customImageSrc: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=1080&q=80',
      customImageObj: null
    },
    {
      layout: 'bullets',
      headline: 'Developer Workflows Now Run **4x Longer Without Caps**',
      bullets: [
        'Agentic loops can execute deep, multi-file codebases in a single session.',
        'Perfect for large-scale automation and content pipeline scaling.',
        'Maximizes agency build speeds and minimizes development friction.'
      ],
      customImageSrc: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1080&q=80',
      customImageObj: null,
      caption: 'NAVIGO AI PERFORMANCE ENGINE'
    },
    {
      layout: 'cta',
      headline: 'Are you ready to **automate your business?**',
      customImageSrc: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1080&q=80',
      customImageObj: null
    }
  ],

  // Image preloading
  images: {
    kitchen: null,
    cafe: null,
    studio: null,
    logo: null
  },

  // Video Animation State
  animation: {
    isAnimating: false,
    frameId: null,
    frameNum: 0,
    particles: []
  }
};

const brandProfiles = {
  navigo: {
    brandName: 'NaviGo Tech Solutions',
    handle: '@navigotechsolutions',
    channelDesc: 'Web • Apps • SEO • Branding • AI Marketing',
    ctaText: "Comment **\"GROW\"** below and we'll DM you our free AI marketing automation framework!",
    theme: 'news'
  },
  cyberguard: {
    brandName: 'CyberGuard Security',
    handle: '@cyberguard_threats',
    channelDesc: 'Cybersecurity breakdowns • Zero-day vulnerabilities • B2B Threat analysis',
    ctaText: "Comment **\"SHIELD\"** and we'll send our 2026 enterprise cybersecurity checklist!",
    theme: 'tech'
  },
  fitflow: {
    brandName: 'FitFlow Wellness',
    handle: '@fitflow_wellness',
    channelDesc: 'Holistic health tips • Mindful mobility • Daily fitness & nutrition alignment',
    ctaText: "Comment **\"ALIGNED\"** and we'll send you our 7-day morning somatic movement guide!",
    theme: 'editorial'
  },
  fintech: {
    brandName: 'FinTech Hub',
    handle: '@fintech_hub_media',
    channelDesc: 'Macroeconomics • Crypto metrics • High-end banking tech analysis',
    ctaText: "Comment **\"AUDIT\"** below and we'll DM you our private wealth management roadmap!",
    theme: 'news'
  }
};

// Canvas Resolution
const CANVAS_WIDTH = 1080;
const CANVAS_HEIGHT = 1350;

// Tracks which slide indices are currently loading an image
const _loadingSlides = new Set();

// Draws a branded shimmer placeholder while an image is still loading
function drawImageLoadingShimmer(ctx) {
  const grad = ctx.createLinearGradient(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  grad.addColorStop(0,   '#0a1424');
  grad.addColorStop(0.5, '#0f1f38');
  grad.addColorStop(1,   '#070e1a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Subtle grid overlay
  ctx.strokeStyle = 'rgba(30,144,255,0.04)';
  ctx.lineWidth = 1;
  for (let x = 0; x < CANVAS_WIDTH; x += 60) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, CANVAS_HEIGHT); ctx.stroke();
  }
  for (let y = 0; y < CANVAS_HEIGHT; y += 60) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CANVAS_WIDTH, y); ctx.stroke();
  }

  // Centred loading indicator
  const cx = CANVAS_WIDTH / 2, cy = CANVAS_HEIGHT / 2;
  ctx.save();
  ctx.strokeStyle = 'rgba(30,144,255,0.35)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy - 30, 44, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(30,144,255,0.9)';
  ctx.beginPath();
  ctx.arc(cx, cy - 30, 44, -Math.PI / 2, Math.PI / 4);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.font = '600 22px "Inter", sans-serif';
  ctx.textAlign = 'center';
  if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '2px';
  ctx.fillText('LOADING IMAGE...', cx, cy + 42);
  ctx.restore();
}

// Initialize
window.addEventListener('DOMContentLoaded', async () => {
  // Always bind events first — buttons must work even if canvas rendering fails
  bindEvents();
  bindSinglePostEvents();

  await preloadImages();

  // Restore last saved draft from localStorage
  const restored = loadFromLocalStorage();
  if (restored) {
    showToast('Draft restored from last session', '#1e90ff');
  }

  // Sync theme tab button to match restored or default theme
  const themes = ['editorial', 'tech', 'emerald', 'news', 'custom'];
  themes.forEach(t => {
    const b = document.getElementById(`theme_${t}`);
    if (b) { b.classList.remove('active'); b.setAttribute('aria-checked', 'false'); }
  });
  const activeThemeBtn = document.getElementById(`theme_${state.theme}`);
  if (activeThemeBtn) { activeThemeBtn.classList.add('active'); activeThemeBtn.setAttribute('aria-checked', 'true'); }

  // Build grid and do first render immediately — don't block on fonts
  rebuildSlideInterfaces();

  state.slides.forEach((slide, index) => {
    loadCustomSlideImage(index, slide.customImageSrc);
  });

  try {
    renderAllSlides();
  } catch (e) {
    console.warn('Slide render error (non-fatal):', e);
  }

  // Re-render once fonts are ready for crisp text (non-blocking)
  if (document.fonts) {
    document.fonts.ready
      .then(() => { renderAllSlides(); })
      .catch(() => {});
    document.fonts.onloadingdone = () => { renderAllSlides(); };
  }

  setTimeout(() => initCarouselLayers(), 50);
  renderProjectsList();
});

// Preload templates
async function preloadImages() {
  const loadImg = (src) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

  state.images.kitchen = await loadImg('img/covers/cover_kitchen.png');
  state.images.cafe = await loadImg('img/covers/cover_cafe.png');
  state.images.studio = await loadImg('img/covers/cover_studio.png');
  state.images.logo = await loadImg('img/logo.png?v=1.0.20');
}

// Rebuild both dynamic sidebar slide editors and live canvases in one single pass
function rebuildSlideInterfaces() {
  rebuildPreviewCanvases();
  rebuildSidebarEditors();
  // Re-sync carousel layers panel after rebuild
  setTimeout(() => {
    state.slides.forEach((_, i) => ensureSlideHasLayer(i));
    if (CS_ACTIVE_SLIDE >= state.slides.length) CS_ACTIVE_SLIDE = 0;
    CS_DEL_BTN_POS = null;
    const ind = document.getElementById('cs_slide_indicator');
    if (ind) ind.textContent = `Slide ${CS_ACTIVE_SLIDE + 1}`;
    syncCSToLayer(getCSActiveLayer(CS_ACTIVE_SLIDE));
    renderCSLayersList(CS_ACTIVE_SLIDE);
  }, 20);
}

// Highlight the active slide card in the preview grid
function setActiveSlide(index) {
  document.querySelectorAll('.slide-card').forEach((card, i) => {
    card.classList.toggle('slide-active', i === index);
  });
  const activeCard = document.querySelector('.slide-card.slide-active');
  if (activeCard) activeCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Generate canvases and overlay action buttons dynamically in the live dashboard viewport
function rebuildPreviewCanvases() {
  const grid = document.getElementById('dashboard_carousel_grid');
  if (!grid) return;
  grid.innerHTML = '';
  
  state.slides.forEach((slide, index) => {
    const card = document.createElement('div');
    card.className = 'slide-card';
    card.id = `slide_card_${index}`;
    
    // Viewport
    const viewport = document.createElement('div');
    viewport.className = 'slide-viewport';
    
    // Zoom Button
    const zoomBtn = document.createElement('button');
    zoomBtn.className = 'slide-zoom-btn';
    zoomBtn.innerHTML = '<i class="fa-solid fa-magnifying-glass-plus"></i>';
    zoomBtn.setAttribute('data-slide', index);
    zoomBtn.setAttribute('title', 'Zoom Slide');
    zoomBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setActiveSlide(index);
      openZoomModal(index);
    });
    
    // Canvas
    const canvas = document.createElement('canvas');
    canvas.id = `canvas_s_${index}`;
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;

    // Attach layer interaction events after canvas is in DOM (deferred)
    setTimeout(() => initCarouselCanvasEvents(canvas, index), 0);

    viewport.appendChild(zoomBtn);
    viewport.appendChild(canvas);
    
    // Cover video/steam animation player overlay
    if (slide.layout === 'cover') {
      const playBtn = document.createElement('button');
      playBtn.className = 'cover-video-btn';
      playBtn.id = 'cover_video_btn';
      playBtn.style.position = 'absolute';
      playBtn.style.bottom = '14px';
      playBtn.style.left = '14px';
      playBtn.style.width = '38px';
      playBtn.style.height = '38px';
      playBtn.style.background = 'rgba(2, 7, 13, 0.85)';
      playBtn.style.border = '1px solid rgba(255, 255, 255, 0.1)';
      playBtn.style.borderRadius = '50%';
      playBtn.style.display = 'flex';
      playBtn.style.alignItems = 'center';
      playBtn.style.justifyContent = 'center';
      playBtn.style.color = '#fff';
      playBtn.style.cursor = 'pointer';
      playBtn.style.zIndex = '10';
      
      const playIcon = document.createElement('i');
      playIcon.className = `fa-solid ${state.animation.isAnimating ? 'fa-pause' : 'fa-play'}`;
      playIcon.id = 'cover_play_icon';
      playBtn.appendChild(playIcon);
      
      playBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleCoverAnimation();
      });
      viewport.appendChild(playBtn);
    }
    
    // Label & Layout tags
    const label = document.createElement('div');
    label.className = 'slide-label';
    label.style.display = 'flex';
    label.style.justifyContent = 'space-between';
    label.style.alignItems = 'center';
    label.style.fontSize = '10px';
    label.style.color = 'var(--text-secondary)';
    
    const labelText = document.createElement('span');
    labelText.textContent = `Slide ${index + 1} (${slide.layout.toUpperCase()})`;
    label.appendChild(labelText);
    
    // Control Button Action row
    const btnRow = document.createElement('div');
    btnRow.style.display = 'flex';
    btnRow.style.gap = '8px';
    btnRow.style.marginTop = '6px';
    
    const dlBtn = document.createElement('button');
    dlBtn.className = 'btn-download-slide btn-secondary';
    dlBtn.style.flex = '1';
    dlBtn.style.padding = '8px 12px';
    dlBtn.style.fontSize = '9px';
    dlBtn.innerHTML = '<i class="fa-solid fa-download"></i> Download';
    dlBtn.addEventListener('click', () => {
      downloadCanvas(`canvas_s_${index}`, `${state.brandName.toLowerCase()}_slide${index + 1}.png`, index);
    });

    const dupBtn = document.createElement('button');
    dupBtn.className = 'btn-download-slide btn-secondary';
    dupBtn.style.padding = '8px 12px';
    dupBtn.style.fontSize = '9px';
    dupBtn.innerHTML = '<i class="fa-solid fa-copy"></i>';
    dupBtn.setAttribute('title', 'Duplicate Slide');
    dupBtn.addEventListener('click', () => { duplicateSlide(index); });

    btnRow.appendChild(dlBtn);
    btnRow.appendChild(dupBtn);

    if (state.slides.length > 1) {
      const delBtn = document.createElement('button');
      delBtn.className = 'btn-download-slide btn-secondary';
      delBtn.style.background = 'rgba(255, 71, 87, 0.05)';
      delBtn.style.borderColor = 'rgba(255, 71, 87, 0.1)';
      delBtn.style.color = '#ff4757';
      delBtn.style.padding = '8px 12px';
      delBtn.style.fontSize = '9px';
      delBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
      delBtn.setAttribute('title', 'Delete Slide');
      delBtn.addEventListener('click', () => { deleteSlide(index); });
      btnRow.appendChild(delBtn);
    }
    
    // Unsplash photo attribution (required by API guidelines)
    const credit = document.createElement('div');
    credit.className = 'unsplash-credit';
    credit.id = `credit_${index}`;
    const c = slide.imageCredit;
    if (c) {
      credit.innerHTML = `📷 <a href="${c.photographerUrl}" target="_blank" rel="noopener">${c.photographerName}</a> on <a href="https://unsplash.com/?utm_source=navigo_studio&utm_medium=referral" target="_blank" rel="noopener">Unsplash</a>`;
    }

    card.appendChild(viewport);
    card.appendChild(label);
    card.appendChild(btnRow);
    card.appendChild(credit);

    grid.appendChild(card);
  });
}

// Generate premium collapsible slide config inputs dynamically in the sidebar editor
function rebuildSidebarEditors() {
  const container = document.getElementById('dynamic_slide_editors');
  if (!container) return;
  container.innerHTML = '';
  
  state.slides.forEach((slide, index) => {
    const card = document.createElement('div');
    card.className = 'glass-panel';
    card.style.padding = '18px';
    card.style.marginBottom = '16px';
    card.style.background = 'rgba(255, 255, 255, 0.01)';
    card.style.borderColor = 'rgba(255, 255, 255, 0.05)';
    card.style.position = 'relative';
    
    // Header
    const header = document.createElement('div');
    header.style.display = 'flex';
    header.style.justifyContent = 'space-between';
    header.style.alignItems = 'center';
    header.style.cursor = 'pointer';
    header.style.borderBottom = '1px solid rgba(255, 255, 255, 0.05)';
    header.style.paddingBottom = '10px';
    header.style.marginBottom = '12px';
    
    const title = document.createElement('h4');
    title.style.fontFamily = '"Montserrat", sans-serif';
    title.style.fontSize = '12px';
    title.style.fontWeight = '800';
    title.style.color = 'var(--accent-blue)';
    title.style.textTransform = 'uppercase';
    title.style.letterSpacing = '1px';
    title.innerHTML = `<i class="fa-solid fa-file-powerpoint me-1"></i> Slide ${index + 1} (${slide.layout.toUpperCase()})`;
    
    const controls = document.createElement('div');
    controls.style.display = 'flex';
    controls.style.gap = '8px';
    
    // Up arrow
    if (index > 0) {
      const upBtn = document.createElement('button');
      upBtn.className = 'source-tab';
      upBtn.style.padding = '4px 8px';
      upBtn.style.width = 'auto';
      upBtn.style.fontSize = '10px';
      upBtn.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
      upBtn.setAttribute('title', 'Move Up');
      upBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        moveSlide(index, 'up');
      });
      controls.appendChild(upBtn);
    }
    
    // Down arrow
    if (index < state.slides.length - 1) {
      const downBtn = document.createElement('button');
      downBtn.className = 'source-tab';
      downBtn.style.padding = '4px 8px';
      downBtn.style.width = 'auto';
      downBtn.style.fontSize = '10px';
      downBtn.innerHTML = '<i class="fa-solid fa-arrow-down"></i>';
      downBtn.setAttribute('title', 'Move Down');
      downBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        moveSlide(index, 'down');
      });
      controls.appendChild(downBtn);
    }
    
    // Delete
    if (state.slides.length > 1) {
      const delBtn = document.createElement('button');
      delBtn.className = 'source-tab';
      delBtn.style.background = 'rgba(255, 71, 87, 0.15)';
      delBtn.style.color = '#ff4757';
      delBtn.style.padding = '4px 8px';
      delBtn.style.width = 'auto';
      delBtn.style.fontSize = '10px';
      delBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
      delBtn.setAttribute('title', 'Delete Slide');
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteSlide(index);
      });
      controls.appendChild(delBtn);
    }
    
    header.appendChild(title);
    header.appendChild(controls);
    card.appendChild(header);
    
    // Body Form Inputs
    const body = document.createElement('div');
    body.className = 'slide-card-body';
    
    // 1. Layout selection
    const layoutGroup = document.createElement('div');
    layoutGroup.className = 'form-group';
    const layoutLabel = document.createElement('label');
    layoutLabel.textContent = 'Slide Layout Style';
    const layoutSelect = document.createElement('select');
    layoutSelect.style.background = 'rgba(0,0,0,0.2)';
    layoutSelect.style.borderColor = 'rgba(255,255,255,0.08)';
    
    const layouts = [
      { val: 'cover', text: 'Cover Slide Layout' },
      { val: 'tweet', text: 'X-Post Tweet Card Layout' },
      { val: 'bullets', text: 'Bullets & Analytics Layout' },
      { val: 'cta', text: 'Call-To-Action Layout' }
    ];
    layouts.forEach(l => {
      const opt = document.createElement('option');
      opt.value = l.val;
      opt.text = l.text;
      if (slide.layout === l.val) opt.selected = true;
      layoutSelect.appendChild(opt);
    });
    
    layoutSelect.addEventListener('change', (e) => {
      slide.layout = e.target.value;
      
      // Initialize basic layouts defaults
      if (slide.layout === 'bullets' && (!slide.bullets || slide.bullets.length === 0)) {
        slide.bullets = [
          'High-conversion bullet takeaway sentence.',
          'Double Claude limits scale dev productivity.',
          'Optimize SEO metadata and layout pipelines.'
        ];
        slide.caption = 'PERFORMANCE ENGINE';
      } else if (slide.layout === 'tweet' && !slide.tweetText) {
        slide.tweetHandle = state.handle;
        slide.tweetName = state.brandName;
        slide.tweetText = slide.headline || 'Compilation of private coding pipelines.';
        slide.tweetEngagement = '4.8M Views  ·  22K Likes';
      }
      
      rebuildSlideInterfaces();
      renderAllSlides();
    });
    
    layoutGroup.appendChild(layoutLabel);
    layoutGroup.appendChild(layoutSelect);
    body.appendChild(layoutGroup);
    
    // 2. Headline input (Present in ALL layouts!)
    const headlineGroup = document.createElement('div');
    headlineGroup.className = 'form-group';
    const headlineLabel = document.createElement('label');
    headlineLabel.textContent = 'Headline Text (**Highlight**)';
    const headlineInput = document.createElement('input');
    headlineInput.type = 'text';
    headlineInput.value = slide.headline || '';
    headlineInput.placeholder = 'e.g. AI auto-agents **scale your business**';
    headlineInput.addEventListener('input', (e) => {
      slide.headline = e.target.value;
      renderAllSlides();
    });
    headlineGroup.appendChild(headlineLabel);
    headlineGroup.appendChild(headlineInput);
    body.appendChild(headlineGroup);
    
    // 3. Layout Specific Inputs
    if (slide.layout === 'cover') {
      const row = document.createElement('div');
      row.className = 'form-row';
      
      const g1 = document.createElement('div');
      g1.className = 'form-group';
      const l1 = document.createElement('label');
      l1.textContent = 'Cover Prefix';
      const i1 = document.createElement('input');
      i1.type = 'text';
      i1.value = slide.line1 || '';
      i1.placeholder = 'AI AUTO-AGENTS';
      i1.addEventListener('input', (e) => {
        slide.line1 = e.target.value;
        renderAllSlides();
      });
      g1.appendChild(l1);
      g1.appendChild(i1);
      
      const g2 = document.createElement('div');
      g2.className = 'form-group';
      const l2 = document.createElement('label');
      l2.textContent = 'Cover Main';
      const i2 = document.createElement('input');
      i2.type = 'text';
      i2.value = slide.line2 || '';
      i2.placeholder = 'RUN THE PIPELINE';
      i2.addEventListener('input', (e) => {
        slide.line2 = e.target.value;
        renderAllSlides();
      });
      g2.appendChild(l2);
      g2.appendChild(i2);
      
      row.appendChild(g1);
      row.appendChild(g2);
      body.appendChild(row);
      
      // Cover Picker
      const pickerGroup = document.createElement('div');
      pickerGroup.className = 'form-group';
      const pickerLabel = document.createElement('label');
      pickerLabel.textContent = 'Cozy Mascot Theme';
      
      const picker = document.createElement('div');
      picker.className = 'cover-picker';
      
      const covers = [
        { id: 'kitchen', text: 'Kitchen Cozy', src: 'img/covers/cover_kitchen.png' },
        { id: 'cafe', text: 'Cafe Warm', src: 'img/covers/cover_cafe.png' },
        { id: 'studio', text: 'Studio Minimal', src: 'img/covers/cover_studio.png' }
      ];
      
      covers.forEach(c => {
        const opt = document.createElement('div');
        opt.className = `cover-option ${slide.coverStyle === c.id ? 'active' : ''}`;
        opt.setAttribute('data-cover', c.id);
        
        const optImg = document.createElement('img');
        optImg.src = c.src;
        optImg.alt = c.text;
        
        const optLbl = document.createElement('div');
        optLbl.className = 'cover-label';
        optLbl.textContent = c.text;
        
        opt.appendChild(optImg);
        opt.appendChild(optLbl);
        
        opt.addEventListener('click', () => {
          picker.querySelectorAll('.cover-option').forEach(o => o.classList.remove('active'));
          opt.classList.add('active');
          slide.coverStyle = c.id;
          renderAllSlides();
        });
        
        picker.appendChild(opt);
      });
      
      pickerGroup.appendChild(pickerLabel);
      pickerGroup.appendChild(picker);
      body.appendChild(pickerGroup);
    }
    
    else if (slide.layout === 'tweet') {
      const row1 = document.createElement('div');
      row1.className = 'form-row';
      
      const gName = document.createElement('div');
      gName.className = 'form-group';
      const lName = document.createElement('label');
      lName.textContent = 'Tweet Display Name';
      const iName = document.createElement('input');
      iName.type = 'text';
      iName.value = slide.tweetName || state.brandName;
      iName.addEventListener('input', (e) => {
        slide.tweetName = e.target.value;
        renderAllSlides();
      });
      gName.appendChild(lName);
      gName.appendChild(iName);
      
      const gHndl = document.createElement('div');
      gHndl.className = 'form-group';
      const lHndl = document.createElement('label');
      lHndl.textContent = 'Tweet Handle';
      const iHndl = document.createElement('input');
      iHndl.type = 'text';
      iHndl.value = slide.tweetHandle || state.handle;
      iHndl.addEventListener('input', (e) => {
        slide.tweetHandle = e.target.value;
        renderAllSlides();
      });
      gHndl.appendChild(lHndl);
      gHndl.appendChild(iHndl);
      
      row1.appendChild(gName);
      row1.appendChild(gHndl);
      body.appendChild(row1);
      
      const gBody = document.createElement('div');
      gBody.className = 'form-group';
      const lBody = document.createElement('label');
      lBody.textContent = 'Explainer Paragraph Copy';
      const iBody = document.createElement('textarea');
      iBody.value = slide.body || '';
      iBody.placeholder = 'Provide high-conversion details under the headline...';
      iBody.addEventListener('input', (e) => {
        slide.body = e.target.value;
        renderAllSlides();
      });
      gBody.appendChild(lBody);
      gBody.appendChild(iBody);
      body.appendChild(gBody);
      
      const gTxt = document.createElement('div');
      gTxt.className = 'form-group';
      const lTxt = document.createElement('label');
      lTxt.textContent = 'Tweet Card Message';
      const iTxt = document.createElement('textarea');
      iTxt.value = slide.tweetText || '';
      iTxt.placeholder = 'Write a punchy one-sentence key highlight...';
      iTxt.addEventListener('input', (e) => {
        slide.tweetText = e.target.value;
        renderAllSlides();
      });
      gTxt.appendChild(lTxt);
      gTxt.appendChild(iTxt);
      body.appendChild(gTxt);
      
      const gMtr = document.createElement('div');
      gMtr.className = 'form-group';
      const lMtr = document.createElement('label');
      lMtr.textContent = 'Tweet Engagement Metrics';
      const iMtr = document.createElement('input');
      iMtr.type = 'text';
      iMtr.value = slide.tweetEngagement || '';
      iMtr.placeholder = 'e.g. 2.4M Views  ·  12K Likes';
      iMtr.addEventListener('input', (e) => {
        slide.tweetEngagement = e.target.value;
        renderAllSlides();
      });
      gMtr.appendChild(lMtr);
      gMtr.appendChild(iMtr);
      body.appendChild(gMtr);
    }
    
    else if (slide.layout === 'bullets') {
      const bulletsGroup = document.createElement('div');
      bulletsGroup.className = 'form-group';
      const bulletsLabel = document.createElement('label');
      bulletsLabel.textContent = 'Bullets Key Takeaways';
      bulletsGroup.appendChild(bulletsLabel);
      
      const bullets = slide.bullets || ['', '', ''];
      for (let bIdx = 0; bIdx < 3; bIdx++) {
        const bInput = document.createElement('input');
        bInput.type = 'text';
        bInput.value = bullets[bIdx] || '';
        bInput.placeholder = `Takeaway Point ${bIdx + 1}`;
        bInput.style.marginBottom = '8px';
        bInput.addEventListener('input', (e) => {
          if (!slide.bullets) slide.bullets = ['', '', ''];
          slide.bullets[bIdx] = e.target.value;
          renderAllSlides();
        });
        bulletsGroup.appendChild(bInput);
      }
      body.appendChild(bulletsGroup);
      
      const gCap = document.createElement('div');
      gCap.className = 'form-group';
      const lCap = document.createElement('label');
      lCap.textContent = 'Analytics Card Caption';
      const iCap = document.createElement('input');
      iCap.type = 'text';
      iCap.value = slide.caption || '';
      iCap.placeholder = 'NAVIGO PERFORMANCE ENG';
      iCap.addEventListener('input', (e) => {
        slide.caption = e.target.value;
        renderAllSlides();
      });
      gCap.appendChild(lCap);
      gCap.appendChild(iCap);
      body.appendChild(gCap);
    }
    
    // 4. Custom Image (URL or local file upload — present in ALL layouts)
    const imgGroup = document.createElement('div');
    imgGroup.className = 'form-group';
    const imgLabel = document.createElement('label');
    imgLabel.textContent = 'Background / Card Image';

    // URL input
    const imgInput = document.createElement('input');
    imgInput.type = 'text';
    imgInput.value = slide.customImageSrc || '';
    imgInput.placeholder = 'Paste Unsplash URL or clear for preset...';
    imgInput.addEventListener('input', (e) => {
      slide.customImageSrc = e.target.value;
      loadCustomSlideImage(index, e.target.value);
    });

    // File upload row
    const fileRow = document.createElement('div');
    fileRow.style.display = 'flex';
    fileRow.style.alignItems = 'center';
    fileRow.style.gap = '8px';
    fileRow.style.marginTop = '6px';

    const fileLabel = document.createElement('label');
    fileLabel.style.cssText = 'display:flex;align-items:center;gap:6px;padding:7px 12px;background:rgba(255,255,255,0.04);border:1px dashed rgba(255,255,255,0.14);border-radius:8px;cursor:pointer;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:rgba(255,255,255,0.55);white-space:nowrap;flex:1;justify-content:center;transition:all 0.2s;';
    fileLabel.innerHTML = '<i class="fa-solid fa-image"></i> Upload Image';
    fileLabel.addEventListener('mouseenter', () => { fileLabel.style.borderColor = 'rgba(30,144,255,0.4)'; fileLabel.style.color = '#1e90ff'; });
    fileLabel.addEventListener('mouseleave', () => { fileLabel.style.borderColor = 'rgba(255,255,255,0.14)'; fileLabel.style.color = 'rgba(255,255,255,0.55)'; });

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.style.display = 'none';
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        slide.customImageSrc = ev.target.result;
        imgInput.value = '(local file)';
        const img = new Image();
        img.onload = () => { slide.customImageObj = img; renderAllSlides(); };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
      fileLabel.innerHTML = '<i class="fa-solid fa-circle-check" style="color:#00cc88;"></i> ' + file.name.substring(0, 18);
    });
    fileLabel.appendChild(fileInput);
    fileRow.appendChild(fileLabel);

    imgGroup.appendChild(imgLabel);
    imgGroup.appendChild(imgInput);
    imgGroup.appendChild(fileRow);
    body.appendChild(imgGroup);
    
    // Click header to toggle body collapse + sync active slide glow
    header.addEventListener('click', () => {
      const isCollapsed = body.style.display === 'none';
      body.style.display = isCollapsed ? 'block' : 'none';
      title.innerHTML = isCollapsed ?
        `<i class="fa-solid fa-file-powerpoint me-1"></i> Slide ${index + 1} (${slide.layout.toUpperCase()})` :
        `<i class="fa-solid fa-file me-1"></i> Slide ${index + 1} (${slide.layout.toUpperCase()})`;
      if (isCollapsed) setActiveSlide(index);
    });
    
    // Collapse by default for index > 0
    if (index > 0) {
      body.style.display = 'none';
      title.innerHTML = `<i class="fa-solid fa-file me-1"></i> Slide ${index + 1} (${slide.layout.toUpperCase()})`;
    }
    
    card.appendChild(body);
    container.appendChild(card);
  });
  
  // 5. Add Slide Button at bottom
  const addBtn = document.createElement('button');
  addBtn.className = 'btn btn-secondary';
  addBtn.id = 'btn_add_slide';
  addBtn.style.marginTop = '12px';
  addBtn.style.marginBottom = '24px';
  addBtn.style.border = '1.5px dashed var(--accent-blue)';
  addBtn.style.color = 'var(--accent-blue)';
  addBtn.style.background = 'rgba(30, 144, 255, 0.05)';
  addBtn.style.fontWeight = '700';
  addBtn.innerHTML = '<i class="fa-solid fa-plus"></i> Add New Slide';
  addBtn.addEventListener('click', () => {
    addSlide();
  });
  container.appendChild(addBtn);
}

// Appends a new slide before the CTA card or at the end
function addSlide() {
  const lastSlide = state.slides[state.slides.length - 1];
  
  if (lastSlide && lastSlide.layout === 'cta') {
    state.slides.splice(state.slides.length - 1, 0, {
      layout: 'bullets',
      headline: 'New Content **Takeaway Highlight**',
      bullets: [
        'Key metric description or benefit point.',
        'Another critical takeaway for scroll impact.',
        'Dynamic final action call for the user.'
      ],
      caption: 'NAVIGO PERFORMANCE ENG',
      customImageSrc: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1080&q=80',
      customImageObj: null
    });
    loadCustomSlideImage(state.slides.length - 2, 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1080&q=80');
  } else {
    state.slides.push({
      layout: 'bullets',
      headline: 'New Content **Takeaway Highlight**',
      bullets: [
        'Key metric description or benefit point.',
        'Another critical takeaway for scroll impact.',
        'Dynamic final action call for the user.'
      ],
      caption: 'NAVIGO PERFORMANCE ENG',
      customImageSrc: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1080&q=80',
      customImageObj: null
    });
    loadCustomSlideImage(state.slides.length - 1, 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1080&q=80');
  }
  
  rebuildSlideInterfaces();
  renderAllSlides();
}

// Remove slide at given index
function deleteSlide(index) {
  if (state.slides.length <= 1) return;
  state.slides.splice(index, 1);
  rebuildSlideInterfaces();
  renderAllSlides();
}

// Swaps slides
function moveSlide(index, direction) {
  if (direction === 'up' && index > 0) {
    const temp = state.slides[index];
    state.slides[index] = state.slides[index - 1];
    state.slides[index - 1] = temp;
  } else if (direction === 'down' && index < state.slides.length - 1) {
    const temp = state.slides[index];
    state.slides[index] = state.slides[index + 1];
    state.slides[index + 1] = temp;
  }
  
  rebuildSlideInterfaces();
  renderAllSlides();
}

// Shared promise-based image loader with IMAGE_LIBRARY fallback (used by pipeline/draft/import)
function loadSlideImagePromise(slide, index) {
  return new Promise(resolve => {
    if (!slide.customImageSrc) { slide.customImageObj = null; resolve(); return; }

    _loadingSlides.add(index);
    const tryLoad = (url, isFallback) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => { slide.customImageObj = img; _loadingSlides.delete(index); resolve(); };
      img.onerror = () => {
        if (!isFallback && typeof IMAGE_LIBRARY !== 'undefined') {
          const theme = detectImageTheme((slide.headline || slide.line1 || '').toLowerCase());
          const fallbacks = IMAGE_LIBRARY[theme.key] || IMAGE_LIBRARY.abstract;
          const fallbackUrl = fallbacks[index % fallbacks.length];
          if (fallbackUrl && fallbackUrl !== url) {
            slide.customImageSrc = fallbackUrl;
            tryLoad(fallbackUrl, true);
            return;
          }
        }
        slide.customImageObj = null;
        _loadingSlides.delete(index);
        resolve();
      };
      img.src = url;
    };
    tryLoad(slide.customImageSrc, false);
  });
}

// Load dynamic custom slide image URL — auto-retries with IMAGE_LIBRARY fallback on error
function loadCustomSlideImage(slideIndex, url, _isFallback = false) {
  const slide = state.slides[slideIndex];
  if (!slide) return;

  if (!url || url.trim() === '' || url === 'analytics') {
    slide.customImageObj = null;
    _loadingSlides.delete(slideIndex);
    renderAllSlides();
    return;
  }

  _loadingSlides.add(slideIndex);
  renderAllSlides(); // show shimmer immediately

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    slide.customImageObj = img;
    _loadingSlides.delete(slideIndex);
    renderAllSlides();
  };
  img.onerror = () => {
    if (!_isFallback && typeof IMAGE_LIBRARY !== 'undefined') {
      // Auto-retry: pick a fallback from IMAGE_LIBRARY based on slide content
      const theme = detectImageTheme((slide.headline || slide.line1 || '').toLowerCase());
      const fallbacks = IMAGE_LIBRARY[theme.key] || IMAGE_LIBRARY.abstract;
      const fallbackUrl = fallbacks[slideIndex % fallbacks.length];
      if (fallbackUrl && fallbackUrl !== url) {
        slide.customImageSrc = fallbackUrl;
        loadCustomSlideImage(slideIndex, fallbackUrl, true);
        return;
      }
    }
    slide.customImageObj = null;
    _loadingSlides.delete(slideIndex);
    renderAllSlides();
  };
  img.src = url;
}

// Download Canvas Helper
function downloadCanvas(canvasId, filename, slideIndex) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png', 1.0);
  link.click();
  // Unsplash requires pinging the download endpoint when a photo is used
  if (slideIndex !== undefined) {
    const slide = state.slides[slideIndex];
    if (slide?.imageCredit?.downloadLocation) {
      triggerUnsplashDownload(slide.imageCredit.downloadLocation);
    }
  }
}

// Dynamic slide counting helpers
function getActiveSlideCount() {
  return state.slides.length;
}

function getRenderedSlideNumber(slideIndex) {
  return slideIndex + 1;
}

// Unified dynamic theme/workspace accent color retriever
function getAccentColor() {
  const theme = state.theme;
  if (theme === 'custom') return state.customTheme.colorAccent;
  if (theme === 'emerald') return '#00cc88';
  if (theme === 'tech') return '#1e90ff';
  if (theme === 'editorial') return '#c05c3e';
  if (theme === 'news') {
    const activePreset = document.getElementById('brandWorkspace')?.value || 'navigo';
    if (activePreset === 'fintech') return '#d4af37';
    if (activePreset === 'cyberguard') return '#00a8ff';
    if (activePreset === 'fitflow') return '#c05c3e';
    return '#1e90ff'; // NaviGo Blue
  }
  return '#1e90ff';
}

function getHeaderFont() {
  if (state.theme === 'custom') return state.customTheme.fontHeader;
  if (state.theme === 'editorial') return 'Playfair Display';
  if (state.theme === 'emerald') return 'Bebas Neue';
  if (state.theme === 'tech') return 'Anton';
  return 'Montserrat';
}

function getBodyFont() {
  return 'Inter';
}

function isCustomThemeDark() {
  if (state.theme !== 'custom') return false;
  const hex = state.customTheme.colorBg;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness < 150;
}

// Dynamic opacity accent generator
function getAccentColorRGBA(alpha) {
  const hex = getAccentColor();
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// Dynamic color lighter generator
function getAccentColorLighter() {
  const hex = getAccentColor();
  if (hex === '#00cc88') return '#3cf3b5'; // emerald
  if (hex === '#1e90ff') return '#52b0ff'; // navigo blue
  if (hex === '#d4af37') return '#ffd859'; // gold
  if (hex === '#00a8ff') return '#54c4ff'; // cyber blue
  if (hex === '#c05c3e') return '#d87b5d'; // rust
  return '#ffffff';
}

// Wrap Text Helper
// textOpts: { stroke: { color, width }, letterSpacing: number (px) }
function wrapText(ctx, text, x, y, maxWidth, lineHeight, textOpts = null) {
  const strokeOpts = textOpts?.stroke ?? null;
  ctx.save();
  if (ctx.letterSpacing !== undefined) {
    ctx.letterSpacing = textOpts?.letterSpacing != null ? textOpts.letterSpacing + 'px' : '-0.5px';
  }
  if (strokeOpts && strokeOpts.width > 0) {
    ctx.strokeStyle = strokeOpts.color;
    ctx.lineWidth   = strokeOpts.width * 0.6;
    ctx.lineJoin    = 'round';
  }
  const words = text.split(' ');
  let line = '';
  let testLine = '';
  let lineCount = 0;

  for (let n = 0; n < words.length; n++) {
    testLine = line + words[n] + ' ';
    const metrics = ctx.measureText(testLine);
    const testWidth = metrics.width;
    if (testWidth > maxWidth && n > 0) {
      if (strokeOpts && strokeOpts.width > 0) { ctx.strokeText(line, x, y); }
      ctx.fillText(line, x, y);
      line = words[n] + ' ';
      y += lineHeight;
      lineCount++;
    } else {
      line = testLine;
    }
  }
  if (strokeOpts && strokeOpts.width > 0) { ctx.strokeText(line, x, y); }
  ctx.fillText(line, x, y);
  ctx.restore();
  return lineCount + 1;
}

// Markdown-style Dynamic Highlight Parser
function parseTextFragments(text) {
  const fragments = [];
  const regex = /\*\*([^*]+)\*\*/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      fragments.push({
        text: text.substring(lastIndex, match.index),
        isHighlighted: false
      });
    }
    fragments.push({
      text: match[1],
      isHighlighted: true
    });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    fragments.push({
      text: text.substring(lastIndex),
      isHighlighted: false
    });
  }

  if (fragments.length === 0 && text.length > 0) {
    fragments.push({ text: text, isHighlighted: false });
  }

  return fragments;
}

// Canvas Highlighted Word-Wrapping text renderer
// textOpts: { stroke: { color, width }, letterSpacing: number (px) }
function drawHighlightedText(ctx, text, x, y, font, defaultColor, highlightColor, maxW, lineH, align = 'left', textOpts = null) {
  const strokeOpts = textOpts?.stroke ?? null;
  ctx.save();
  ctx.font = font;
  ctx.textAlign = 'left';
  if (strokeOpts && strokeOpts.width > 0) {
    ctx.strokeStyle = strokeOpts.color;
    ctx.lineWidth   = strokeOpts.width;
    ctx.lineJoin    = 'round';
  }

  if (ctx.letterSpacing !== undefined) {
    if (textOpts?.letterSpacing != null) {
      ctx.letterSpacing = textOpts.letterSpacing + 'px';
    } else if (font.includes('Montserrat') || font.includes('Inter')) {
      ctx.letterSpacing = (font.includes('62px') || font.includes('64px') || font.includes('66px')) ? '-2px' : '-0.5px';
    }
  }
  
  const fragments = parseTextFragments(text);
  const words = [];
  
  fragments.forEach(frag => {
    const splitWords = frag.text.split(' ');
    splitWords.forEach((word, idx) => {
      const textVal = word + (idx < splitWords.length - 1 ? ' ' : '');
      if (textVal !== '') {
        words.push({
          text: textVal,
          isHighlighted: frag.isHighlighted
        });
      }
    });
  });

  let curX = x;
  let curY = y;
  let lineWords = [];
  let lineWidth = 0;
  let lineCount = 0;

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const metrics = ctx.measureText(word.text);
    const wordW = metrics.width;

    if (lineWidth + wordW > maxW && lineWords.length > 0) {
      let startX = curX;
      if (align === 'center') {
        startX = x - lineWidth / 2;
      }

      lineWords.forEach(w => {
        if (strokeOpts && strokeOpts.width > 0) { ctx.strokeText(w.text, startX, curY); }
        ctx.fillStyle = w.isHighlighted ? highlightColor : defaultColor;
        ctx.fillText(w.text, startX, curY);
        startX += ctx.measureText(w.text).width;
      });

      lineWords = [word];
      lineWidth = wordW;
      curY += lineH;
      lineCount++;
    } else {
      lineWords.push(word);
      lineWidth += wordW;
    }
  }

  if (lineWords.length > 0) {
    let startX = curX;
    if (align === 'center') {
      startX = x - lineWidth / 2;
    }

    lineWords.forEach(w => {
      if (strokeOpts && strokeOpts.width > 0) { ctx.strokeText(w.text, startX, curY); }
      ctx.fillStyle = w.isHighlighted ? highlightColor : defaultColor;
      ctx.fillText(w.text, startX, curY);
      startX += ctx.measureText(w.text).width;
    });
    lineCount++;
  }

  ctx.restore();
  return lineCount;
}

// RENDER ALL SLIDES
function renderAllSlides() {
  state.slides.forEach((slide, index) => {
    drawSlide(index);
    // Keep attribution in sync with current slide credit data
    const creditEl = document.getElementById(`credit_${index}`);
    if (creditEl) {
      const c = slide.imageCredit;
      creditEl.innerHTML = c
        ? `📷 <a href="${c.photographerUrl}" target="_blank" rel="noopener">${c.photographerName}</a> on <a href="https://unsplash.com/?utm_source=navigo_studio&utm_medium=referral" target="_blank" rel="noopener">Unsplash</a>`
        : '';
    }
  });
  saveToLocalStorage();
}

// UNIFIED DYNAMIC SLIDE DRAWER
function drawSlide(index, scaleFactor = 1.0, panX = 0, panY = 0) {
  const slide = state.slides[index];
  if (!slide) return;

  const canvas = document.getElementById(`canvas_s_${index}`);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Show shimmer while the background image for this slide is still loading
  if (_loadingSlides.has(index) && !slide.customImageObj) {
    drawImageLoadingShimmer(ctx);
    drawSlideTextLayers(ctx, canvas, index);
    return;
  }

  if (state.theme === 'news') {
    drawNewsImpactSlide(ctx, index);
    drawSlideTextLayers(ctx, canvas, index);
    return;
  }

  // Standard themes (Classic Cream, Tech Blue, Emerald Noir)
  drawSlideBackground(ctx, index);

  if (slide.layout === 'cover') {
    drawCoverLayout(ctx, index, scaleFactor, panX, panY);
  } else if (slide.layout === 'tweet') {
    drawTweetLayout(ctx, index);
  } else if (slide.layout === 'bullets') {
    drawBulletsLayout(ctx, index);
  } else if (slide.layout === 'cta') {
    drawCtaLayout(ctx, index);
  }

  drawSlideFooter(ctx, index);
  drawSlideTextLayers(ctx, canvas, index);
}

// Render this slide's text layers + selection indicator on top of everything
function drawSlideTextLayers(ctx, canvas, index) {
  const slide = state.slides[index];
  if (!slide || !slide.layers || !slide.layers.length) return;

  const W = canvas.width, H = canvas.height;
  const isSlideEditing = CS_ACTIVE_SLIDE === index && !!document.getElementById('cs_inline_editor');

  slide.layers.forEach(layer => {
    const isEditingThisLayer = isSlideEditing && layer.id === slide.activeLayerId;
    if (!isEditingThisLayer && !isAutoSeededHeadlineLayer(slide, layer)) {
      drawTextLayer(ctx, layer, W, H);
    }
  });

  // Selection indicator — only for the slide currently active in the layers panel
  if (CS_ACTIVE_SLIDE !== index) return;
  const selLayer = getCSActiveLayer(index);
  if (!selLayer || isSlideEditing) return;

  // Update CS_DEL_BTN_POS
  if (CS_DEL_BTN_POS && CS_DEL_BTN_POS.slideIndex !== index) CS_DEL_BTN_POS = null;

  const b = getLayerBounds(selLayer, canvas);
  if (!b) return;

  const P = 14;
  ctx.save();

  // Dashed selection box
  ctx.strokeStyle = 'rgba(30,144,255,0.85)';
  ctx.lineWidth   = 3;
  ctx.setLineDash([10, 6]);
  ctx.shadowColor = 'rgba(30,144,255,0.4)';
  ctx.shadowBlur  = 10;
  ctx.beginPath();
  ctx.roundRect(b.x - P, b.y - P, b.w + P * 2, b.h + P * 2, 8);
  ctx.stroke();
  ctx.setLineDash([]);

  // Regular corner dots (top-left, top-right, bottom-left)
  const regularCorners = [[b.x-P,b.y-P],[b.x+b.w+P,b.y-P],[b.x-P,b.y+b.h+P]];
  ctx.fillStyle  = '#1e90ff';
  ctx.shadowBlur = 6;
  regularCorners.forEach(([cx2,cy2]) => { ctx.beginPath(); ctx.arc(cx2,cy2,10,0,Math.PI*2); ctx.fill(); });

  // Resize handle — bottom-right (white + blue border + arrows)
  const resX = b.x+b.w+P, resY = b.y+b.h+P;
  ctx.shadowBlur = 8; ctx.shadowColor = 'rgba(30,144,255,0.6)';
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(resX,resY,12,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle = '#1e90ff'; ctx.lineWidth = 3; ctx.shadowBlur = 0;
  ctx.beginPath(); ctx.arc(resX,resY,12,0,Math.PI*2); ctx.stroke();
  ctx.strokeStyle = '#1e90ff'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
  const ar = 5;
  ctx.beginPath();
  ctx.moveTo(resX-ar,resY-ar); ctx.lineTo(resX+ar,resY+ar);
  ctx.moveTo(resX+ar-3,resY+ar); ctx.lineTo(resX+ar,resY+ar); ctx.lineTo(resX+ar,resY+ar-3);
  ctx.moveTo(resX-ar+3,resY-ar); ctx.lineTo(resX-ar,resY-ar); ctx.lineTo(resX-ar,resY-ar+3);
  ctx.stroke();

  // Delete button — red circle with white X (top-right exterior)
  const delX = b.x+b.w+P+22, delY = b.y-P-22;
  CS_DEL_BTN_POS = { layerId: selLayer.id, slideIndex: index, x: delX, y: delY };
  ctx.shadowColor = 'rgba(255,60,60,0.5)'; ctx.shadowBlur = 14;
  ctx.fillStyle = '#ff3c3c';
  ctx.beginPath(); ctx.arc(delX,delY,26,0,Math.PI*2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  const xs = 10;
  ctx.beginPath();
  ctx.moveTo(delX-xs,delY-xs); ctx.lineTo(delX+xs,delY+xs);
  ctx.moveTo(delX+xs,delY-xs); ctx.lineTo(delX-xs,delY+xs);
  ctx.stroke();

  // Smart snapping guides
  if (selLayer._snappedX) {
    ctx.save();
    ctx.strokeStyle = '#ff33aa'; // Vibrant magenta smart guide
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 4]);
    ctx.beginPath();
    ctx.moveTo(540, 0);
    ctx.lineTo(540, H);
    ctx.stroke();
    ctx.restore();
  }
  if (selLayer._snappedY) {
    ctx.save();
    ctx.strokeStyle = '#ff33aa';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 4]);
    ctx.beginPath();
    ctx.moveTo(0, 675);
    ctx.lineTo(W, 675);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

// COVER LAYOUT DRAWER
function drawCoverLayout(ctx, index, scaleFactor = 1.0, panX = 0, panY = 0) {
  const slide = state.slides[index];
  if (!slide) return;
  
  // Render template cover photo — prefer custom URL if loaded, fall back to preset
  const coverImg = slide.customImageObj || state.images[slide.coverStyle || 'kitchen'];
  if (coverImg) {
    ctx.save();
    ctx.translate(CANVAS_WIDTH / 2 + panX, CANVAS_HEIGHT / 2 + panY);
    ctx.scale(scaleFactor, scaleFactor);
    ctx.drawImage(coverImg, -CANVAS_WIDTH / 2, -CANVAS_HEIGHT / 2, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.restore();
  } else {
    const grad = ctx.createLinearGradient(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    grad.addColorStop(0, '#0f2042');
    grad.addColorStop(1, '#050a14');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  if (state.animation.isAnimating && index === 0) {
    drawSteamParticles(ctx);
  }

  // Vignette
  const vig = ctx.createLinearGradient(0, CANVAS_HEIGHT * 0.35, 0, CANVAS_HEIGHT);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(0.4, 'rgba(0, 0, 0, 0.45)');
  vig.addColorStop(1, 'rgba(0, 0, 0, 0.96)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  if (state.theme === 'editorial') {
    ctx.fillStyle = 'rgba(249, 246, 240, 0.96)';
    ctx.strokeStyle = '#c05c3e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(CANVAS_WIDTH/2 - 200, 70, 400, 72, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1c1c1c';
    ctx.font = '800 32px "Montserrat", sans-serif';
    ctx.textAlign = 'center';
    ctx.letterSpacing = '6px';
    ctx.fillText(state.brandName.toUpperCase(), CANVAS_WIDTH/2, 118);

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.letterSpacing = '0.5px';
    
    ctx.font = '900 84px "Montserrat", sans-serif';
    ctx.fillText((slide.line1 || 'LINE ONE').toUpperCase(), 80, CANVAS_HEIGHT - 210);
    
    ctx.font = '900 84px "Montserrat", sans-serif';
    ctx.fillText((slide.line2 || 'LINE TWO').toUpperCase(), 80, CANVAS_HEIGHT - 110);

    ctx.fillStyle = '#1e90ff';
    ctx.fillRect(80, CANVAS_HEIGHT - 80, 160, 10);
  } else if (state.theme === 'tech' || state.theme === 'emerald' || state.theme === 'custom') {
      const accentColor = getAccentColor();
      
      // Premium Aligned Brand Header: beautifully scaled logo (r = 42) aligned exactly with the left margin (80px) and top margin (80px)
      const logoRadius = 42;
      const logoCX = 80 + logoRadius; // 122
      const logoCY = 80 + logoRadius; // 122
      drawNaviGoBrandLogo(ctx, logoCX, logoCY, logoRadius);

      // Premium Corporate Stacked Brand Signature next to the logo
      ctx.save();
      const defaultTextColor = state.theme === 'custom' ? state.customTheme.colorText : '#ffffff';
      const secondaryTextColor = state.theme === 'custom' ? state.customTheme.colorText2 : 'rgba(255, 255, 255, 0.65)';
      
      const brandParts = state.brandName.split(' ');
      const firstWord = brandParts[0].toUpperCase();
      const restWords = brandParts.slice(1).join(' ').toUpperCase();
      
      ctx.textAlign = 'left';
      
      // 1. Bold First Word (NaviGo)
      ctx.fillStyle = defaultTextColor;
      ctx.font = '900 28px "Montserrat", sans-serif';
      if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '1px';
      ctx.fillText(firstWord, logoCX + logoRadius + 20, logoCY - 4);
      
      // 2. Smaller Descriptor Below (Tech Solutions)
      ctx.fillStyle = secondaryTextColor;
      ctx.font = '700 13px "Inter", sans-serif';
      if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '2.5px';
      ctx.fillText(restWords, logoCX + logoRadius + 20, logoCY + 20);
      
      ctx.restore();
      ctx.textAlign = 'left';

      const headerFont = getHeaderFont();
      const bodyFont = getBodyFont();

      let s1Y = CANVAS_HEIGHT - 420;
      ctx.font = '700 110px "' + headerFont + '", sans-serif';
      ctx.letterSpacing = '2px';
      const l1Lines = wrapText(ctx, (slide.line1 || 'LINE ONE').toUpperCase(), 80, s1Y, 920, 105);

      s1Y += l1Lines * 105 + 10;
      ctx.fillStyle = accentColor;
      ctx.font = '700 110px "' + headerFont + '", sans-serif';
      const l2Lines = wrapText(ctx, (slide.line2 || 'LINE TWO').toUpperCase(), 80, s1Y, 920, 105);

      s1Y += l2Lines * 105 + 25;
      ctx.fillStyle = state.theme === 'custom' ? state.customTheme.colorText2 : 'rgba(255, 255, 255, 0.75)';
      ctx.font = '500 28px "' + bodyFont + '", sans-serif';
      ctx.letterSpacing = '0px';
      wrapText(ctx, state.channelDesc, 80, s1Y, 920, 38);
    }
}

// TWEET LAYOUT DRAWER
function drawTweetLayout(ctx, index) {
  const slide = state.slides[index];
  if (!slide) return;

  if (state.theme === 'editorial') {
    ctx.fillStyle = '#c05c3e';
    ctx.fillRect(72, 0, 48, 80);

    ctx.fillStyle = '#c05c3e';
    ctx.font = '800 18px "Montserrat", sans-serif';
    ctx.letterSpacing = '5px';
    ctx.textAlign = 'left';
    ctx.fillText('THE UPDATE', 72, 140);

    ctx.fillStyle = '#1c1c1c';
    ctx.font = '800 60px "Playfair Display", serif';
    ctx.letterSpacing = '-0.5px';
    const h2Lines = wrapText(ctx, slide.headline || '', 72, 215, 880, 72);

    const ruleY = 215 + h2Lines * 72 + 20;
    ctx.fillStyle = '#c05c3e';
    ctx.fillRect(72, ruleY, 100, 6);

    const bodyY = ruleY + 36;
    ctx.fillStyle = '#3a3a3a';
    ctx.font = '500 32px "Inter", sans-serif';
    const b2Lines = wrapText(ctx, slide.body || '', 72, bodyY, 936, 48);

    const tweetCardY = Math.max(730, bodyY + b2Lines * 48 + 30);
    const remainingHeight = (CANVAS_HEIGHT - 100) - tweetCardY;
    const cardHeight = Math.min(440, Math.max(280, remainingHeight));
    drawTweetCardDynamic(ctx, index, 72, tweetCardY, 936, cardHeight, false);
  } else if (state.theme === 'tech' || state.theme === 'emerald' || state.theme === 'custom') {
    const accentColor = getAccentColor();
    
    // Premium Aligned Brand Header: beautifully scaled logo (r = 42) aligned exactly with the left margin (80px) and top margin (80px)
    const logoRadius = 42;
    const logoCX = 80 + logoRadius; // 122
    const logoCY = 80 + logoRadius; // 122
    drawNaviGoBrandLogo(ctx, logoCX, logoCY, logoRadius);

    // Premium Corporate Stacked Brand Signature next to the logo
    ctx.save();
    const defaultTextColor = state.theme === 'custom' ? state.customTheme.colorText : '#ffffff';
    const secondaryTextColor = state.theme === 'custom' ? state.customTheme.colorText2 : 'rgba(255, 255, 255, 0.65)';
    
    const brandParts = state.brandName.split(' ');
    const firstWord = brandParts[0].toUpperCase();
    const restWords = brandParts.slice(1).join(' ').toUpperCase();
    
    ctx.textAlign = 'left';
    
    // 1. Bold First Word (NaviGo)
    ctx.fillStyle = defaultTextColor;
    ctx.font = '900 28px "Montserrat", sans-serif';
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '1px';
    ctx.fillText(firstWord, logoCX + logoRadius + 20, logoCY - 4);
    
    // 2. Smaller Descriptor Below (Tech Solutions)
    ctx.fillStyle = secondaryTextColor;
    ctx.font = '700 13px "Inter", sans-serif';
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '2.5px';
    ctx.fillText(restWords, logoCX + logoRadius + 20, logoCY + 20);
    
    ctx.restore();

    const defaultTextColor = state.theme === 'custom' ? state.customTheme.colorText : '#ffffff';
    ctx.fillStyle = defaultTextColor;
    const headerFont = getHeaderFont();
    const bodyFont = getBodyFont();

    ctx.textAlign = 'left';
    const h2Lines = drawHighlightedText(ctx, (slide.headline || '').toUpperCase(), 80, 225, '700 76px "' + headerFont + '", sans-serif', defaultTextColor, accentColor, 920, 76, 'left');

    const dividerY = 225 + h2Lines * 76 + 20;
    drawBrandedDivider(ctx, 80, dividerY, 920);

    const bodyY = dividerY + 50;
    ctx.fillStyle = state.theme === 'custom' ? state.customTheme.colorText2 : 'rgba(255, 255, 255, 0.8)';
    ctx.font = '500 26px "' + bodyFont + '", sans-serif';
    const s2BodyLines = wrapText(ctx, slide.body || '', 80, bodyY, 920, 38);

    const tweetCardY = Math.max(680, bodyY + s2BodyLines * 38 + 24);
    const remainingHeight = (CANVAS_HEIGHT - 100) - tweetCardY;
    const cardHeight = Math.min(460, Math.max(280, remainingHeight));
    drawTweetCardDynamic(ctx, index, 72, tweetCardY, 936, cardHeight, state.theme !== 'editorial');
  }
}

// BULLETS LAYOUT DRAWER
function drawBulletsLayout(ctx, index) {
  const slide = state.slides[index];
  if (!slide) return;

  if (state.theme === 'editorial') {
    ctx.fillStyle = '#c05c3e';
    ctx.fillRect(72, 0, 48, 80);

    ctx.fillStyle = '#c05c3e';
    ctx.font = '800 18px "Montserrat", sans-serif';
    ctx.letterSpacing = '5px';
    ctx.textAlign = 'left';
    ctx.fillText('WHY IT MATTERS', 72, 140);

    ctx.fillStyle = '#1c1c1c';
    ctx.font = '800 60px "Playfair Display", serif';
    ctx.letterSpacing = '-0.5px';
    const h3Lines = wrapText(ctx, slide.headline || '', 72, 215, 880, 72);

    const dividerY = 215 + h3Lines * 72 + 20;
    ctx.fillStyle = '#c05c3e';
    ctx.fillRect(72, dividerY, 100, 6);

    let startY = dividerY + 54;
    const bullets = slide.bullets || [];
    bullets.forEach((bullet) => {
      if (bullet.trim() === '') return;
      
      ctx.fillStyle = '#c05c3e';
      ctx.beginPath();
      ctx.arc(88, startY + 22, 12, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(82, startY + 22);
      ctx.lineTo(86, startY + 26);
      ctx.lineTo(94, 18 + startY);
      ctx.stroke();

      ctx.fillStyle = '#3a3a3a';
      ctx.font = '500 28px "Inter", sans-serif';
      const numLines = wrapText(ctx, bullet, 124, startY + 28, 880, 42);
      startY += numLines * 42 + 24;
    });

    const cardY = startY + 16;
    const remainingHeight = (CANVAS_HEIGHT - 100) - cardY;
    const cardHeight = Math.min(320, Math.max(180, remainingHeight));
    drawSlide3CardDynamic(ctx, index, 72, cardY, 936, cardHeight, false);
  } else if (state.theme === 'tech' || state.theme === 'emerald' || state.theme === 'custom') {
    const accentColor = getAccentColor();
    
    // Premium Aligned Brand Header: beautifully scaled logo (r = 42) aligned exactly with the left margin (80px) and top margin (80px)
    const logoRadius = 42;
    const logoCX = 80 + logoRadius; // 122
    const logoCY = 80 + logoRadius; // 122
    drawNaviGoBrandLogo(ctx, logoCX, logoCY, logoRadius);

    // Premium Corporate Stacked Brand Signature next to the logo
    ctx.save();
    const defaultTextColor = state.theme === 'custom' ? state.customTheme.colorText : '#ffffff';
    const secondaryTextColor = state.theme === 'custom' ? state.customTheme.colorText2 : 'rgba(255, 255, 255, 0.65)';
    
    const brandParts = state.brandName.split(' ');
    const firstWord = brandParts[0].toUpperCase();
    const restWords = brandParts.slice(1).join(' ').toUpperCase();
    
    ctx.textAlign = 'left';
    
    // 1. Bold First Word (NaviGo)
    ctx.fillStyle = defaultTextColor;
    ctx.font = '900 28px "Montserrat", sans-serif';
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '1px';
    ctx.fillText(firstWord, logoCX + logoRadius + 20, logoCY - 4);
    
    // 2. Smaller Descriptor Below (Tech Solutions)
    ctx.fillStyle = secondaryTextColor;
    ctx.font = '700 13px "Inter", sans-serif';
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '2.5px';
    ctx.fillText(restWords, logoCX + logoRadius + 20, logoCY + 20);
    
    ctx.restore();

    const defaultTextColor = state.theme === 'custom' ? state.customTheme.colorText : '#ffffff';
    ctx.fillStyle = defaultTextColor;
    const headerFont = getHeaderFont();
    const bodyFont = getBodyFont();

    ctx.textAlign = 'left';
    const h3Lines = drawHighlightedText(ctx, (slide.headline || '').toUpperCase(), 80, 225, '700 76px "' + headerFont + '", sans-serif', defaultTextColor, accentColor, 920, 76, 'left');

    const dividerY = 225 + h3Lines * 76 + 20;
    drawBrandedDivider(ctx, 80, dividerY, 920);

    let startY = dividerY + 45;
    const bullets = slide.bullets || [];
    bullets.forEach((bullet) => {
      if (bullet.trim() === '') return;
      
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(80, startY + 12);
      ctx.lineTo(90, startY + 22);
      ctx.lineTo(106, startY + 4);
      ctx.stroke();

      ctx.fillStyle = state.theme === 'custom' ? state.customTheme.colorText2 : 'rgba(255, 255, 255, 0.85)';
      ctx.font = '500 26px "' + bodyFont + '", sans-serif';
      const numLines = wrapText(ctx, bullet, 130, startY + 18, 870, 38);
      startY += numLines * 38 + 24;
    });

    const cardY = startY + 16;
    const remainingHeight = (CANVAS_HEIGHT - 100) - cardY;
    const cardHeight = Math.min(380, Math.max(180, remainingHeight));
    drawSlide3CardDynamic(ctx, index, 72, cardY, 936, cardHeight, true);
  }
}

// CTA LAYOUT DRAWER
function drawCtaLayout(ctx, index) {
  const slide = state.slides[index];
  if (!slide) return;

  if (state.theme === 'editorial') {
    ctx.fillStyle = '#c05c3e';
    ctx.fillRect(72, 0, 48, 80);

    ctx.fillStyle = '#c05c3e';
    ctx.font = '800 18px "Montserrat", sans-serif';
    ctx.letterSpacing = '5px';
    ctx.textAlign = 'left';
    ctx.fillText('FOLLOW FOR MORE', 72, 140);

    ctx.fillStyle = '#1c1c1c';
    ctx.font = '800 60px "Playfair Display", serif';
    ctx.letterSpacing = '-0.5px';
    const h4Lines = wrapText(ctx, slide.headline || '', 72, 215, 880, 72);

    const dividerY = 215 + h4Lines * 72 + 20;
    ctx.fillStyle = '#c05c3e';
    ctx.fillRect(72, dividerY, 100, 6);

    const descY = dividerY + 54;
    ctx.fillStyle = '#3a3a3a';
    ctx.font = '500 32px "Inter", sans-serif';
    const descLines = wrapText(ctx, state.channelDesc, 72, descY, 936, 48);

    const handleY = descY + descLines * 48 + 36;
    ctx.fillStyle = '#1e90ff';
    ctx.font = '800 36px "Montserrat", sans-serif';
    ctx.letterSpacing = '1px';
    ctx.fillText('→  ' + state.handle, 72, handleY);

    const ctaY = Math.max(620, handleY + 50);
    const remainingHeight = (CANVAS_HEIGHT - 150) - ctaY;
    const ctaHeight = Math.min(360, Math.max(220, remainingHeight));
    drawCTABox(ctx, 72, ctaY, 936, ctaHeight);

    ctx.fillStyle = '#1c1c1c';
    ctx.font = '800 32px "Montserrat", sans-serif';
    ctx.letterSpacing = '5px';
    ctx.textAlign = 'center';
    ctx.fillText(state.brandName.toUpperCase(), CANVAS_WIDTH / 2, CANVAS_HEIGHT - 90);
  } else if (state.theme === 'tech' || state.theme === 'emerald' || state.theme === 'custom') {
    const accentColor = getAccentColor();

    ctx.fillStyle = state.theme === 'custom' ? state.customTheme.colorText : '#ffffff';
    const headerFont = getHeaderFont();
    const bodyFont = getBodyFont();

    ctx.font = '700 86px "' + headerFont + '", sans-serif';
    ctx.letterSpacing = '1px';
    ctx.textAlign = 'center';
    ctx.fillText('FOLLOW THIS PAGE', CANVAS_WIDTH / 2, 110);

    ctx.fillStyle = accentColor;
    ctx.font = '700 64px "' + headerFont + '", sans-serif';
    ctx.letterSpacing = '1px';
    ctx.fillText('TO STAY ONE STEP AHEAD', CANVAS_WIDTH / 2, 175);

    drawInstagramCard(ctx, 108, 250, 864, 680);

    ctx.fillStyle = state.theme === 'custom' ? state.customTheme.colorText : '#ffffff';
    ctx.font = '700 36px "' + headerFont + '", sans-serif';
    ctx.letterSpacing = '6px';
    ctx.textAlign = 'center';
    ctx.fillText(state.brandName.toUpperCase(), CANVAS_WIDTH / 2, CANVAS_HEIGHT - 120);

    ctx.fillStyle = state.theme === 'custom' ? state.customTheme.colorText2 : 'rgba(255,255,255,0.4)';
    ctx.font = '600 18px "' + bodyFont + '", sans-serif';
    ctx.fillText('→  ' + state.handle, CANVAS_WIDTH / 2, CANVAS_HEIGHT - 80);
  }
}

// DYNAMIC TWEET CARD DRAW
function drawTweetCardDynamic(ctx, index, x, y, width, height, isTechTheme = false) {
  ctx.save();
  const slide = state.slides[index];
  if (!slide) return;
  
  const isDark = (state.theme === 'tech' || state.theme === 'emerald' || state.theme === 'news');
  const accentColor = getAccentColor();

  if (!isDark) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.08)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.05)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, 16);
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
  } else {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#0b1626';
    ctx.strokeStyle = getAccentColorRGBA(0.25);
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, 18);
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
  }

  if (!isDark) {
    ctx.fillStyle = '#1e90ff';
    ctx.beginPath();
    ctx.arc(x + 50, y + 54, 26, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 24px "Montserrat", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.brandName[0].toUpperCase(), x + 50, y + 62);
  } else {
    drawNaviGoBrandLogo(ctx, x + 52, y + 54, 22);
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = isDark ? '#ffffff' : '#0f1419';
  ctx.font = '700 22px "Inter", sans-serif';
  ctx.fillText(slide.tweetName || state.brandName, x + 96, y + 48);

  ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.45)' : '#536471';
  ctx.font = '400 18px "Inter", sans-serif';
  ctx.fillText((slide.tweetHandle || state.handle) + '  ·  1m ago', x + 96, y + 74);

  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.arc(x + 380, y + 39, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = isDark ? '#0b1626' : '#ffffff';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x + 376, y + 39);
  ctx.lineTo(x + 379, y + 42);
  ctx.lineTo(x + 384, y + 36);
  ctx.stroke();

  ctx.fillStyle = isDark ? '#ffffff' : '#0f1419';
  ctx.font = '400 22px "Inter", sans-serif';
  wrapText(ctx, slide.tweetText || '', x + 36, y + 130, width - 72, 34);

  ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.05)' : '#eff3f4';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 36, y + height - 88);
  ctx.lineTo(x + width - 36, y + height - 88);
  ctx.stroke();

  ctx.fillStyle = isDark ? accentColor : '#536471';
  ctx.font = '600 18px "Inter", sans-serif';
  ctx.fillText(slide.tweetEngagement || '', x + 36, y + height - 42);

  ctx.restore();
}

// DYNAMIC SLIDE 3 CARD DRAW
function drawSlide3CardDynamic(ctx, index, x, y, width, height, isTechTheme = false) {
  const slide = state.slides[index];
  if (!slide) return;
  
  const isDark = (state.theme === 'tech' || state.theme === 'emerald' || state.theme === 'news');
  if (slide.customImageObj) {
    ctx.save();
    
    ctx.shadowColor = isDark ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.08)';
    ctx.shadowBlur = isDark ? 30 : 24;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = isDark ? 12 : 10;
    ctx.fillStyle = isDark ? '#0b1626' : '#ffffff';
    ctx.strokeStyle = isDark ? getAccentColorRGBA(0.25) : 'rgba(0,0,0,0.05)';
    ctx.lineWidth = isDark ? 2.5 : 1;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, 18);
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, 18);
    ctx.clip();
    
    const img = slide.customImageObj;
    const imgRatio = img.width / img.height;
    const cardRatio = width / height;
    let drawW, drawH, drawX, drawY;
    
    if (imgRatio > cardRatio) {
      drawH = height;
      drawW = height * imgRatio;
      drawX = x + (width - drawW) / 2;
      drawY = y;
    } else {
      drawW = width;
      drawH = width / imgRatio;
      drawX = x;
      drawY = y + (height - drawH) / 2;
    }
    
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    
    ctx.fillStyle = state.theme === 'emerald' ? 'rgba(3, 14, 10, 0.85)' : (state.theme === 'news' ? getAccentColorRGBA(0.85) : 'rgba(7, 21, 36, 0.82)');
    ctx.fillRect(x, y + height - 70, width, 70);
    
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '800 18px "Montserrat", sans-serif';
    ctx.letterSpacing = '1px';
    ctx.fillText((slide.caption || '').toUpperCase(), x + width/2, y + height - 28);
    
    ctx.restore();
  } else {
    drawAnalyticsCard(ctx, x, y, width, height, isTechTheme);
  }
}






// SLIDE BACKDROP GENERATOR
function drawSlideBackground(ctx, slideNum) {
  if (state.theme === 'editorial') {
    // Warm Cream background
    ctx.fillStyle = '#f9f6f0';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Faint Grid pattern
    ctx.strokeStyle = 'rgba(192, 92, 62, 0.04)';
    ctx.lineWidth = 1;
    const gridSize = 40;
    for (let x = 0; x < CANVAS_WIDTH; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0); ctx.lineTo(x, CANVAS_HEIGHT);
      ctx.stroke();
    }
    for (let y = 0; y < CANVAS_HEIGHT; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y); ctx.lineTo(CANVAS_WIDTH, y);
      ctx.stroke();
    }

    // Large Faint number watermark
    ctx.fillStyle = 'rgba(192, 92, 62, 0.045)';
    ctx.font = '900 680px "Montserrat", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('0' + slideNum, CANVAS_WIDTH + 80, CANVAS_HEIGHT * 0.58);
  } else if (state.theme === 'emerald') {
    // Emerald Noir Theme: Deep Forest/Obsidian radial gradient (inspired by user image!)
    const rad = ctx.createRadialGradient(CANVAS_WIDTH/2, CANVAS_HEIGHT/2, 100, CANVAS_WIDTH/2, CANVAS_HEIGHT/2, CANVAS_HEIGHT * 0.75);
    rad.addColorStop(0, '#091c13'); // Deep forest/emerald black glow
    rad.addColorStop(1, '#010403'); // Charcoal carbon black
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Large Faint watermark number in emerald green glow
    ctx.fillStyle = 'rgba(0, 204, 136, 0.015)';
    ctx.font = '700 680px "Bebas Neue", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('0' + slideNum, CANVAS_WIDTH + 80, CANVAS_HEIGHT * 0.58);
  } else if (state.theme === 'custom') {
    // Creator Custom Theme Background Drawing
    const ct = state.customTheme;
    if (ct.bgType === 'solid') {
      ctx.fillStyle = ct.colorBg;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    } else if (ct.bgType === 'gradient') {
      const rad = ctx.createRadialGradient(CANVAS_WIDTH/2, CANVAS_HEIGHT/2, 100, CANVAS_WIDTH/2, CANVAS_HEIGHT/2, CANVAS_HEIGHT * 0.75);
      rad.addColorStop(0, ct.colorBg);
      rad.addColorStop(1, ct.colorBg2);
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    } else {
      const grad = ctx.createLinearGradient(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      grad.addColorStop(0, ct.colorBg);
      grad.addColorStop(1, ct.colorBg2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }

    // Handle selected extra overlays
    if (ct.styleOverlay === 'grid') {
      ctx.strokeStyle = getAccentColorRGBA(0.04);
      ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < CANVAS_WIDTH; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0); ctx.lineTo(x, CANVAS_HEIGHT);
        ctx.stroke();
      }
      for (let y = 0; y < CANVAS_HEIGHT; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y); ctx.lineTo(CANVAS_WIDTH, y);
        ctx.stroke();
      }
    } else if (ct.styleOverlay === 'glow') {
      const aura = ctx.createRadialGradient(CANVAS_WIDTH/2, CANVAS_HEIGHT/2, 50, CANVAS_WIDTH/2, CANVAS_HEIGHT/2, 400);
      aura.addColorStop(0, getAccentColorRGBA(0.12));
      aura.addColorStop(1, 'transparent');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }

    if (ct.styleOverlay === 'watermark') {
      ctx.fillStyle = getAccentColorRGBA(0.015);
      const fontFace = getHeaderFont();
      ctx.font = `900 680px "${fontFace}", sans-serif`;
      ctx.textAlign = 'right';
      ctx.fillText('0' + slideNum, CANVAS_WIDTH + 80, CANVAS_HEIGHT * 0.58);
    }
  } else {
    // Tech Theme: Premium Dark Space-Navy Radial Gradient (NaviGo Colors!)
    const rad = ctx.createRadialGradient(CANVAS_WIDTH/2, CANVAS_HEIGHT/2, 100, CANVAS_WIDTH/2, CANVAS_HEIGHT/2, CANVAS_HEIGHT * 0.75);
    rad.addColorStop(0, '#0b1c34'); // Royal Navy Blue glow
    rad.addColorStop(1, '#02070d'); // Dark space Navy perimeter
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Large Faint watermark number in Royal Blue glow
    ctx.fillStyle = 'rgba(30, 144, 255, 0.015)';
    ctx.font = '900 680px "Montserrat", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('0' + slideNum, CANVAS_WIDTH + 80, CANVAS_HEIGHT * 0.58);
  }
}

// Premium Branded Divider with Compass Emblem in the center (inspired by user's uploaded style!)
function drawBrandedDivider(ctx, x, y, width) {
  ctx.save();
  const accentColor = getAccentColor();
  
  ctx.strokeStyle = getAccentColorRGBA(0.2);
  ctx.lineWidth = 2.5;
  
  const midX = x + width / 2;
  
  // Left half line
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(midX - 35, y);
  ctx.stroke();
  
  // Right half line
  ctx.beginPath();
  ctx.moveTo(midX + 35, y);
  ctx.lineTo(x + width, y);
  ctx.stroke();
  
  // Official Brand Logo in center
  drawNaviGoBrandLogo(ctx, midX, y, 16);
  
  ctx.restore();
}

// Draw Analytics Card Mock (Refined with space-navy dark theme option)
function drawAnalyticsCard(ctx, x, y, width, height, isTechTheme = false) {
  ctx.save();
  
  const isDark = (state.theme === 'tech' || state.theme === 'emerald' || state.theme === 'news');
  const accentColor = getAccentColor();

  // Card BG
  if (!isDark) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#101625';
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, 16);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
  } else {
    // Premium dark Space-Navy card for tech theme
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#0b1626';
    ctx.strokeStyle = getAccentColorRGBA(0.25);
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, 18);
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
  }

  // Draw Grid lines
  ctx.strokeStyle = getAccentColorRGBA(0.03);
  ctx.lineWidth = 1;
  for (let lx = x + 60; lx < x + width; lx += 120) {
    ctx.beginPath();
    ctx.moveTo(lx, y + 20); ctx.lineTo(lx, y + height - 20);
    ctx.stroke();
  }

  // Title
  ctx.fillStyle = isDark ? 'rgba(255,255,255,0.45)' : 'rgba(255, 255, 255, 0.6)';
  ctx.font = '700 16px "Montserrat", sans-serif';
  ctx.letterSpacing = '1px';
  ctx.textAlign = 'left';
  ctx.fillText(state.brandName.toUpperCase() + ' PERFORMANCE ENGINE', x + 36, y + 48);

  // Metrics
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 48px "Montserrat", sans-serif';
  ctx.fillText('+312% Growth', x + 36, y + 104);

  ctx.fillStyle = accentColor;
  ctx.font = '600 18px "Inter", sans-serif';
  ctx.fillText('▲ 55% Lower CPL achieved in 90 days', x + 36, y + 138);

  // Line Chart Graph drawing representation
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + 36, y + height - 40);
  ctx.bezierCurveTo(
    x + 200, y + height - 160, 
    x + 400, y + height - 50, 
    x + 600, y + height - 180
  );
  ctx.bezierCurveTo(
    x + 750, y + height - 260, 
    x + 850, y + height - 80, 
    x + width - 36, y + height - 230
  );
  ctx.stroke();

  // Glow under graph line
  ctx.fillStyle = getAccentColorRGBA(0.06);
  ctx.beginPath();
  ctx.moveTo(x + 36, y + height - 40);
  ctx.bezierCurveTo(
    x + 200, y + height - 160, 
    x + 400, y + height - 50, 
    x + 600, y + height - 180
  );
  ctx.bezierCurveTo(
    x + 750, y + height - 260, 
    x + 850, y + height - 80, 
    x + width - 36, y + height - 230
  );
  ctx.lineTo(x + width - 36, y + height - 20);
  ctx.lineTo(x + 36, y + height - 20);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

// Draw CTA Callout Box
function drawCTABox(ctx, x, y, width, height) {
  ctx.save();
  
  // Box styling (Glassmorphic look)
  ctx.shadowColor = 'rgba(30, 144, 255, 0.1)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#1e90ff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 20);
  ctx.fill();
  ctx.stroke();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  // Accent glowing background in box
  const ctaGrad = ctx.createRadialGradient(x + width/2, y + height/2, 20, x + width/2, y + height/2, width/2);
  ctaGrad.addColorStop(0, 'rgba(30, 144, 255, 0.04)');
  ctaGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = ctaGrad;
  ctx.fillRect(x, y, width, height);

  // Icon Representation
  ctx.fillStyle = '#1e90ff';
  ctx.font = '800 64px "Montserrat", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('💬', x + width / 2, y + 104);

  // CTA Text
  ctx.fillStyle = '#0f1419';
  ctx.font = '800 36px "Montserrat", sans-serif';
  ctx.letterSpacing = '-0.5px';
  ctx.textAlign = 'center';
  
  const textY = wrapText(ctx, state.ctaText, x + width/2, y + 172, width - 100, 48);

  ctx.restore();
}

function drawNaviGoBrandLogo(ctx, cx, cy, r) {
  ctx.save();

  // Force high-quality image smoothing for bicubic downscaling
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Drop shadow for subtle legibility on any background
  ctx.shadowColor = 'rgba(0, 0, 0, 0.18)';
  ctx.shadowBlur = r * 0.22;
  ctx.shadowOffsetY = r * 0.05;

  const scale = r / 36;
  const accentColor = getAccentColor();

  // 1. Draw mathematically perfect White Background Circle
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // 2. Draw centered stylized organic mark in dynamic Accent Color (Royal Blue / theme color)
  ctx.translate(cx, cy);
  const markScale = scale * 0.45;
  const offsetY = r > 22 ? -5 * scale : 0; // Center the mark if no text below
  
  ctx.fillStyle = accentColor;

  // Left separate pillar (Bottom Left)
  ctx.beginPath();
  ctx.moveTo(-18 * markScale, offsetY + 40 * markScale);
  ctx.lineTo(-4 * markScale, offsetY + 40 * markScale);
  ctx.lineTo(-4 * markScale, offsetY + 16 * markScale);
  ctx.lineTo(-18 * markScale, offsetY - 4 * markScale);
  ctx.closePath();
  ctx.fill();

  // Main organic curved sweeping path (Left sweep + Right pillar + Hook)
  ctx.beginPath();
  ctx.moveTo(-18 * markScale, offsetY - 40 * markScale);
  ctx.lineTo(-4 * markScale, offsetY - 40 * markScale);
  ctx.bezierCurveTo(-6 * markScale, offsetY - 10 * markScale, -4 * markScale, offsetY + 12 * markScale, 20 * markScale, offsetY + 22 * markScale);
  ctx.lineTo(20 * markScale, offsetY - 26 * markScale);
  ctx.lineTo(10 * markScale, offsetY - 26 * markScale);
  ctx.lineTo(10 * markScale, offsetY - 40 * markScale);
  ctx.lineTo(34 * markScale, offsetY - 40 * markScale);
  ctx.lineTo(34 * markScale, offsetY + 40 * markScale);
  ctx.bezierCurveTo(34 * markScale, offsetY + 40 * markScale, 20 * markScale, offsetY + 40 * markScale, 16 * markScale, offsetY + 40 * markScale);
  ctx.bezierCurveTo(0 * markScale, offsetY + 34 * markScale, -14 * markScale, offsetY + 15 * markScale, -18 * markScale, offsetY - 40 * markScale);
  ctx.closePath();
  ctx.fill();

  // 3. Draw corporate brand typography inside the white circular badge (only if large enough)
  if (r > 22) {
    ctx.textAlign = 'center';
    
    // First line: NAVIGO (Dark Navy for corporate look)
    ctx.fillStyle = '#0b1c34';
    ctx.font = `bold ${8 * scale}px "Montserrat", sans-serif`;
    ctx.fillText('NAVIGO', 0, offsetY + 25 * scale);
    
    // Second line: TECH SOLUTIONS (Muted corporate gray)
    ctx.fillStyle = '#7a8b9e';
    ctx.font = `700 ${4.2 * scale}px "Inter", sans-serif`;
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '0.5px';
    ctx.fillText('TECH SOLUTIONS', 0, offsetY + 30.5 * scale);
  }

  ctx.restore();
}

// HIGH-CONVERSION INSTAGRAM PROFILE MOCKUP CARD (chatgptricks Style)
function drawInstagramCard(ctx, x, y, width, height) {
  ctx.save();

  const isDark = (state.theme === 'tech' || state.theme === 'emerald' || state.theme === 'news' || (state.theme === 'custom' && isCustomThemeDark()));
  const accentColor = getAccentColor();
  const headerFont = getHeaderFont();
  const bodyFont = getBodyFont();

  const tc = state.theme === 'custom' ? state.customTheme.colorText : '#ffffff';
  const sc = state.theme === 'custom' ? state.customTheme.colorText2 : 'rgba(255, 255, 255, 0.45)';
  const borderCol = state.theme === 'custom' ? getAccentColorRGBA(0.4) : getAccentColorRGBA(0.25);
  const cardBgCol = state.theme === 'custom' ? state.customTheme.colorBg2 : '#0b1626';

  // Card BG (Dark space navy glassmorphic style)
  ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
  ctx.shadowBlur = 35;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 15;
  ctx.fillStyle = cardBgCol;
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 22);
  ctx.fill();
  ctx.stroke();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  // --- Row 1: Avatar + Username + verified badge ---
  const avatarCY = y + 72;
  drawNaviGoBrandLogo(ctx, x + 72, avatarCY, 36);

  ctx.textAlign = 'left';
  ctx.fillStyle = tc;
  ctx.font = '800 22px "' + headerFont + '", sans-serif';
  ctx.fillText('navigotechsolutions', x + 128, avatarCY - 8);

  // Verified badge — filled circle with white tick inside
  const usernameW = ctx.measureText('navigotechsolutions').width;
  const badgeCX = x + 138 + usernameW;
  const badgeCY = avatarCY - 16;
  const badgeR  = 9;

  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.arc(badgeCX, badgeCY, badgeR, 0, Math.PI * 2);
  ctx.fill();

  // White checkmark inside the badge
  ctx.save();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(badgeCX - 4, badgeCY);
  ctx.lineTo(badgeCX - 1, badgeCY + 3.5);
  ctx.lineTo(badgeCX + 4.5, badgeCY - 3.5);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = sc;
  ctx.font = '500 15px "' + bodyFont + '", sans-serif';
  ctx.fillText(state.handle || '@navigotechsolutions', x + 128, avatarCY + 18);

  // --- Row 2: Stats ---
  const statsY = y + 135;
  const statNumFont = '800 20px "' + headerFont + '", sans-serif';
  const statLabelFont = '500 14px "' + bodyFont + '", sans-serif';
  ctx.textAlign = 'center';

  ctx.fillStyle = tc;
  ctx.font = statNumFont;
  ctx.fillText('20', x + 350, statsY);
  ctx.font = statLabelFont;
  ctx.fillStyle = sc;
  ctx.fillText('posts', x + 350, statsY + 22);

  ctx.fillStyle = tc;
  ctx.font = statNumFont;
  ctx.fillText('61', x + 510, statsY);
  ctx.font = statLabelFont;
  ctx.fillStyle = sc;
  ctx.fillText('followers', x + 510, statsY + 22);

  ctx.fillStyle = tc;
  ctx.font = statNumFont;
  ctx.fillText('756', x + 680, statsY);
  ctx.font = statLabelFont;
  ctx.fillStyle = sc;
  ctx.fillText('following', x + 680, statsY + 22);

  // Thin divider
  ctx.strokeStyle = state.theme === 'custom' ? getAccentColorRGBA(0.12) : 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 36, y + 173);
  ctx.lineTo(x + width - 36, y + 173);
  ctx.stroke();

  // --- Bio Section ---
  ctx.textAlign = 'left';
  ctx.fillStyle = tc;
  ctx.font = '700 19px "' + bodyFont + '", sans-serif';
  ctx.fillText('NaviGo Tech Solutions | Chennai Digital & AI Agency', x + 36, y + 200);

  let startY = y + 232;
  const bioBullets = [
    '•  Web • Apps • SEO • Branding • AI Marketing',
    '•  Chennai • Pan-India',
    '•  Book a free 15-min audit'
  ];

  bioBullets.forEach(bullet => {
    ctx.fillStyle = state.theme === 'custom' ? state.customTheme.colorText2 : 'rgba(255, 255, 255, 0.8)';
    ctx.font = '500 17px "' + bodyFont + '", sans-serif';
    wrapText(ctx, bullet, x + 36, startY, width - 72, 26);
    startY += 32;
  });

  startY += 10;

  // Handle row with @ icon
  ctx.save();
  ctx.strokeStyle = state.theme === 'custom' ? state.customTheme.colorText2 : 'rgba(255, 255, 255, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x + 46, startY + 10, 9, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = sc;
  ctx.font = '500 11px "' + bodyFont + '", sans-serif';
  ctx.fillText('@', x + 46, startY + 14);

  ctx.textAlign = 'left';
  ctx.fillStyle = state.theme === 'custom' ? state.customTheme.colorText2 : 'rgba(255, 255, 255, 0.8)';
  ctx.font = '500 17px "' + bodyFont + '", sans-serif';
  ctx.fillText('navigotechsolutions', x + 62, startY + 16);
  ctx.restore();

  startY += 48;

  // Action Buttons Row
  const btnW = (width - 100) / 2;
  const btnH = 58;
  const btnY = startY + 12;

  // Glowing "Following" button (NaviGo Royal Blue or Emerald accent highlight)
  ctx.fillStyle = getAccentColorRGBA(0.15);
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(x + 36, btnY, btnW, btnH, 12);
  ctx.fill();
  ctx.stroke();

  // Draw label "FOLLOWING"
  ctx.textAlign = 'center';
  ctx.fillStyle = accentColor;
  ctx.font = '800 20px "' + headerFont + '", sans-serif';
  ctx.fillText('FOLLOWING', x + 36 + btnW/2, btnY + 38);

  // "Message" button (secondary gray border)
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  ctx.strokeStyle = state.theme === 'custom' ? getAccentColorRGBA(0.2) : 'rgba(255,255,255,0.1)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x + 64 + btnW, btnY, btnW, btnH, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = tc;
  ctx.font = '800 20px "' + headerFont + '", sans-serif';
  ctx.fillText('MESSAGE', x + 64 + btnW + btnW/2, btnY + 38);

  // Dynamic Custom CTA Text inside Box
  const ctaBoxY = btnY + btnH + 18;
  ctx.fillStyle = 'rgba(255,255,255,0.02)';
  ctx.strokeStyle = state.theme === 'custom' ? getAccentColorRGBA(0.15) : 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x + 36, ctaBoxY, width - 72, 120, 14);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = tc;
  ctx.font = '800 18px "' + headerFont + '", sans-serif';
  ctx.fillText('SPECIAL AUDIENCE PROMPT', x + width/2, ctaBoxY + 36);

  const ctaColor = (state.theme === 'news') ? '#ffffff' : accentColor;
  drawHighlightedText(ctx, state.ctaText, x + width/2, ctaBoxY + 74, '700 17px "' + bodyFont + '", sans-serif', ctaColor, accentColor, width - 120, 24, 'center');

  // Vector click pointer cursor pointing to "Following"
  ctx.save();
  ctx.translate(x + 36 + btnW - 30, btnY + btnH - 10);
  ctx.strokeStyle = tc;
  ctx.fillStyle = tc;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(24, 28);
  ctx.lineTo(13, 26);
  ctx.lineTo(22, 42);
  ctx.lineTo(16, 45);
  ctx.lineTo(7, 29);
  ctx.lineTo(0, 36);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

// Draw Footer labels (Handle & Slide Number)
function drawSlideFooter(ctx, slideNum) {
  ctx.save();
  const pageNum = getRenderedSlideNumber(parseInt(slideNum));
  const totalSlides = getActiveSlideCount();

  if (state.theme === 'editorial') {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.font = '700 16px "Montserrat", sans-serif';
    ctx.letterSpacing = '1px';

    // Handle bottom left
    ctx.textAlign = 'left';
    ctx.fillText(state.handle, 72, CANVAS_HEIGHT - 70);

    // Page index bottom right
    ctx.textAlign = 'right';
    ctx.fillText(pageNum + ' / ' + totalSlides, CANVAS_WIDTH - 72, CANVAS_HEIGHT - 70);
  } else {
    ctx.fillStyle = state.theme === 'custom' ? state.customTheme.colorText2 : 'rgba(255, 255, 255, 0.35)';
    const footerFont = getHeaderFont();
    ctx.font = '700 16px "' + footerFont + '", sans-serif';
    ctx.letterSpacing = '1px';

    // Handle bottom left
    ctx.textAlign = 'left';
    ctx.fillText(state.handle, 72, CANVAS_HEIGHT - 70);

    // Page index bottom right
    ctx.textAlign = 'right';
    ctx.fillText(pageNum + ' / ' + totalSlides, CANVAS_WIDTH - 72, CANVAS_HEIGHT - 70);
  }
  ctx.restore();
}

// Slide Zoom Lightbox Modal Controllers
function openZoomModal(slideNum) {
  const modal = document.getElementById('zoom_modal');
  const srcCanvas = document.getElementById(`canvas_s_${slideNum}`);
  const destCanvas = document.getElementById('zoom_canvas');
  const caption = document.getElementById('zoom_modal_caption');
  // Reset zoom canvas to carousel dimensions
  const mc = document.querySelector('.zoom-modal-content');
  if (mc) mc.style.aspectRatio = '3/4';
  if (destCanvas) { destCanvas.width = CANVAS_WIDTH; destCanvas.height = CANVAS_HEIGHT; }
  
  if (!srcCanvas || !destCanvas) return;
  
  const slide = state.slides[slideNum];
  const layoutLabel = slide ? slide.layout.toUpperCase() : 'SLIDE';
  caption.textContent = `Slide ${slideNum + 1} — ${layoutLabel} (1080 × 1350)`;
  
  // Re-copy high-res canvas content
  const ctx = destCanvas.getContext('2d');
  ctx.clearRect(0, 0, destCanvas.width, destCanvas.height);
  ctx.drawImage(srcCanvas, 0, 0);
  
  // Activate modal
  modal.classList.add('active');
  modal.setAttribute('aria-hidden', 'false');
}


// ==========================================
// CUSTOM NEWS IMPACT THEME RENDER ENGINE
// ==========================================

// Solid premium background generator for News Impact Slides
function drawNewsImpactSlideBackground(ctx, activePreset) {
  const grad = ctx.createLinearGradient(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  if (activePreset === 'fitflow') {
    // Warm Cream Organic background
    ctx.fillStyle = '#f9f6f0';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Subtle background organic grid
    ctx.strokeStyle = 'rgba(192, 92, 62, 0.03)';
    ctx.lineWidth = 1;
    const gridSize = 40;
    for (let x = 0; x < CANVAS_WIDTH; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0); ctx.lineTo(x, CANVAS_HEIGHT);
      ctx.stroke();
    }
    for (let y = 0; y < CANVAS_HEIGHT; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y); ctx.lineTo(CANVAS_WIDTH, y);
      ctx.stroke();
    }
  } else {
    // Obsidian / Deep Space-Navy gradients for tech, fintech, cyberguard
    const c1 = activePreset === 'fintech' ? '#070f1a' : (activePreset === 'cyberguard' ? '#010915' : '#0a1424');
    const c2 = activePreset === 'fintech' ? '#010408' : (activePreset === 'cyberguard' ? '#000205' : '#02070d');
    grad.addColorStop(0, c1);
    grad.addColorStop(1, c2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }
}

// Premium glassmorphic rounded image card drawing engine
function drawNewsImpactImageCard(ctx, img, x, y, width, height, activePreset) {
  if (!img) return;
  ctx.save();
  
  const isDark = activePreset !== 'fitflow';
  const accentColor = getAccentColor();

  // Draw Card Shadow and Background
  ctx.shadowColor = isDark ? 'rgba(0, 0, 0, 0.4)' : 'rgba(0, 0, 0, 0.08)';
  ctx.shadowBlur = isDark ? 24 : 16;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = isDark ? 10 : 6;
  
  ctx.fillStyle = isDark ? '#0b1626' : '#ffffff';
  ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0,0,0,0.05)';
  ctx.lineWidth = isDark ? 2 : 1;
  
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 16);
  ctx.fill();
  ctx.stroke();
  
  // Reset shadow
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  
  // Clip to card rounded corners
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 16);
  ctx.clip();
  
  // Draw Image cover-fitted
  const imgRatio = img.width / img.height;
  const cardRatio = width / height;
  let drawW, drawH, drawX, drawY;
  
  if (imgRatio > cardRatio) {
    drawH = height;
    drawW = height * imgRatio;
    drawX = x + (width - drawW) / 2;
    drawY = y;
  } else {
    drawW = width;
    drawH = width / imgRatio;
    drawX = x;
    drawY = y + (height - drawH) / 2;
  }
  ctx.drawImage(img, drawX, drawY, drawW, drawH);
  
  // Add premium bottom brand tag
  ctx.fillStyle = isDark ? 'rgba(11, 22, 38, 0.85)' : 'rgba(255, 255, 255, 0.9)';
  ctx.fillRect(x, y + height - 54, width, 54);
  
  ctx.fillStyle = isDark ? '#ffffff' : '#1c1c1c';
  ctx.font = '700 14px "Montserrat", sans-serif';
  ctx.letterSpacing = '2px';
  ctx.textAlign = 'center';
  ctx.fillText(state.brandName.toUpperCase() + ' INSIGHT', x + width / 2, y + height - 22);
  
  ctx.restore();
}

function drawNewsImpactSlide(ctx, slideNum) {
  const slide = state.slides[slideNum];
  if (!slide) return;

  const activePreset = document.getElementById('brandWorkspace')?.value || 'navigo';
  const img = slide.customImageObj;
  const accentColor = getAccentColor();

  // 1. Draw Background Image (Full-screen for all slides)
  if (img) {
    ctx.save();
    const imgRatio = img.width / img.height;
    const canvasRatio = CANVAS_WIDTH / CANVAS_HEIGHT;
    let drawW, drawH, drawX, drawY;
    if (imgRatio > canvasRatio) {
      drawH = CANVAS_HEIGHT;
      drawW = CANVAS_HEIGHT * imgRatio;
      drawX = (CANVAS_WIDTH - drawW) / 2;
      drawY = 0;
    } else {
      drawW = CANVAS_WIDTH;
      drawH = CANVAS_WIDTH / imgRatio;
      drawX = 0;
      drawY = (CANVAS_HEIGHT - drawH) / 2;
    }
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    ctx.restore();
  } else {
    drawNewsImpactSlideBackground(ctx, activePreset);
  }

  // 2. Draw gradient vignette overlay
  if (activePreset !== 'fitflow') {
    const grad = ctx.createLinearGradient(0, CANVAS_HEIGHT * 0.35, 0, CANVAS_HEIGHT * 0.65);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    grad.addColorStop(0.30, 'rgba(0, 0, 0, 0.35)');
    grad.addColorStop(0.65, 'rgba(0, 0, 0, 0.92)');
    grad.addColorStop(1.0, 'rgba(0, 0, 0, 1)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  } else {
    const grad = ctx.createLinearGradient(0, CANVAS_HEIGHT * 0.45, 0, CANVAS_HEIGHT);
    grad.addColorStop(0, 'rgba(249, 246, 240, 0)');
    grad.addColorStop(0.40, 'rgba(249, 246, 240, 0.45)');
    grad.addColorStop(0.75, 'rgba(249, 246, 240, 0.92)');
    grad.addColorStop(1, 'rgba(249, 246, 240, 1)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  // 3. Niche-specific font and color tokens
  const fontHeadline = activePreset === 'fitflow' ? '"Playfair Display", serif' : '"Inter", sans-serif';
  const defaultTextColor = activePreset === 'fitflow' ? '#1c1c1c' : '#ffffff';
  const subtextColor = activePreset === 'fitflow' ? '#3a3a3a' : 'rgba(255, 255, 255, 0.78)';
  const tagTextColor = activePreset === 'fitflow' ? 'rgba(0,0,0,0.5)' : 'rgba(255, 255, 255, 0.55)';

  // 4. Layout-based content rendering (works with any number of dynamic slides)
  if (slide.layout === 'cover') {
    // Premium Aligned Brand Header: beautifully scaled logo (r = 42) aligned exactly with the left margin (80px) and top margin (80px)
    const logoRadius = 42;
    const logoCX = 80 + logoRadius; // 122
    const logoCY = 80 + logoRadius; // 122
    drawNaviGoBrandLogo(ctx, logoCX, logoCY, logoRadius);

    // Premium Corporate Stacked Brand Signature next to the logo
    ctx.save();
    
    const brandParts = state.brandName.split(' ');
    const firstWord = brandParts[0].toUpperCase();
    const restWords = brandParts.slice(1).join(' ').toUpperCase();
    
    ctx.textAlign = 'left';
    
    // 1. Bold First Word (NaviGo)
    ctx.fillStyle = defaultTextColor;
    ctx.font = '900 28px "Montserrat", sans-serif';
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '1px';
    ctx.fillText(firstWord, logoCX + logoRadius + 20, logoCY - 4);
    
    // 2. Smaller Descriptor Below (Tech Solutions)
    ctx.fillStyle = subtextColor;
    ctx.font = '700 13px "Inter", sans-serif';
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '2.5px';
    ctx.fillText(restWords, logoCX + logoRadius + 20, logoCY + 20);
    
    ctx.restore();

    ctx.fillStyle = defaultTextColor;
    ctx.textAlign = 'left';
    const headlineLines = drawHighlightedText(ctx, slide.headline || '', 80, 960, `800 64px ${fontHeadline}`, defaultTextColor, accentColor, 920, 74, 'left');

    const nextY = 960 + headlineLines * 74 + 36;
    ctx.fillStyle = tagTextColor;
    ctx.font = '700 24px "Montserrat", sans-serif';
    ctx.save();
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '1px';
    ctx.fillText(state.channelDesc.toUpperCase(), 80, nextY);
    ctx.restore();
  }
  else if (slide.layout === 'tweet') {
    // Premium Aligned Brand Header: beautifully scaled logo (r = 42) aligned exactly with the left margin (80px) and top margin (80px)
    const logoRadius = 42;
    const logoCX = 80 + logoRadius; // 122
    const logoCY = 80 + logoRadius; // 122
    drawNaviGoBrandLogo(ctx, logoCX, logoCY, logoRadius);

    // Premium Corporate Stacked Brand Signature next to the logo
    ctx.save();
    
    const brandParts = state.brandName.split(' ');
    const firstWord = brandParts[0].toUpperCase();
    const restWords = brandParts.slice(1).join(' ').toUpperCase();
    
    ctx.textAlign = 'left';
    
    // 1. Bold First Word (NaviGo)
    ctx.fillStyle = defaultTextColor;
    ctx.font = '900 28px "Montserrat", sans-serif';
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '1px';
    ctx.fillText(firstWord, logoCX + logoRadius + 20, logoCY - 4);
    
    // 2. Smaller Descriptor Below (Tech Solutions)
    ctx.fillStyle = subtextColor;
    ctx.font = '700 13px "Inter", sans-serif';
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '2.5px';
    ctx.fillText(restWords, logoCX + logoRadius + 20, logoCY + 20);
    
    ctx.restore();

    ctx.fillStyle = defaultTextColor;
    ctx.textAlign = 'left';
    const headlineLines = drawHighlightedText(ctx, slide.headline || '', 80, 900, `800 62px ${fontHeadline}`, defaultTextColor, accentColor, 920, 72, 'left');

    const bodyY = 900 + headlineLines * 72 + 36;
    ctx.fillStyle = subtextColor;
    ctx.font = '500 26px "Inter", sans-serif';
    wrapText(ctx, slide.body || '', 80, bodyY, 920, 38);
  }
  else if (slide.layout === 'bullets') {
    // Premium Aligned Brand Header: beautifully scaled logo (r = 42) aligned exactly with the left margin (80px) and top margin (80px)
    const logoRadius = 42;
    const logoCX = 80 + logoRadius; // 122
    const logoCY = 80 + logoRadius; // 122
    drawNaviGoBrandLogo(ctx, logoCX, logoCY, logoRadius);

    // Premium Corporate Stacked Brand Signature next to the logo
    ctx.save();
    
    const brandParts = state.brandName.split(' ');
    const firstWord = brandParts[0].toUpperCase();
    const restWords = brandParts.slice(1).join(' ').toUpperCase();
    
    ctx.textAlign = 'left';
    
    // 1. Bold First Word (NaviGo)
    ctx.fillStyle = defaultTextColor;
    ctx.font = '900 28px "Montserrat", sans-serif';
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '1px';
    ctx.fillText(firstWord, logoCX + logoRadius + 20, logoCY - 4);
    
    // 2. Smaller Descriptor Below (Tech Solutions)
    ctx.fillStyle = subtextColor;
    ctx.font = '700 13px "Inter", sans-serif';
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '2.5px';
    ctx.fillText(restWords, logoCX + logoRadius + 20, logoCY + 20);
    
    ctx.restore();

    ctx.fillStyle = defaultTextColor;
    ctx.textAlign = 'left';
    const headlineLines = drawHighlightedText(ctx, slide.headline || '', 80, 860, `800 62px ${fontHeadline}`, defaultTextColor, accentColor, 920, 72, 'left');

    let startY = 860 + headlineLines * 72 + 36;
    (slide.bullets || []).forEach((bullet) => {
      if (!bullet || bullet.trim() === '') return;

      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.arc(92, startY - 8, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = subtextColor;
      ctx.font = '500 24px "Inter", sans-serif';
      const numLines = wrapText(ctx, bullet, 130, startY, 870, 36);
      startY += numLines * 36 + 20;
    });
  }
  else if (slide.layout === 'cta') {
    // Premium Aligned Brand Header: beautifully scaled logo (r = 42) aligned exactly with the left margin (80px) and top margin (80px)
    const logoRadius = 42;
    const logoCX = 80 + logoRadius; // 122
    const logoCY = 80 + logoRadius; // 122
    drawNaviGoBrandLogo(ctx, logoCX, logoCY, logoRadius);

    // Premium Corporate Stacked Brand Signature next to the logo
    ctx.save();
    
    const brandParts = state.brandName.split(' ');
    const firstWord = brandParts[0].toUpperCase();
    const restWords = brandParts.slice(1).join(' ').toUpperCase();
    
    ctx.textAlign = 'left';
    
    // 1. Bold First Word (NaviGo)
    ctx.fillStyle = defaultTextColor;
    ctx.font = '900 28px "Montserrat", sans-serif';
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '1px';
    ctx.fillText(firstWord, logoCX + logoRadius + 20, logoCY - 4);
    
    // 2. Smaller Descriptor Below (Tech Solutions)
    ctx.fillStyle = subtextColor;
    ctx.font = '700 13px "Inter", sans-serif';
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '2.5px';
    ctx.fillText(restWords, logoCX + logoRadius + 20, logoCY + 20);
    
    ctx.restore();

    // Place the Instagram Card in the upper/middle section
    const cardY = 240;
    const cardHeight = 600;
    drawInstagramCard(ctx, 108, cardY, 864, cardHeight);

    // Draw a premium glassmorphic container box for the headline to ensure absolute 100% legibility and state-of-the-art aesthetics
    ctx.save();
    const isFitflow = activePreset === 'fitflow';
    ctx.fillStyle = isFitflow ? 'rgba(249, 246, 240, 0.88)' : 'rgba(11, 22, 38, 0.82)'; // Rich space navy glassmorphic style
    ctx.strokeStyle = isFitflow ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 2;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 24;
    ctx.beginPath();
    // Centered pill backing box: x = 80, y = 870, width = 920, height = 110, corner radius = 18
    ctx.roundRect(80, 870, 920, 110, 18);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Place the CTA Headline inside the glassmorphic container (perfectly centered vertically at y = 938)
    ctx.fillStyle = defaultTextColor;
    ctx.textAlign = 'center';
    drawHighlightedText(ctx, slide.headline || '', CANVAS_WIDTH / 2, 938, `800 58px ${fontHeadline}`, defaultTextColor, accentColor, 880, 72, 'center');
  }

  // 5. Footer — handle + slide number
  ctx.save();
  ctx.fillStyle = activePreset === 'fitflow' ? 'rgba(0,0,0,0.45)' : 'rgba(255, 255, 255, 0.35)';
  ctx.font = activePreset === 'fitflow' ? '700 20px "Playfair Display", serif' : '700 16px "Montserrat", sans-serif';
  if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '1px';
  ctx.textAlign = 'left';
  ctx.fillText(state.handle, 80, CANVAS_HEIGHT - 80);
  ctx.textAlign = 'right';
  const pageNum = getRenderedSlideNumber(slideNum);
  const totalSlides = getActiveSlideCount();
  ctx.fillText(pageNum + ' / ' + totalSlides, CANVAS_WIDTH - 80, CANVAS_HEIGHT - 80);
  ctx.restore();
}

// Geometric circular mandala watermark stamp
function drawWatermarkLogo(ctx, x, y, size) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.lineWidth = 1.5;
  
  // Draw outer ring
  ctx.beginPath();
  ctx.arc(x, y, size, 0, Math.PI * 2);
  ctx.stroke();

  // Draw 8 intersecting inner petals
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.arc(
      x + Math.cos(angle) * (size * 0.4),
      y + Math.sin(angle) * (size * 0.4),
      size * 0.5,
      0,
      Math.PI * 2
    );
    ctx.stroke();
  }
  ctx.restore();
}

// ==========================================
// AI STORY AUTO-PIPELINE GENERATOR ALGORITHM
// ==========================================

let _pipelineRunning = false;

async function generateSlidesWithDeepSeek(inputText, targetCount, tone) {
  if (!DEEPSEEK_API_KEY) {
    throw new Error('DeepSeek API Key is missing. Please configure it in API Settings (top right).');
  }
  const toneMap = {
    editorial: 'news editorial — factual, sharp, authoritative',
    viral:     'viral social media — punchy, curiosity-driven, scroll-stopping',
    b2b:       'B2B authority — data-backed, professional, credible',
    empathetic:'empathetic — warm, relatable, story-driven'
  };
  const toneDesc = toneMap[tone] || toneMap.viral;

  // Strip meta-instruction prefixes so DeepSeek sees the real topic
  const topic = inputText
    .replace(/^(create|make|write|build|generate)\s+(a\s+)?(carousel|slides?|post|content)\s+(about|on|for|covering|regarding)\s*/i, '')
    .replace(/^(carousel\s+(about|on|for)\s*)/i, '')
    .trim() || inputText;

  const systemPrompt = `You are an expert Instagram carousel copywriter for NaviGo Tech Solutions (@navigotechsolutions), a Chennai-based AI & Digital Agency. You write for Indian entrepreneurs, founders, and marketers who want to grow with AI and technology.

TONE: ${toneDesc}

SLIDE LAYOUTS (use exactly these field names):
• cover   → { layout, headline, line1, line2, coverStyle:"studio" }
• bullets → { layout, headline, bullets:[3 items], caption }
• tweet   → { layout, headline, body, tweetName:"NaviGo Tech Solutions", tweetHandle:"@navigotechsolutions", tweetText, tweetEngagement }
• cta     → { layout, headline }

STRUCTURE (${targetCount} slides total):
- Slide 1: cover (hook that makes people swipe)
- Slide 2: bullets (deliver immediate value)
- Middle slides: alternate tweet → bullets → tweet → bullets
- Last slide: cta (drive action)

WRITING RULES:
1. headline: max 9 words. Wrap 2-3 power words in **double asterisks** (renders as blue highlight). Example: "5 AI Tools That **10x Your Revenue**"
2. bullets: exactly 3 items, each max 12 words. Start with action verbs (Saves/Cuts/Generates/Automates/Doubles). Be specific — include numbers, tool names, % where possible.
3. body (tweet slides): 2-3 sentences, 35-40 words max. Real insight, not a headline repeat.
4. tweetText: under 140 chars, standalone viral insight.
5. tweetEngagement: e.g. "4.2M Views  ·  18K Likes  ·  6K Retweets"
6. line1/line2 (cover): 2-4 words each, ALL CAPS
7. caption (bullets): 2-4 words, ALL CAPS badge
8. cta headline: ends with a question or command. Use "Comment **'KEYWORD'** below" pattern.
9. NEVER use filler phrases like "scales your workflow" or "seamlessly integrates"
10. Every slide must be 100% specific to the topic — no generic content

OUTPUT: Return ONLY a raw JSON array. No markdown, no code fences, no explanation. Start with [ and end with ].`;

  const exampleOutput = `[
  {"layout":"cover","headline":"5 AI Tools That **10x Your Revenue**","line1":"AI GROWTH","line2":"TOOLS 2025","coverStyle":"studio"},
  {"layout":"bullets","headline":"**ChatGPT** Cuts Your Workload in Half","bullets":["Writes 30 days of social content in under 10 minutes","Drafts client proposals in seconds — editable and ready to send","Replaces a full-time content writer at $20/month"],"caption":"AI PRODUCTIVITY"},
  {"layout":"tweet","headline":"Most Founders **Don't Know** This Trick","body":"87% of entrepreneurs waste 3+ hours daily on tasks AI can handle in minutes. The ones growing fastest aren't working harder — they've built an AI-powered workflow that runs while they sleep.","tweetName":"NaviGo Tech Solutions","tweetHandle":"@navigotechsolutions","tweetText":"Working harder won't scale your business. Building the right AI stack will. Here's what top founders are using in 2025.","tweetEngagement":"3.8M Views  ·  21K Likes  ·  7K Retweets"},
  {"layout":"cta","headline":"Which tool will you try **first today?**"}
]`;

  const userPrompt = `TOPIC: "${topic}"
SLIDES NEEDED: ${targetCount}

Generate a ${targetCount}-slide Instagram carousel about this exact topic. Follow the system instructions precisely. Here is an example of perfect output format (4 slides) — match this quality and structure:

${exampleOutput}

Now generate ${targetCount} slides for the topic "${topic}":`;

  const res = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user',   content: userPrompt }
      ],
      temperature: 0.75,
      max_tokens: 3000
    })
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`DeepSeek ${res.status}: ${err.slice(0, 120)}`);
  }

  const json = await res.json();
  const raw = json.choices?.[0]?.message?.content?.trim();
  if (!raw) throw new Error('Empty DeepSeek response');

  // Robustly extract JSON array from response (handles code fences, leading text)
  const match = raw.match(/\[[\s\S]*\]/);
  if (!match) throw new Error('No JSON array found in DeepSeek response');
  const slides = JSON.parse(match[0]);
  if (!Array.isArray(slides) || slides.length === 0) throw new Error('Invalid slide array from DeepSeek');
  return slides;
}

function showContentReview(slides, unsplashData, originalInput) {
  const modal  = document.getElementById('content_review_modal');
  const list   = document.getElementById('cr_slides_list');
  const applyBtn = document.getElementById('cr_btn_apply');
  const regenBtn = document.getElementById('cr_btn_regenerate');
  if (!modal || !list) return;

  const layoutIcon = { cover: 'fa-star', bullets: 'fa-list', tweet: 'fa-comment', cta: 'fa-bullhorn' };
  const layoutColor = { cover: '#1e90ff', bullets: '#00cc88', tweet: '#a855f7', cta: '#ff4757' };

  function buildSlideCard(slide, idx) {
    const color = layoutColor[slide.layout] || '#1e90ff';
    const icon  = layoutIcon[slide.layout]  || 'fa-file';

    const card = document.createElement('div');
    card.style.cssText = `background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.08); border-radius:16px; padding:20px; border-left:3px solid ${color};`;

    // Card header
    card.innerHTML = `<div style="display:flex; align-items:center; gap:10px; margin-bottom:16px;">
      <span style="background:${color}22; color:${color}; border-radius:8px; padding:5px 10px; font-family:'Montserrat',sans-serif; font-size:10px; font-weight:800; text-transform:uppercase; letter-spacing:1px;">
        <i class="fa-solid ${icon}"></i> Slide ${idx + 1} — ${slide.layout.toUpperCase()}
      </span>
    </div>`;

    const field = (label, val, key, isTextarea = false, hint = '') => {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'margin-bottom:12px;';
      const lbl = document.createElement('label');
      lbl.style.cssText = 'display:block; font-family:"Montserrat",sans-serif; font-size:10px; font-weight:700; text-transform:uppercase; letter-spacing:1px; color:rgba(255,255,255,0.4); margin-bottom:6px;';
      lbl.textContent = label + (hint ? ` — ${hint}` : '');
      const el = document.createElement(isTextarea ? 'textarea' : 'input');
      el.value = val || '';
      if (!isTextarea) el.type = 'text';
      el.style.cssText = 'width:100%; box-sizing:border-box; background:rgba(0,0,0,0.3); border:1px solid rgba(255,255,255,0.1); border-radius:8px; color:#fff; font-family:"Inter",sans-serif; font-size:13px; padding:9px 12px; outline:none; transition:border-color 0.2s;' + (isTextarea ? 'min-height:70px; resize:vertical; line-height:1.5;' : '');
      el.addEventListener('focus', () => el.style.borderColor = color);
      el.addEventListener('blur',  () => el.style.borderColor = 'rgba(255,255,255,0.1)');
      el.addEventListener('input', () => { slide[key] = el.value; });
      wrap.appendChild(lbl);
      wrap.appendChild(el);
      return wrap;
    };

    const body = document.createElement('div');

    // Headline always present
    body.appendChild(field('Headline', slide.headline, 'headline', false, '**wrap** power words in double asterisks for blue'));

    if (slide.layout === 'cover') {
      const row = document.createElement('div');
      row.style.cssText = 'display:grid; grid-template-columns:1fr 1fr; gap:12px;';
      row.appendChild(field('Cover Label Top', slide.line1, 'line1', false, 'ALL CAPS, 2-4 words'));
      row.appendChild(field('Cover Label Bottom', slide.line2, 'line2', false, 'ALL CAPS, 2-4 words'));
      body.appendChild(row);
    }

    if (slide.layout === 'bullets') {
      const bWrap = document.createElement('div');
      bWrap.style.cssText = 'margin-bottom:12px;';
      const bLbl = document.createElement('label');
      bLbl.style.cssText = 'display:block; font-family:"Montserrat",sans-serif; font-size:10px; font-weight:700; text-transform:uppercase; letter-spacing:1px; color:rgba(255,255,255,0.4); margin-bottom:6px;';
      bLbl.textContent = 'Bullet Points — start with action verb, max 12 words each';
      bWrap.appendChild(bLbl);
      (slide.bullets || ['', '', '']).forEach((b, bi) => {
        const inp = document.createElement('input');
        inp.type = 'text'; inp.value = b;
        inp.placeholder = `Bullet ${bi + 1}`;
        inp.style.cssText = 'width:100%; box-sizing:border-box; background:rgba(0,0,0,0.3); border:1px solid rgba(255,255,255,0.1); border-radius:8px; color:#fff; font-family:"Inter",sans-serif; font-size:13px; padding:9px 12px; margin-bottom:8px; outline:none; transition:border-color 0.2s;';
        inp.addEventListener('focus', () => inp.style.borderColor = color);
        inp.addEventListener('blur',  () => inp.style.borderColor = 'rgba(255,255,255,0.1)');
        inp.addEventListener('input', () => { if (!slide.bullets) slide.bullets = ['','','']; slide.bullets[bi] = inp.value; });
        bWrap.appendChild(inp);
      });
      body.appendChild(bWrap);
      body.appendChild(field('Caption Badge', slide.caption, 'caption', false, 'ALL CAPS, 2-4 words'));
    }

    if (slide.layout === 'tweet') {
      body.appendChild(field('Body Text', slide.body, 'body', true, '2-3 sentences, max 40 words'));
      body.appendChild(field('Tweet Card Message', slide.tweetText, 'tweetText', false, 'max 140 chars — punchy standalone insight'));
      body.appendChild(field('Engagement Stats', slide.tweetEngagement, 'tweetEngagement', false, 'e.g. 4.2M Views  ·  18K Likes'));
    }

    card.appendChild(body);
    return card;
  }

  // Render all slide cards
  list.innerHTML = '';
  slides.forEach((slide, idx) => list.appendChild(buildSlideCard(slide, idx)));

  // Apply button — render slides to canvas
  applyBtn.onclick = () => {
    modal.style.display = 'none';
    applyReviewedSlides(slides, unsplashData);
  };

  // Regenerate button
  regenBtn.onclick = () => {
    modal.style.display = 'none';
    triggerAIPipeline(originalInput);
  };

  modal.style.display = 'block';
  modal.scrollTop = 0;
}

async function applyReviewedSlides(data, unsplashData) {
  // Attach images
  data.forEach((slide, i) => {
    let rawSrc = unsplashData[i]?.url || slide.customImageSrc || null;
    if (rawSrc) {
      // Append a unique signature to prevent browser caching/duplicate test errors
      const separator = rawSrc.includes('?') ? '&' : '?';
      slide.customImageSrc = rawSrc.includes('sig=') ? rawSrc : `${rawSrc}${separator}sig=slide_${i}`;
    } else {
      slide.customImageSrc = null;
    }
    slide.imageCredit    = unsplashData[i] || null;
  });

  state.slides = data.map(s => ({ ...s, layers: [], activeLayerId: null }));
  rebuildSlideInterfaces();

  const loadPromises = state.slides.map((slide, index) => loadSlideImagePromise(slide, index));
  renderAllSlides();
  await Promise.all(loadPromises);

  // Switch to news theme
  state.theme = 'news';
  ['editorial','tech','emerald','news','custom'].forEach(x => {
    const b = document.getElementById(`theme_${x}`);
    if (b) { b.classList.remove('active'); b.setAttribute('aria-checked','false'); }
  });
  const nb = document.getElementById('theme_news');
  if (nb) { nb.classList.add('active'); nb.setAttribute('aria-checked','true'); }

  renderAllSlides();
  showToast('Slides rendered — ready to download!', '#00cc88');
}

async function triggerAIPipeline(inputText) {
  if (_pipelineRunning) return;

  if (!DEEPSEEK_API_KEY) {
    showToast('Please set your DeepSeek API Key in API Settings (top right).', '#ff4757');
    setTimeout(() => {
      const btn = document.getElementById('btn_open_settings');
      if (btn) btn.click();
    }, 800);
    return;
  }

  _pipelineRunning = true;

  const overlay = document.getElementById('ai_loading_overlay');
  const title = document.getElementById('ai_loading_title');
  const status = document.getElementById('ai_loading_status');

  if (!overlay) { _pipelineRunning = false; return; }

  overlay.style.display = 'flex';
  overlay.offsetHeight;
  overlay.classList.add('active');
  overlay.setAttribute('aria-hidden', 'false');

  const setStatus = (titleText, statusText, delay) => new Promise(resolve => {
    setTimeout(() => {
      title.textContent = titleText;
      status.textContent = statusText;
      resolve();
    }, delay);
  });

  // URL detection — fetch article via Jina Reader API
  const urlPattern = /^https?:\/\//i;
  if (urlPattern.test(inputText.trim())) {
    title.textContent = 'Fetching Article...';
    status.textContent = 'Reading article content from URL...';
    try {
      const jinaUrl = `https://r.jina.ai/${inputText.trim()}`;
      const res = await fetch(jinaUrl, { headers: { 'Accept': 'text/plain' } });
      if (!res.ok) throw new Error('fetch failed');
      let articleText = await res.text();
      // Strip markdown noise: headers, links, images, bold/italic markers
      articleText = articleText
        .replace(/^#{1,6}\s+/gm, '')
        .replace(/!\[.*?\]\(.*?\)/g, '')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/\*{1,2}([^*]+)\*{1,2}/g, '$1')
        .replace(/_{1,2}([^_]+)_{1,2}/g, '$1')
        .replace(/`[^`]*`/g, '')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
      inputText = articleText;
      showToast('Article fetched — generating carousel...', '#00cc88');
    } catch (e) {
      showToast('Could not fetch URL — paste article text directly', '#ff4757');
      overlay.classList.remove('active');
      overlay.setAttribute('aria-hidden', 'true');
      setTimeout(() => { overlay.style.display = 'none'; }, 400);
      _pipelineRunning = false;
      return;
    }
  }

  const targetCount = parseInt(document.getElementById('slideCountTarget')?.value || '5', 10);
  const tone = document.getElementById('aiTone')?.value || 'viral';

  await setStatus("DeepSeek AI Thinking...", "Reading your prompt and planning slide structure...", 100);

  // Detect image theme in parallel while DeepSeek generates content
  const detectedTheme = detectImageTheme(inputText.toLowerCase());
  const unsplashQuery = getUnsplashQuery(detectedTheme.key);

  // Run DeepSeek + Unsplash fetch in parallel
  await setStatus("DeepSeek AI Writing...", "Generating headlines, bullets & CTAs with DeepSeek V3...", 300);

  let data;
  let unsplashData = [];
  try {
    [data, unsplashData] = await Promise.all([
      generateSlidesWithDeepSeek(inputText, targetCount, tone),
      fetchUnsplashImages(unsplashQuery, targetCount)
    ]);
  } catch (e) {
    console.warn('DeepSeek failed, falling back to local parser:', e);
    showToast(`DeepSeek error: ${e.message.slice(0, 60)} — using local generator`, '#ff9800');
    data = parseInputToSlides(inputText, targetCount);
    unsplashData = await fetchUnsplashImages(unsplashQuery, targetCount);
  }

  // Hide loading overlay
  overlay.classList.remove('active');
  overlay.setAttribute('aria-hidden', 'true');
  setTimeout(() => { overlay.style.display = 'none'; }, 400);

  // Show content review modal for editing before render
  showContentReview(data, unsplashData, inputText);
  _pipelineRunning = false;
}

// Detect the best image theme category from input text
function detectImageTheme(t) {
  if (t.includes('bitcoin') || t.includes('crypto') || t.includes('ethereum') || t.includes('blockchain') || t.includes('defi') || t.includes('nft') || t.includes('web3')) {
    return { key: 'crypto', label: 'Crypto & Blockchain' };
  }
  if (t.includes('finance') || t.includes('stock') || t.includes('invest') || t.includes('market') || t.includes('wall street') || t.includes('trading') || t.includes('economy') || t.includes('wealth') || t.includes('ramp')) {
    return { key: 'finance', label: 'Finance & Markets' };
  }
  if (t.includes('health') || t.includes('medicine') || t.includes('drug') || t.includes('biotech') || t.includes('hospital') || t.includes('science') || t.includes('research') || t.includes('clinical')) {
    return { key: 'science', label: 'Science & Healthcare' };
  }
  if (t.includes('space') || t.includes('nasa') || t.includes('rocket') || t.includes('starship') || t.includes('mars') || t.includes('satellite') || t.includes('orbit')) {
    return { key: 'space', label: 'Space & Aerospace' };
  }
  if (t.includes('cyber') || t.includes('hack') || t.includes('security') || t.includes('malware') || t.includes('phishing') || t.includes('breach') || t.includes('firewall') || t.includes('zero-day')) {
    return { key: 'cyber', label: 'Cybersecurity' };
  }
  if (t.includes('design') || t.includes('figma') || t.includes('ui') || t.includes('ux') || t.includes('creative') || t.includes('brand') || t.includes('typography') || t.includes('art')) {
    return { key: 'design', label: 'Design & Creative' };
  }
  if (t.includes('code') || t.includes('developer') || t.includes('program') || t.includes('software') || t.includes('github') || t.includes('open source') || t.includes('api') || t.includes('backend') || t.includes('frontend')) {
    return { key: 'coding', label: 'Software & Development' };
  }
  if (t.includes('mobile') || t.includes('iphone') || t.includes('android') || t.includes('app store') || t.includes('ios') || t.includes('smartphone')) {
    return { key: 'mobile', label: 'Mobile & Apps' };
  }
  if (t.includes('cloud') || t.includes('aws') || t.includes('azure') || t.includes('server') || t.includes('devops') || t.includes('kubernetes') || t.includes('docker') || t.includes('infrastructure')) {
    return { key: 'cloud', label: 'Cloud & Infrastructure' };
  }
  if (t.includes('social') || t.includes('instagram') || t.includes('tiktok') || t.includes('youtube') || t.includes('twitter') || t.includes('linkedin') || t.includes('facebook') || t.includes('influencer') || t.includes('viral') || t.includes('creator')) {
    return { key: 'social', label: 'Social Media & Creator' };
  }
  if (t.includes('startup') || t.includes('founder') || t.includes('entrepreneur') || t.includes('pitch') || t.includes('venture') || t.includes('funding') || t.includes('vc') || t.includes('series a')) {
    return { key: 'startup', label: 'Startup & Entrepreneurship' };
  }
  if (t.includes('business') || t.includes('marketing') || t.includes('sales') || t.includes('strategy') || t.includes('company') || t.includes('corporate') || t.includes('enterprise') || t.includes('b2b')) {
    return { key: 'business', label: 'Business & Marketing' };
  }
  if (t.includes('robot') || t.includes('physical ai') || t.includes('laundry') || t.includes('humanoid') || t.includes('automation') || t.includes('machine learning') || t.includes('neural') || t.includes('deep learning')) {
    return { key: 'robotics', label: 'Robotics & AI Systems' };
  }
  if (t.includes('gpt') || t.includes('llm') || t.includes('claude') || t.includes('anthropic') || t.includes('openai') || t.includes('gemini') || t.includes('ai model') || t.includes('language model') || t.includes('prompt')) {
    return { key: 'llm', label: 'Large Language Models' };
  }
  if (t.includes('data') || t.includes('analytics') || t.includes('dashboard') || t.includes('metric') || t.includes('insight') || t.includes('report') || t.includes('visualization')) {
    return { key: 'data', label: 'Data & Analytics' };
  }
  if (t.includes('gaming') || t.includes('game') || t.includes('esport') || t.includes('playstation') || t.includes('xbox') || t.includes('nintendo')) {
    return { key: 'gaming', label: 'Gaming & Esports' };
  }
  if (t.includes('ai') || t.includes('tech') || t.includes('google') || t.includes('microsoft') || t.includes('apple') || t.includes('meta') || t.includes('amazon')) {
    return { key: 'technology', label: 'AI & Technology' };
  }
  return { key: 'abstract', label: 'Abstract / General' };
}

// Map image theme key → Unsplash search query
function getUnsplashQuery(themeKey) {
  const map = {
    llm:        'artificial intelligence technology',
    coding:     'software developer programming',
    business:   'business professional office',
    finance:    'finance investment trading',
    crypto:     'cryptocurrency bitcoin blockchain',
    science:    'science laboratory research',
    space:      'space galaxy cosmos',
    cyber:      'cybersecurity hacker technology',
    design:     'creative design studio',
    mobile:     'smartphone mobile technology',
    cloud:      'cloud computing server data center',
    social:     'social media content creator',
    startup:    'startup entrepreneur innovation',
    robotics:   'robotics artificial intelligence machine',
    data:       'data analytics dashboard',
    gaming:     'gaming esports controller',
    technology: 'technology innovation digital',
    abstract:   'abstract minimal modern'
  };
  return map[themeKey] || 'technology innovation';
}

// Fetch unique portrait photos from Unsplash — returns array of { url, downloadLocation, photographerName, photographerUrl }
async function fetchUnsplashImages(query, count) {
  if (!UNSPLASH_ACCESS_KEY) {
    console.log('Unsplash Access Key not set, using local library fallback.');
    return [];
  }
  try {
    const res = await fetch(
      `https://api.unsplash.com/photos/random?query=${encodeURIComponent(query)}&count=${Math.min(count, 30)}&orientation=portrait`,
      { headers: { Authorization: `Client-ID ${UNSPLASH_ACCESS_KEY}` } }
    );
    if (!res.ok) return [];
    const photos = await res.json();
    if (!Array.isArray(photos)) return [];
    // Deduplicate by id, return structured credit objects
    const seen = new Set();
    return photos
      .filter(p => { if (seen.has(p.id)) return false; seen.add(p.id); return true; })
      .slice(0, count)
      .map(p => ({
        url:              p.urls.regular,
        downloadLocation: p.links.download_location,
        photographerName: p.user.name,
        photographerUrl:  p.user.links.html + '?utm_source=navigo_studio&utm_medium=referral'
      }));
  } catch (e) {
    console.warn('Unsplash fetch failed, falling back to local library:', e);
    return [];
  }
}

// Ping the Unsplash download endpoint (required by Unsplash API guidelines)
function triggerUnsplashDownload(downloadLocation) {
  if (!downloadLocation) return;
  fetch(`${downloadLocation}&client_id=${UNSPLASH_ACCESS_KEY}`).catch(() => {});
}

// Full image library — 4+ curated Unsplash photos per category (fallback when Pexels unavailable)
const IMAGE_LIBRARY = {
  coding: [
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1080&q=80',
    'https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=1080&q=80',
    'https://images.unsplash.com/photo-1607799279861-4dd421887fb3?w=1080&q=80',
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1080&q=80',
    'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=1080&q=80'
  ],
  business: [
    'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1080&q=80',
    'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=1080&q=80',
    'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=1080&q=80',
    'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1080&q=80',
    'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=1080&q=80'
  ],
  finance: [
    'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1080&q=80',
    'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=1080&q=80',
    'https://images.unsplash.com/photo-1620714223084-8fcacc2dfd02?w=1080&q=80',
    'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=1080&q=80',
    'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=1080&q=80'
  ],
  crypto: [
    'https://images.unsplash.com/photo-1518546305927-5a555bb7020d?w=1080&q=80',
    'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=1080&q=80',
    'https://images.unsplash.com/photo-1605792657660-596af9009e82?w=1080&q=80',
    'https://images.unsplash.com/photo-1644361566696-3d442b5b482a?w=1080&q=80',
    'https://images.unsplash.com/photo-1622630998477-20aa696ecb05?w=1080&q=80'
  ],
  science: [
    'https://images.unsplash.com/photo-1532187643603-ba119ca4109e?w=1080&q=80',
    'https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=1080&q=80',
    'https://images.unsplash.com/photo-1530026405186-ed1ea0ac7a63?w=1080&q=80',
    'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=1080&q=80',
    'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1080&q=80'
  ],
  space: [
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1080&q=80',
    'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=1080&q=80',
    'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=1080&q=80',
    'https://images.unsplash.com/photo-1614726365952-510103b1bdb8?w=1080&q=80',
    'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?w=1080&q=80'
  ],
  cyber: [
    'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1080&q=80',
    'https://images.unsplash.com/photo-1563986768494-4dee2763ff3f?w=1080&q=80',
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1080&q=80',
    'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1080&q=80',
    'https://images.unsplash.com/photo-1510511459019-5dda7724fd87?w=1080&q=80'
  ],
  design: [
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1080&q=80',
    'https://images.unsplash.com/photo-1561070791-26c113006238?w=1080&q=80',
    'https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=1080&q=80',
    'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=1080&q=80',
    'https://images.unsplash.com/photo-1558655146-d09347e92766?w=1080&q=80'
  ],
  mobile: [
    'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=1080&q=80',
    'https://images.unsplash.com/photo-1555421689-d68471e189f2?w=1080&q=80',
    'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=1080&q=80',
    'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=1080&q=80',
    'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=1080&q=80'
  ],
  cloud: [
    'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=1080&q=80',
    'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1080&q=80',
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1080&q=80',
    'https://images.unsplash.com/photo-1629904853893-c2c8981a1dc5?w=1080&q=80',
    'https://images.unsplash.com/photo-1607799279861-4dd421887fb3?w=1080&q=80'
  ],
  social: [
    'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=1080&q=80',
    'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?w=1080&q=80',
    'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1080&q=80',
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1080&q=80',
    'https://images.unsplash.com/photo-1600096194534-95cf5ece2e2e?w=1080&q=80'
  ],
  startup: [
    'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=1080&q=80',
    'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=1080&q=80',
    'https://images.unsplash.com/photo-1553877522-43269d4ea984?w=1080&q=80',
    'https://images.unsplash.com/photo-1552664730-d307ca884978?w=1080&q=80',
    'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=1080&q=80'
  ],
  robotics: [
    'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1080&q=80',
    'https://images.unsplash.com/photo-1589254065878-42c9da997008?w=1080&q=80',
    'https://images.unsplash.com/photo-1530026186672-2cd00ffc50fe?w=1080&q=80',
    'https://images.unsplash.com/photo-1561144257-e32e8506b12b?w=1080&q=80',
    'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1080&q=80'
  ],
  llm: [
    'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=1080&q=80',
    'https://images.unsplash.com/photo-1551434678-e076c223a692?w=1080&q=80',
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1080&q=80',
    'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=1080&q=80',
    'https://images.unsplash.com/photo-1655720828018-edd2daec9349?w=1080&q=80'
  ],
  data: [
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1080&q=80',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1080&q=80',
    'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=1080&q=80',
    'https://images.unsplash.com/photo-1543286386-713bdd548da4?w=1080&q=80',
    'https://images.unsplash.com/photo-1533750349088-cd871a92f312?w=1080&q=80'
  ],
  gaming: [
    'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=1080&q=80',
    'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1080&q=80',
    'https://images.unsplash.com/photo-1556438064-2d7646166914?w=1080&q=80',
    'https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?w=1080&q=80',
    'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=1080&q=80'
  ],
  technology: [
    'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1080&q=80',
    'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1080&q=80',
    'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1080&q=80',
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1080&q=80',
    'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=1080&q=80'
  ],
  abstract: [
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1080&q=80',
    'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?w=1080&q=80',
    'https://images.unsplash.com/photo-1604871000636-074fa5117945?w=1080&q=80',
    'https://images.unsplash.com/photo-1618005198143-d3668b9242e2?w=1080&q=80',
    'https://images.unsplash.com/photo-1557672172-298e090bd0f1?w=1080&q=80'
  ]
};

function parseInputToSlides(text, targetCount = 5) {
  const t = text.toLowerCase();
  const isShortTopic = text.trim().length < 180;
  
  // 1. Topic Mapping: Pre-curated highly aesthetic sets for the reference stories (only for short topic names/prompts):
  if (isShortTopic && (t.includes('meta') || t.includes('incognito') || t.includes('whatsapp') || t.includes('private'))) {
    return [
      {
        layout: 'cover',
        headline: 'Meta Launches **Incognito Chat** for Meta AI',
        line1: 'META LAUNCHES',
        line2: 'INCOGNITO PRIVACY',
        coverStyle: 'studio',
        customImageSrc: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1080&q=80',
        customImageObj: null
      },
      {
        layout: 'tweet',
        headline: 'WhatsApp Gets **Incognito Privacy Mode**',
        body: "Private AI conversations on WhatsApp will not be visible to Meta and will disappear by default, making privacy the main hook for Meta AI's next major push.",
        tweetName: state.brandName,
        tweetHandle: state.handle,
        tweetText: 'Private AI conversations on WhatsApp will disappear by default, protecting user privacy.',
        tweetEngagement: '1.2M Views  ·  8K Likes',
        customImageSrc: 'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?w=1080&q=80',
        customImageObj: null
      },
      {
        layout: 'bullets',
        headline: 'How Private Incognito Chat **Protects You**',
        bullets: [
          'Conversations disappear automatically by default.',
          'Zero visibility from Meta developers or servers.',
          'Maintains premium security standard for messaging pipelines.'
        ],
        caption: 'SECURITY PROTOCOL INTEGRATION',
        customImageSrc: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1080&q=80',
        customImageObj: null
      },
      {
        layout: 'cta',
        headline: 'Are you using **Meta AI Chat?**',
        customImageSrc: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1080&q=80',
        customImageObj: null
      }
    ];
  }
  
  if (isShortTopic && (t.includes('robot') || t.includes('physical ai') || t.includes('laundry') || t.includes('bob'))) {
    return [
      {
        layout: 'cover',
        headline: 'Robotics Moves Toward **Physical AI** in Tasks',
        line1: 'ROBOTICS ADVANCEMENT',
        line2: 'PHYSICAL AI SWEEP',
        coverStyle: 'kitchen',
        customImageSrc: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1080&q=80',
        customImageObj: null
      },
      {
        layout: 'tweet',
        headline: 'Robots Learning **Real-World Household Tasks**',
        body: 'New reports show humanoid robots learning laundry, espresso-making, and package handling through trial and error, pushing AI from screens into the physical world.',
        tweetName: state.brandName,
        tweetHandle: state.handle,
        tweetText: 'Humanoid robots are learning real-world household tasks, bringing AI out of screens.',
        tweetEngagement: '3.6M Views  ·  19K Likes',
        customImageSrc: 'https://images.unsplash.com/photo-1589254065878-42c9da997008?w=1080&q=80',
        customImageObj: null
      },
      {
        layout: 'bullets',
        headline: 'How Physical AI **Changes Everything**',
        bullets: [
          'Learns autonomously through physical trial and error.',
          'Seamlessly operates in warehouse, cafe, and home pipelines.',
          'Bridges digital intelligence with manual execution.'
        ],
        caption: 'PHYSICAL ROBOT PERFORMANCE',
        customImageSrc: 'https://images.unsplash.com/photo-1561144257-e32e8506b12b?w=1080&q=80',
        customImageObj: null
      },
      {
        layout: 'cta',
        headline: 'Are you ready for **humanoid assistants?**',
        customImageSrc: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=1080&q=80',
        customImageObj: null
      }
    ];
  }

  if (isShortTopic && (t.includes('isomorphic') || t.includes('drug') || t.includes('biotech') || t.includes('hassabis'))) {
    return [
      {
        layout: 'cover',
        headline: 'Isomorphic Labs Raises **$2.1B** for Drug Design',
        line1: 'ISOMORPHIC LABS',
        line2: 'MASSIVE FUNDING ROUND',
        coverStyle: 'studio',
        customImageSrc: 'https://images.unsplash.com/photo-1532187643603-ba119ca4109e?w=1080&q=80',
        customImageObj: null
      },
      {
        layout: 'tweet',
        headline: 'Google DeepMind Spinout **Scales Biotech Discovery**',
        body: 'The Google DeepMind spinout led by Demis Hassabis is scaling AI-powered drug discovery and moving closer to clinical trials, backed by a massive $2.1B funding round.',
        tweetName: state.brandName,
        tweetHandle: state.handle,
        tweetText: 'DeepMind spinout Isomorphic Labs raises $2.1B to scale AI-powered drug discovery.',
        tweetEngagement: '2.8M Views  ·  14K Likes',
        customImageSrc: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=1080&q=80',
        customImageObj: null
      },
      {
        layout: 'bullets',
        headline: 'The Revolution of **AI Drug Discovery**',
        bullets: [
          'Speeds up molecular compound analysis by up to 100x.',
          'Maps protein structures with high-fidelity AlphaFold models.',
          'Accelerates clinical trial pipelines for rare diseases.'
        ],
        caption: 'BIOTECH RESEARCH ACCELERATION',
        customImageSrc: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1080&q=80',
        customImageObj: null
      },
      {
        layout: 'cta',
        headline: 'Is AI the future of **biomedicine?**',
        customImageSrc: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=1080&q=80',
        customImageObj: null
      }
    ];
  }

  if (isShortTopic && (t.includes('google') || t.includes('hack') || t.includes('security') || t.includes('warn'))) {
    return [
      {
        layout: 'cover',
        headline: 'Google Warns **AI Hacking** is Scaling Rapidly',
        line1: 'GOOGLE WARNS',
        line2: 'AI CYBER THREATS',
        coverStyle: 'studio',
        customImageSrc: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1080&q=80',
        customImageObj: null
      },
      {
        layout: 'tweet',
        headline: 'Criminal Actors **Accelerating Cyberattacks**',
        body: "Criminal and state-linked actors are using AI tools to accelerate cyberattacks, making AI-powered hacking one of the week's biggest risk stories according to Google.",
        tweetName: state.brandName,
        tweetHandle: state.handle,
        tweetText: 'Criminal actors are scaling cyberattacks rapidly using modern automated AI tools.',
        tweetEngagement: '4.2M Views  ·  21K Likes',
        customImageSrc: 'https://images.unsplash.com/photo-1563986768494-4dee2763ff3f?w=1080&q=80',
        customImageObj: null
      },
      {
        layout: 'bullets',
        headline: 'How AI Hacking **Threatens Systems**',
        bullets: [
          'Generates high-conviction automated phishing pipelines.',
          'Auto-scans codebases for zero-day vulnerabilities in seconds.',
          'Launches rapid, multi-threaded server attacks.'
        ],
        caption: 'CYBER LAB DEFENSE READINESS',
        customImageSrc: 'https://images.unsplash.com/photo-1510511459019-5dda7724fd87?w=1080&q=80',
        customImageObj: null
      },
      {
        layout: 'cta',
        headline: 'Is your pipeline **secure from AI?**',
        customImageSrc: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1080&q=80',
        customImageObj: null
      }
    ];
  }
  
  if (isShortTopic && (t.includes('anthropic') || t.includes('claude') || t.includes('openai') || t.includes('ramp'))) {
    return [
      {
        layout: 'cover',
        headline: 'Anthropic Passes **OpenAI at Work** in Data',
        line1: 'ANTHROPIC LEADERSHIP',
        line2: 'ENTERPRISE AI SHIFT',
        coverStyle: 'studio',
        customImageSrc: 'https://images.unsplash.com/photo-1551434678-e076c223a692?w=1080&q=80',
        customImageObj: null
      },
      {
        layout: 'tweet',
        headline: 'Ramp AI Index Shows **Claude Taking the Lead**',
        body: "Ramp's AI Index reportedly shows Anthropic at 34.4% workplace adoption versus OpenAI at 32.3%, marking the first time Anthropic has taken the lead in active enterprise dev.",
        tweetName: state.brandName,
        tweetHandle: state.handle,
        tweetText: 'Anthropic passes OpenAI in active workplace developer adoption index.',
        tweetEngagement: '5.4M Views  ·  29K Likes',
        customImageSrc: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=1080&q=80',
        customImageObj: null
      },
      {
        layout: 'bullets',
        headline: 'Why Developers are **Switching to Claude**',
        bullets: [
          'Workflows run up to 4x longer without hitting usage caps.',
          'Deep context window manages large, multi-file codebases easily.',
          'Provides cleaner, higher-fidelity refactoring suggestions.'
        ],
        caption: 'ENTERPRISE DEVELOPER METRICS',
        customImageSrc: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1080&q=80',
        customImageObj: null
      },
      {
        layout: 'cta',
        headline: 'Are you coding with **Claude Code yet?**',
        customImageSrc: 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=1080&q=80',
        customImageObj: null
      }
    ];
  }

  if (isShortTopic && (t.includes('bitcoin') || t.includes('crypto') || t.includes('ethereum') || t.includes('blockchain') || t.includes('btc') || t.includes('defi'))) {
    const ci = IMAGE_LIBRARY.crypto;
    return [
      { layout: 'cover', headline: 'Bitcoin Breaks **New All-Time High** as Institutions Rush In', line1: 'BITCOIN SURGE', line2: 'NEW ATH UNLOCKED', coverStyle: 'studio', customImageSrc: ci[0], customImageObj: null },
      { layout: 'tweet', headline: 'Institutional Capital **Floods Into Crypto Markets**', body: 'Major asset managers are accelerating Bitcoin ETF allocations as BTC eyes new highs, signaling a structural shift in how traditional finance engages with digital assets.', tweetName: state.brandName, tweetHandle: state.handle, tweetText: 'Bitcoin ETF inflows are accelerating as institutional capital enters the crypto market at scale.', tweetEngagement: '6.1M Views  ·  31K Likes', customImageSrc: ci[1], customImageObj: null },
      { layout: 'bullets', headline: 'Why **Institutions Are Buying** Bitcoin Now', bullets: ['Bitcoin ETF approvals opened the floodgates for regulated capital.', 'Scarcity of 21M supply cap makes BTC a macro hedge.', 'On-chain data shows record long-term holder accumulation.'], caption: 'CRYPTO MARKET ANALYSIS', customImageSrc: ci[2], customImageObj: null },
      { layout: 'cta', headline: 'Is **Crypto your hedge** against inflation?', customImageSrc: ci[3], customImageObj: null }
    ];
  }

  if (isShortTopic && (t.includes('startup') || t.includes('funding') || t.includes('seed') || t.includes('series') || t.includes('vc') || t.includes('venture') || t.includes('founder') || t.includes('raise'))) {
    const si = IMAGE_LIBRARY.startup;
    return [
      { layout: 'cover', headline: 'Top Startups **Raised $50B+** in Q1 2026', line1: 'STARTUP FUNDING', line2: 'Q1 2026 RECORDS', coverStyle: 'studio', customImageSrc: si[0], customImageObj: null },
      { layout: 'tweet', headline: 'VC Firms **Double Down on AI-First Startups**', body: 'Venture capital investment in AI-native startups surged 40% year-on-year, with the median seed round now exceeding $3M — a new benchmark for the 2026 funding landscape.', tweetName: state.brandName, tweetHandle: state.handle, tweetText: 'VC investment in AI-native startups is up 40% year-on-year — median seed rounds now exceed $3M.', tweetEngagement: '3.2M Views  ·  18K Likes', customImageSrc: si[1], customImageObj: null },
      { layout: 'bullets', headline: 'What VCs are **Funding in 2026**', bullets: ['AI infrastructure and tooling attract the largest rounds.', 'Vertical SaaS replacing legacy enterprise software pipelines.', 'Founders with prior exits raising pre-product at $10M+ valuations.'], caption: 'VENTURE CAPITAL TRENDS', customImageSrc: si[2], customImageObj: null },
      { layout: 'cta', headline: 'Is **Your Startup Raising** this year?', customImageSrc: si[3], customImageObj: null }
    ];
  }

  if (isShortTopic && (t.includes('space') || t.includes('nasa') || t.includes('spacex') || t.includes('rocket') || t.includes('starship') || t.includes('mars'))) {
    const spi = IMAGE_LIBRARY.space;
    return [
      { layout: 'cover', headline: 'SpaceX **Starship Reaches** Full Orbital Flight', line1: 'SPACEX STARSHIP', line2: 'ORBITAL MILESTONE', coverStyle: 'studio', customImageSrc: spi[0], customImageObj: null },
      { layout: 'tweet', headline: 'The New Space Race **Is Moving Fast**', body: "SpaceX's Starship has completed its most successful orbital test, redefining reusable rocket economics and accelerating the timeline for Mars colonization and lunar missions.", tweetName: state.brandName, tweetHandle: state.handle, tweetText: 'SpaceX Starship completed its most successful orbital test yet — redefining reusable rocket economics.', tweetEngagement: '7.8M Views  ·  44K Likes', customImageSrc: spi[1], customImageObj: null },
      { layout: 'bullets', headline: 'Why **Starship Changes Everything**', bullets: ['Fully reusable design slashes per-launch cost by up to 100x.', 'Can carry 100+ metric tons to low Earth orbit per mission.', 'Enables Moon base missions and Mars transit within this decade.'], caption: 'SPACE TECH ENGINEERING', customImageSrc: spi[2], customImageObj: null },
      { layout: 'cta', headline: 'Are you ready for the **Multi-Planetary Era?**', customImageSrc: spi[3], customImageObj: null }
    ];
  }

  if (isShortTopic && (t.includes('entrepreneur') || t.includes('7 ai') || (t.includes('tool') && t.includes('ai') && (t.includes('business') || t.includes('founder') || t.includes('every') || t.includes('use'))))) {
    const ti = IMAGE_LIBRARY.technology;
    const bi = IMAGE_LIBRARY.business;
    return [
      {
        layout: 'cover',
        headline: '7 AI Tools Every **Entrepreneur Needs**',
        line1: '7 MUST-HAVE',
        line2: 'AI TOOLS IN 2025',
        coverStyle: 'studio',
        customImageSrc: bi[0] || ti[0],
        customImageObj: null
      },
      {
        layout: 'bullets',
        headline: 'Why Entrepreneurs **Need AI Now**',
        bullets: [
          'AI automates 80% of repetitive business tasks instantly.',
          'Companies using AI grow 3× faster than those that don\'t.',
          'The right AI stack can replace 3–4 full-time roles.'
        ],
        caption: 'ENTREPRENEUR AI EDGE',
        customImageSrc: bi[1] || ti[1],
        customImageObj: null
      },
      {
        layout: 'bullets',
        headline: '#1 ChatGPT **For Content & Strategy**',
        bullets: [
          'Draft emails, proposals, and marketing copy in minutes.',
          'Brainstorm business ideas and validate concepts fast.',
          'Build content calendars and social media strategies.'
        ],
        caption: 'AI TOOL #1 — OPENAI',
        customImageSrc: ti[0],
        customImageObj: null
      },
      {
        layout: 'bullets',
        headline: '#2 Claude **For Deep Work & Analysis**',
        bullets: [
          'Analyze contracts, research papers, and long documents.',
          'Write investor pitches and detailed business plans.',
          'Complex reasoning, coding, and web app development.'
        ],
        caption: 'AI TOOL #2 — ANTHROPIC',
        customImageSrc: ti[1] || ti[0],
        customImageObj: null
      },
      {
        layout: 'bullets',
        headline: '#3 Canva AI **For Visual Branding**',
        bullets: [
          'Generate professional pitch decks and social posts in seconds.',
          'Magic Design turns your brief into a full brand kit instantly.',
          'AI image enhancement and one-click background removal.'
        ],
        caption: 'AI TOOL #3 — CANVA',
        customImageSrc: bi[2] || ti[2],
        customImageObj: null
      },
      {
        layout: 'bullets',
        headline: '#4 Notion AI **For Productivity**',
        bullets: [
          'Summarize meeting notes and generate action items automatically.',
          'Build SOPs, wikis, and a full company knowledge base.',
          'AI-assisted project planning saves 5+ hours every week.'
        ],
        caption: 'AI TOOL #4 — NOTION',
        customImageSrc: bi[3] || ti[3],
        customImageObj: null
      },
      {
        layout: 'bullets',
        headline: '#5 Make.com **For Automation**',
        bullets: [
          'Connect 1,500+ apps without writing a single line of code.',
          'Automate lead generation, invoicing, and CRM workflows.',
          'Save 15+ hours per week with intelligent automation flows.'
        ],
        caption: 'AI TOOL #5 — MAKE.COM',
        customImageSrc: ti[2] || ti[0],
        customImageObj: null
      },
      {
        layout: 'bullets',
        headline: '#6 Midjourney **For Creative Visuals**',
        bullets: [
          'Generate photorealistic product mockups and ad creatives.',
          'Create unique brand visuals and campaign imagery at scale.',
          'Produce stunning thumbnails and social media graphics fast.'
        ],
        caption: 'AI TOOL #6 — MIDJOURNEY',
        customImageSrc: bi[0] || ti[4],
        customImageObj: null
      },
      {
        layout: 'bullets',
        headline: '#7 NaviGo AI **For Digital Growth**',
        bullets: [
          'AI-powered SEO, branding, and social media content — all in one.',
          'Automated carousel and ad copy generation for Instagram & LinkedIn.',
          'Book a free 15-min AI audit and scale your business today.'
        ],
        caption: 'AI TOOL #7 — NAVIGO',
        customImageSrc: bi[1] || ti[1],
        customImageObj: null
      },
      {
        layout: 'cta',
        headline: 'Which AI tool will you **start with today?**',
        customImageSrc: ti[ti.length - 1] || bi[bi.length - 1],
        customImageObj: null
      }
    ];
  }

  // Helper functions for 100% dynamic & semantic headline and bullet generations
  function generateDynamicHeadline(contentStr, defaultWord) {
    const words = contentStr.replace(/[^a-zA-Z0-9\s]/g, '').split(/\s+/).filter(w => w.length > 0);
    if (words.length < 3) {
      return `Focus on **${defaultWord}**`;
    }
    const count = Math.min(5, words.length);
    const headlineWords = words.slice(0, count);
    const formattedWords = headlineWords.map(w => {
      const cleanW = w.toLowerCase();
      return cleanW.charAt(0).toUpperCase() + cleanW.slice(1);
    });
    
    if (formattedWords.length > 2) {
      const lastTwo = formattedWords.slice(-2).join(' ');
      formattedWords.splice(-2, 2, `**${lastTwo}**`);
    } else {
      formattedWords[formattedWords.length - 1] = `**${formattedWords[formattedWords.length - 1]}**`;
    }
    return formattedWords.join(' ');
  }

  function extractBulletPoints(contentStr) {
    const parts = contentStr.split(/[.,;]+/).map(p => p.trim()).filter(p => p.length > 8);
    if (parts.length >= 2) {
      return parts.slice(0, 3);
    }
    const words = contentStr.split(/\s+/);
    if (words.length > 12) {
      const half = Math.floor(words.length / 2);
      return [
        words.slice(0, half).join(' ') + '.',
        words.slice(half).join(' ') + '.',
        'Enables high efficiency workflow execution.'
      ];
    }
    return [
      contentStr,
      'Seamlessly integrates with your active brand profile.',
      'Optimizes visual conversion and user engagement.'
    ];
  }

  // 2. Fallback: Intelligent general-purpose semantic copywriting (Content-aware flexible slide count builder!)
  const cleaned = text.replace(/https?:\/\/[^\s]+/g, '').trim();

  // Try split by paragraphs first to handle long content naturally
  let detailBlocks = [];
  const paragraphs = cleaned.split(/\n+/).map(p => p.trim()).filter(p => p.length > 15);
  const sentences = cleaned.split(/[.!?]+/).map(s => s.trim()).filter(s => s.length > 3);

  if (paragraphs.length >= 2) {
    detailBlocks = paragraphs;
  } else if (sentences.length >= 2) {
    detailBlocks = sentences;
  } else {
    detailBlocks = [cleaned || "Discover how this new shift scales your workflow today."];
  }

  const stopwords = ['the', 'and', 'for', 'with', 'this', 'that', 'from', 'your', 'about', 'launches', 'quietly', 'reportedly', 'just', 'also', 'only', 'very', 'most', 'more', 'less', 'than', 'they', 'their', 'them', 'have', 'been', 'will', 'were', 'some', 'what', 'which', 'when', 'then', 'into', 'onto', 'upon', 'over', 'under', 'says', 'said', 'even', 'many', 'much', 'such', 'each', 'both', 'launched', 'scores', 'writes', 'costs', 'handles', 'changes', 'makes', 'builds', 'takes', 'gives', 'shows', 'helps', 'allows', 'using', 'report', 'reports', 'better', 'faster', 'bigger', 'early', 'latest', 'percent', 'billion', 'million', 'according', 'without', 'already', 'new', 'now'];
  const words = cleaned.toLowerCase()
    .replace(/[^a-zA-Z\s]/g, '')
    .split(/\s+/)
    .filter(w => w.length > 3 && !stopwords.includes(w));

  const uniqueWords = [...new Set(words)];
  const primaryKeyword = uniqueWords[0] ? uniqueWords[0].toUpperCase() : 'AI SHIFT';
  const secondaryKeyword = uniqueWords[1] ? uniqueWords[1] : 'automation';

  // Slide 0: Cover (built from the very first block)
  const coverSourceText = detailBlocks[0];
  const coverHeadline = generateDynamicHeadline(coverSourceText, primaryKeyword);

  // Use the full 18-category image detection engine
  const imageTheme = detectImageTheme(t);
  const imgs = IMAGE_LIBRARY[imageTheme.key] || IMAGE_LIBRARY.abstract;
  const slidesList = [];

  slidesList.push({
    layout: 'cover',
    headline: coverHeadline,
    line1: primaryKeyword,
    line2: secondaryKeyword.toUpperCase(),
    coverStyle: 'studio',
    customImageSrc: imgs[0],
    customImageObj: null
  });

  // Middle slide count = targetCount minus cover and CTA
  const middleSlotCount = Math.max(1, targetCount - 2);

  // Expand detailBlocks to fill the requested count by repeating/cycling if needed
  let detailBlocksToUse = detailBlocks.slice(1);
  if (detailBlocksToUse.length === 0) {
    detailBlocksToUse = ["Discover how this new shift scales your workflow today."];
  }
  // Cycle content blocks to fill all requested middle slots
  const filledBlocks = [];
  for (let i = 0; i < middleSlotCount; i++) {
    filledBlocks.push(detailBlocksToUse[i % detailBlocksToUse.length]);
  }

  filledBlocks.forEach((blockText, idx) => {
    const isBullets = idx % 2 === 0;
    const slideHeadline = generateDynamicHeadline(blockText, primaryKeyword);
    const imgUrl = imgs[(idx + 1) % imgs.length];

    if (isBullets) {
      slidesList.push({
        layout: 'bullets',
        headline: slideHeadline,
        bullets: extractBulletPoints(blockText),
        caption: `${primaryKeyword} STRATEGY`,
        customImageSrc: imgUrl,
        customImageObj: null
      });
    } else {
      slidesList.push({
        layout: 'tweet',
        headline: slideHeadline,
        body: blockText,
        tweetName: state.brandName,
        tweetHandle: state.handle,
        tweetText: blockText.length > 140 ? blockText.substring(0, 137) + '...' : blockText,
        tweetEngagement: '1.4M Views · 11K Likes · 3.2K Retweets',
        customImageSrc: imgUrl,
        customImageObj: null
      });
    }
  });

  // Final CTA Slide
  slidesList.push({
    layout: 'cta',
    headline: `Ready to leverage **${secondaryKeyword}**?`,
    customImageSrc: imgs[imgs.length - 1],
    customImageObj: null
  });

  return slidesList;
}

// PREMIUM DRAFT OPENERS (Dynamic 5-slide and 3-slide story loaders)
async function loadDraftStory(storyIndex) {
  const overlay = document.getElementById('ai_loading_overlay');
  const title = document.getElementById('ai_loading_title');
  const status = document.getElementById('ai_loading_status');
  
  if (overlay) {
    overlay.style.display = 'flex';
    overlay.classList.add('active');
    overlay.setAttribute('aria-hidden', 'false');
    title.textContent = "Loading Draft Story...";
    status.textContent = "Retrieving saved creative pipeline...";
  }
  
  let data = [];
  if (storyIndex === 1) {
    // Claude limits deck (5 dynamic slides!)
    data = [
      {
        layout: 'cover',
        headline: 'Anthropic Quietly **Doubles Claude Limits** for Power Users',
        line1: 'ANTHROPIC PASSES',
        line2: 'LIMITS DOUBLED',
        coverStyle: 'studio',
        customImageSrc: 'https://images.unsplash.com/photo-1551434678-e076c223a692?w=1080&q=80',
        customImageObj: null
      },
      {
        layout: 'tweet',
        headline: 'Ramp AI Index Shows **Claude Taking the Lead**',
        body: "Ramp's AI Index reportedly shows Anthropic at 34.4% workplace adoption versus OpenAI at 32.3%, marking the first time Anthropic has taken the lead in active enterprise dev.",
        tweetName: 'NaviGo Tech Solutions',
        tweetHandle: '@navigotechsolutions',
        tweetText: 'We have significantly increased Claude usage limits. You can now build, debug, and run code with fewer interruptions.',
        tweetEngagement: '4.8M Views  ·  22K Likes · 8.1K Retweets',
        customImageSrc: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=1080&q=80',
        customImageObj: null
      },
      {
        layout: 'bullets',
        headline: 'Why Developers are **Switching to Claude**',
        bullets: [
          'Workflows run up to 4x longer without hitting usage caps.',
          'Deep context window manages large, multi-file codebases easily.',
          'Provides cleaner, higher-fidelity refactoring suggestions.'
        ],
        caption: 'DEVELOPER WORKFLOW RESULTS',
        customImageSrc: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1080&q=80',
        customImageObj: null
      },
      {
        layout: 'bullets',
        headline: 'Scale Coding Loops **Infinitely Today**',
        bullets: [
          'Perfect for large-scale automation and pipeline scaling.',
          'Agentic loops can execute deep, multi-file changes in a single session.',
          'Maximizes build speeds and minimizes development friction.'
        ],
        caption: 'NAVIGO AI PERFORMANCE ENGINE',
        customImageSrc: 'https://images.unsplash.com/photo-1607799279861-4dd421887fb3?w=1080&q=80',
        customImageObj: null
      },
      {
        layout: 'cta',
        headline: 'Are you coding with **Claude Code yet?**',
        customImageSrc: 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=1080&q=80',
        customImageObj: null
      }
    ];
  } else {
    // Kickoff launch deck (3 dynamic slides!)
    data = [
      {
        layout: 'cover',
        headline: 'Welcome to **NaviGo Carousel Studio** Launch',
        line1: 'NAVIGO DIGITAL',
        line2: 'MARKETING LAUNCH',
        coverStyle: 'kitchen',
        customImageSrc: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1080&q=80',
        customImageObj: null
      },
      {
        layout: 'bullets',
        headline: 'Double Your **Instagram Growth** Instantly',
        bullets: [
          'Convert long text or briefs into premium vertical carousels in one click.',
          'Harmonious dynamic niche presets custom-built for founders.',
          '100% dynamic pagination footers and brand stamp compasses.'
        ],
        caption: 'NAVIGO AI MARKETING DECK',
        customImageSrc: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1080&q=80',
        customImageObj: null
      },
      {
        layout: 'cta',
        headline: 'Are you ready to **automate your business?**',
        customImageSrc: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1080&q=80',
        customImageObj: null
      }
    ];
  }
  
  state.slides = data.map(s => ({ ...s, layers: [], activeLayerId: null }));
  rebuildSlideInterfaces();

  const loadPromises = state.slides.map((slide, index) => loadSlideImagePromise(slide, index));
  renderAllSlides(); // show shimmers while loading
  await Promise.all(loadPromises);
  state.theme = 'news';
  
  // Sync active theme buttons
  const themes = ['editorial', 'tech', 'emerald', 'news', 'custom'];
  themes.forEach(x => {
    const btn = document.getElementById(`theme_${x}`);
    if (btn) {
      btn.classList.remove('active');
      btn.setAttribute('aria-checked', 'false');
    }
  });
  const newsBtn = document.getElementById('theme_news');
  if (newsBtn) {
    newsBtn.classList.add('active');
    newsBtn.setAttribute('aria-checked', 'true');
  }

  renderAllSlides();
  
  if (overlay) {
    overlay.classList.remove('active');
    overlay.setAttribute('aria-hidden', 'true');
    setTimeout(() => {
      overlay.style.display = 'none';
    }, 400);
  }
}

// ==========================================
// AUTO-SAVE (localStorage)
// ==========================================

const STORAGE_KEY = 'navigo_carousel_draft_v2';

function saveToLocalStorage() {
  try {
    const payload = {
      theme: state.theme,
      customTheme: state.customTheme,
      brandName: state.brandName,
      handle: state.handle,
      channelDesc: state.channelDesc,
      ctaText: state.ctaText,
      slides: state.slides.map(s => ({
        layout: s.layout,
        headline: s.headline,
        line1: s.line1,
        line2: s.line2,
        coverStyle: s.coverStyle,
        body: s.body,
        tweetName: s.tweetName,
        tweetHandle: s.tweetHandle,
        tweetText: s.tweetText,
        tweetEngagement: s.tweetEngagement,
        bullets: s.bullets,
        caption: s.caption,
        customImageSrc: s.customImageSrc,
        // customImageObj is a DOM Image — not serializable, reloaded on restore
        layers: (s.layers || []).map(l => ({ ...l })),
        activeLayerId: s.activeLayerId || null
      }))
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (e) {
    // Storage full or unavailable — silently skip
  }
}

function loadFromLocalStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const payload = JSON.parse(raw);
    if (!payload || !Array.isArray(payload.slides) || payload.slides.length === 0) return false;
    state.theme = payload.theme || 'news';
    if (payload.customTheme) state.customTheme = payload.customTheme;
    state.brandName = payload.brandName || state.brandName;
    state.handle = payload.handle || state.handle;
    state.channelDesc = payload.channelDesc || state.channelDesc;
    state.ctaText = payload.ctaText || state.ctaText;
    state.slides = payload.slides.map(s => ({ ...s, customImageObj: null, layers: s.layers || [], activeLayerId: s.activeLayerId || null }));
    return true;
  } catch (e) {
    return false;
  }
}

// ==========================================
// PROJECT LIBRARY — multi-slot named save/load
// ==========================================

const PROJECTS_KEY = 'navigo_projects_v1';

function getProjects() {
  try { return JSON.parse(localStorage.getItem(PROJECTS_KEY) || '[]'); }
  catch { return []; }
}

function saveProject(name, notes) {
  if (!name || !name.trim()) return false;
  const projects = getProjects();
  const id = Date.now().toString();
  const payload = {
    theme: state.theme,
    customTheme: state.customTheme,
    brandName: state.brandName,
    handle: state.handle,
    channelDesc: state.channelDesc,
    ctaText: state.ctaText,
    slides: state.slides.map(s => ({
      layout: s.layout, headline: s.headline, line1: s.line1, line2: s.line2,
      coverStyle: s.coverStyle, body: s.body, tweetName: s.tweetName,
      tweetHandle: s.tweetHandle, tweetText: s.tweetText, tweetEngagement: s.tweetEngagement,
      bullets: s.bullets, caption: s.caption, customImageSrc: s.customImageSrc,
      imageCredit: s.imageCredit || null,
      layers: (s.layers || []).map(l => ({ ...l })),
      activeLayerId: s.activeLayerId || null
    }))
  };
  projects.unshift({
    id, name: name.trim(), notes: (notes || '').trim(),
    savedAt: new Date().toISOString(),
    slideCount: state.slides.length,
    theme: state.theme,
    topic: (state.slides[0]?.headline || '').replace(/\*\*/g, '').substring(0, 55),
    payload
  });
  try {
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
    renderProjectsList();
    return true;
  } catch (e) {
    return false;
  }
}

function loadProject(id) {
  const project = getProjects().find(p => p.id === id);
  if (!project) return;
  const p = project.payload;
  state.theme       = p.theme || 'news';
  if (p.customTheme)  state.customTheme = p.customTheme;
  state.brandName   = p.brandName   || state.brandName;
  state.handle      = p.handle      || state.handle;
  state.channelDesc = p.channelDesc || state.channelDesc;
  state.ctaText     = p.ctaText     || state.ctaText;
  state.slides = p.slides.map(s => ({ ...s, customImageObj: null, layers: s.layers || [], activeLayerId: s.activeLayerId || null }));

  // Sync theme button
  ['editorial','tech','emerald','news','custom'].forEach(t => {
    const b = document.getElementById(`theme_${t}`);
    if (b) { b.classList.remove('active'); b.setAttribute('aria-checked','false'); }
  });
  const tb = document.getElementById(`theme_${state.theme}`);
  if (tb) { tb.classList.add('active'); tb.setAttribute('aria-checked','true'); }

  rebuildSlideInterfaces();
  state.slides.forEach((slide, i) => loadCustomSlideImage(i, slide.customImageSrc));
  renderAllSlides();
  saveToLocalStorage();
  showToast(`"${project.name}" loaded`, '#00cc88');
}

function deleteProject(id) {
  const projects = getProjects().filter(p => p.id !== id);
  try { localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects)); } catch {}
  renderProjectsList();
}

// ── Project Preview Modal ──

let _projModalTargetId = null;

function openProjectPreviewModal(id) {
  const project = getProjects().find(p => p.id === id);
  if (!project) return;

  _projModalTargetId = id;

  const modal = document.getElementById('proj_preview_modal');
  if (!modal) return;

  // Title
  document.getElementById('proj_modal_name').textContent = project.name;

  // Meta chips
  const themeLabel = { news: 'News', editorial: 'Cream', tech: 'Blue', emerald: 'Noir', custom: 'Custom' }[project.theme] || project.theme;
  const themeIcon  = { news: 'newspaper', editorial: 'scroll', tech: 'microchip', emerald: 'leaf', custom: 'palette' }[project.theme] || 'film';
  const date = new Date(project.savedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  document.getElementById('proj_modal_meta').innerHTML = `
    <span class="proj-meta-chip blue"><i class="fa-solid fa-${themeIcon}"></i> ${themeLabel}</span>
    <span class="proj-meta-chip green"><i class="fa-solid fa-film"></i> ${project.slideCount} slide${project.slideCount !== 1 ? 's' : ''}</span>
    <span class="proj-meta-chip grey"><i class="fa-regular fa-calendar"></i> ${date}</span>`;

  // Notes
  const notesWrap = document.getElementById('proj_modal_notes_wrap');
  const notesEl   = document.getElementById('proj_modal_notes');
  if (project.notes) {
    notesEl.textContent = project.notes;
    notesWrap.style.display = 'flex';
  } else {
    notesWrap.style.display = 'none';
  }

  // Slide list from payload
  const slidesEl = document.getElementById('proj_modal_slides');
  const slides = project.payload?.slides || [];
  slidesEl.innerHTML = slides.map((s, i) => {
    const headline = (s.headline || '').replace(/\*\*/g, '').substring(0, 52);
    return `
      <div class="proj-slide-row">
        <span class="proj-slide-num">Slide ${i + 1}</span>
        <span class="proj-slide-layout">${s.layout}</span>
        <span class="proj-slide-headline">${headline || '—'}</span>
      </div>`;
  }).join('');

  // Warning if current canvas has content
  const warningEl = document.getElementById('proj_modal_warning');
  const hasContent = state.slides.some(s => s.headline || s.customImageSrc);
  if (hasContent) {
    document.getElementById('proj_modal_warning_text').textContent =
      `Your current ${state.slides.length}-slide carousel will be replaced. Save it first if needed.`;
    warningEl.style.display = 'flex';
  } else {
    warningEl.style.display = 'none';
  }

  modal.classList.add('active');
  modal.setAttribute('aria-hidden', 'false');
}

function closeProjectPreviewModal() {
  const modal = document.getElementById('proj_preview_modal');
  if (!modal) return;
  modal.classList.remove('active');
  modal.setAttribute('aria-hidden', 'true');
  _projModalTargetId = null;
}

// Wire modal buttons once DOM is ready
window.addEventListener('DOMContentLoaded', () => {
  const modal     = document.getElementById('proj_preview_modal');
  const closeBtn  = document.getElementById('proj_modal_close');
  const cancelBtn = document.getElementById('proj_modal_cancel');
  const loadBtn   = document.getElementById('proj_modal_load');

  if (closeBtn)  closeBtn.addEventListener('click',  closeProjectPreviewModal);
  if (cancelBtn) cancelBtn.addEventListener('click', closeProjectPreviewModal);
  if (modal)     modal.addEventListener('click', e => { if (e.target === modal) closeProjectPreviewModal(); });

  if (loadBtn) {
    loadBtn.addEventListener('click', () => {
      if (_projModalTargetId) {
        closeProjectPreviewModal();
        loadProject(_projModalTargetId);
      }
    });
  }

  window.addEventListener('keydown', e => {
    const projModal = document.getElementById('proj_preview_modal');
    if (e.key === 'Escape' && projModal?.classList.contains('active')) closeProjectPreviewModal();
    const zoomModal = document.getElementById('zoom_modal');
    if (e.key === 'Escape' && zoomModal?.classList.contains('active')) closeZoomModal();
  });

  // Zoom modal close
  const zoomModal    = document.getElementById('zoom_modal');
  const zoomCloseBtn = document.getElementById('zoom_modal_close');
  if (zoomCloseBtn) zoomCloseBtn.addEventListener('click', closeZoomModal);
  if (zoomModal)    zoomModal.addEventListener('click', e => { if (e.target === zoomModal) closeZoomModal(); });

  // Settings modal wiring
  const btnOpenSettings  = document.getElementById('btn_open_settings');
  const settingsModal    = document.getElementById('settings_modal');
  const closeSettingsBtn = document.getElementById('settings_modal_close');
  const cancelSettingsBtn = document.getElementById('settings_modal_cancel');
  const saveSettingsBtn   = document.getElementById('settings_modal_save');
  const inputDeepSeekKey  = document.getElementById('settings_deepseek_key');
  const inputUnsplashKey  = document.getElementById('settings_unsplash_key');

  if (btnOpenSettings) {
    btnOpenSettings.addEventListener('click', () => {
      if (inputDeepSeekKey) inputDeepSeekKey.value = DEEPSEEK_API_KEY;
      if (inputUnsplashKey) inputUnsplashKey.value = UNSPLASH_ACCESS_KEY;
      settingsModal.classList.add('active');
      settingsModal.setAttribute('aria-hidden', 'false');
    });
  }

  function closeSettingsModal() {
    if (settingsModal) {
      settingsModal.classList.remove('active');
      settingsModal.setAttribute('aria-hidden', 'true');
    }
  }

  if (closeSettingsBtn) closeSettingsBtn.addEventListener('click', closeSettingsModal);
  if (cancelSettingsBtn) cancelSettingsBtn.addEventListener('click', closeSettingsModal);
  if (settingsModal) settingsModal.addEventListener('click', e => { if (e.target === settingsModal) closeSettingsModal(); });

  if (saveSettingsBtn) {
    saveSettingsBtn.addEventListener('click', () => {
      const deepseekVal = inputDeepSeekKey ? inputDeepSeekKey.value.trim() : '';
      const unsplashVal = inputUnsplashKey ? inputUnsplashKey.value.trim() : '';

      DEEPSEEK_API_KEY = deepseekVal;
      UNSPLASH_ACCESS_KEY = unsplashVal;

      localStorage.setItem('DEEPSEEK_API_KEY', deepseekVal);
      localStorage.setItem('UNSPLASH_ACCESS_KEY', unsplashVal);

      closeSettingsModal();
      showToast('API Settings Saved!', '#00cc88');
    });
  }

  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && settingsModal?.classList.contains('active')) closeSettingsModal();
  });
});

function closeZoomModal() {
  const modal = document.getElementById('zoom_modal');
  if (!modal) return;
  modal.classList.remove('active');
  modal.setAttribute('aria-hidden', 'true');
}

function renderProjectsList() {
  const container = document.getElementById('user_projects_list');
  const divider   = document.getElementById('demo_drafts_divider');
  const badge     = document.getElementById('project_count_badge');
  if (!container) return;

  const projects = getProjects();
  badge.textContent = projects.length ? `${projects.length} saved` : '';
  divider.style.display = projects.length ? 'block' : 'none';

  if (!projects.length) {
    container.innerHTML = '<p style="font-size:11px; color:var(--text-secondary); margin:0 0 8px; opacity:0.6;">No saved projects yet. Generate a carousel and click Save Project.</p>';
    return;
  }

  container.innerHTML = projects.map(proj => {
    const date  = new Date(proj.savedAt);
    const label = date.toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' });
    const themeIcon = { news:'newspaper', editorial:'scroll', tech:'microchip', emerald:'leaf', custom:'palette' }[proj.theme] || 'film';
    const notesSnippet = proj.notes ? `<span class="proj-notes" title="${proj.notes}">${proj.notes.substring(0,40)}${proj.notes.length>40?'…':''}</span>` : '';
    return `
      <div class="pipeline-item proj-item" data-id="${proj.id}">
        <div class="item-meta" style="flex:1; min-width:0;">
          <span class="item-num"><i class="fa-solid fa-${themeIcon}" style="margin-right:4px;"></i>${proj.slideCount} slides</span>
          <span class="item-title" title="${proj.topic}">${proj.name}</span>
          ${notesSnippet}
          <span class="item-date">${label}</span>
        </div>
        <div style="display:flex; gap:5px; flex-shrink:0;">
          <button class="download-btn btn-secondary proj-load-btn" data-id="${proj.id}" style="padding:5px 10px; font-size:10px;" title="Load project">
            <i class="fa-solid fa-folder-open"></i> Open
          </button>
          <button class="download-btn btn-secondary proj-del-btn" data-id="${proj.id}" style="padding:5px 8px; font-size:10px; color:#ff4757; border-color:rgba(255,71,87,0.2);" title="Delete project">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>`;
  }).join('');

  // Attach events
  container.querySelectorAll('.proj-load-btn').forEach(btn => {
    btn.addEventListener('click', () => openProjectPreviewModal(btn.dataset.id));
  });
  container.querySelectorAll('.proj-del-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const proj = getProjects().find(p => p.id === btn.dataset.id);
      if (proj && confirm(`Delete "${proj.name}"?`)) deleteProject(btn.dataset.id);
    });
  });
}

// ==========================================
// TOAST NOTIFICATION
// ==========================================

let toastTimer = null;
function showToast(message, color = '#1e90ff') {
  const toast = document.getElementById('toast_notification');
  const text = document.getElementById('toast_text');
  const icon = toast?.querySelector('i');
  if (!toast || !text) return;
  text.textContent = message;
  if (icon) icon.style.color = color;
  toast.style.opacity = '1';
  toast.style.transform = 'translateX(-50%) translateY(0)';
  toast.style.pointerEvents = 'auto';
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(20px)';
    toast.style.pointerEvents = 'none';
  }, 2800);
}

// ==========================================
// DUPLICATE SLIDE
// ==========================================

function duplicateSlide(index) {
  const original = state.slides[index];
  if (!original) return;
  const clone = JSON.parse(JSON.stringify({ ...original, customImageObj: null }));
  // Re-create the Image object from src so it renders immediately
  if (original.customImageObj) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      clone.customImageObj = img;
      renderAllSlides();
    };
    img.src = original.customImageSrc || '';
  }
  state.slides.splice(index + 1, 0, clone);
  rebuildSlideInterfaces();
  renderAllSlides();
  showToast(`Slide ${index + 1} duplicated`);
}

// ==========================================
// EVENT BINDINGS
// ==========================================

function bindEvents() {
  // Save Project form wiring — done here (sync, no await) so it's always ready
  const _spOpen   = document.getElementById('btn_save_project_open');
  const _spForm   = document.getElementById('save_project_form');
  const _spName   = document.getElementById('save_project_name');
  const _spNotes  = document.getElementById('save_project_notes');
  const _spSave   = document.getElementById('btn_save_project_confirm');
  const _spCancel = document.getElementById('btn_save_project_cancel');
  if (_spOpen && _spForm) {
    _spOpen.addEventListener('click', () => {
      const opening = _spForm.style.display !== 'flex';
      _spForm.style.display = opening ? 'flex' : 'none';
      if (opening && _spName) {
        if (!_spName.value.trim()) {
          _spName.value = (state.slides[0]?.headline || '').replace(/\*\*/g, '').substring(0, 50);
        }
        setTimeout(() => _spName.focus(), 50);
      }
    });
    if (_spCancel) _spCancel.addEventListener('click', () => { _spForm.style.display = 'none'; });
    if (_spSave) _spSave.addEventListener('click', () => {
      const name = _spName?.value.trim();
      if (!name) { if (_spName) { _spName.style.borderColor = '#ff4757'; setTimeout(() => { _spName.style.borderColor = ''; }, 1000); } return; }
      if (saveProject(name, _spNotes?.value || '')) {
        showToast(`Project "${name}" saved`, '#00cc88');
        _spForm.style.display = 'none';
        if (_spName)  _spName.value  = '';
        if (_spNotes) _spNotes.value = '';
      } else {
        showToast('Save failed — storage may be full', '#ff4757');
      }
    });
    if (_spName) _spName.addEventListener('keydown', e => { if (e.key === 'Enter' && _spSave) _spSave.click(); });
  }

  const themes = ['editorial', 'tech', 'emerald', 'news', 'custom'];

  // Theme selector buttons
  themes.forEach(theme => {
    const btn = document.getElementById(`theme_${theme}`);
    if (!btn) return;
    btn.addEventListener('click', () => {
      themes.forEach(t => {
        const b = document.getElementById(`theme_${t}`);
        if (b) { b.classList.remove('active'); b.setAttribute('aria-checked', 'false'); }
      });
      btn.classList.add('active');
      btn.setAttribute('aria-checked', 'true');
      state.theme = theme;
      syncCustomThemeInputs();
      renderAllSlides();
      renderSinglePost();
    });
  });

  // Pipeline source tabs (visual state only)
  ['tab_script', 'tab_xpost', 'tab_brief'].forEach(tabId => {
    const tab = document.getElementById(tabId);
    if (!tab) return;
    tab.addEventListener('click', () => {
      ['tab_script', 'tab_xpost', 'tab_brief'].forEach(id => {
        const t = document.getElementById(id);
        if (t) { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); }
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
    });
  });

  // Brand workspace switcher — loads a full brand profile preset
  const workspaceSelect = document.getElementById('brandWorkspace');
  if (workspaceSelect) {
    workspaceSelect.addEventListener('change', (e) => {
      const profile = brandProfiles[e.target.value];
      if (!profile) return;
      state.brandName = profile.brandName;
      state.handle = profile.handle;
      state.channelDesc = profile.channelDesc;
      state.ctaText = profile.ctaText;
      state.theme = profile.theme;
      syncBrandFormInputs();
      themes.forEach(t => {
        const b = document.getElementById(`theme_${t}`);
        if (b) { b.classList.remove('active'); b.setAttribute('aria-checked', 'false'); }
      });
      const activeThemeBtn = document.getElementById(`theme_${state.theme}`);
      if (activeThemeBtn) { activeThemeBtn.classList.add('active'); activeThemeBtn.setAttribute('aria-checked', 'true'); }
      renderAllSlides();
    });
  }

  // Brand profile text inputs
  const brandNameEl = document.getElementById('brandName');
  if (brandNameEl) {
    brandNameEl.value = state.brandName;
    brandNameEl.addEventListener('input', (e) => { state.brandName = e.target.value; renderAllSlides(); });
  }

  const handleEl = document.getElementById('handle');
  if (handleEl) {
    handleEl.value = state.handle;
    handleEl.addEventListener('input', (e) => { state.handle = e.target.value; renderAllSlides(); });
  }

  const channelDescEl = document.getElementById('channelDesc');
  if (channelDescEl) {
    channelDescEl.value = state.channelDesc;
    channelDescEl.addEventListener('input', (e) => { state.channelDesc = e.target.value; renderAllSlides(); });
  }

  const ctaTextEl = document.getElementById('ctaText');
  if (ctaTextEl) {
    ctaTextEl.value = state.ctaText;
    ctaTextEl.addEventListener('input', (e) => { state.ctaText = e.target.value; renderAllSlides(); });
  }

  // Live image-theme preview — updates label as user types, bar is always visible
  const pipelineTextarea = document.getElementById('pipelineInput');
  const themeLabel = document.getElementById('pipeline_theme_label');
  if (pipelineTextarea && themeLabel) {
    pipelineTextarea.addEventListener('input', () => {
      const val = pipelineTextarea.value.trim();
      if (val.length > 4) {
        const detected = detectImageTheme(val.toLowerCase());
        themeLabel.textContent = detected.label;
        themeLabel.style.color = '#ffffff';
        themeLabel.style.opacity = '0.9';
      } else {
        themeLabel.textContent = 'Type a topic to detect...';
        themeLabel.style.color = 'rgba(255,255,255,0.55)';
        themeLabel.style.opacity = '1';
      }
    });
  }

  // AI pipeline generate button
  const generateBtn = document.getElementById('btn_generate_pipeline');
  if (generateBtn) {
    generateBtn.addEventListener('click', () => {
      const input = document.getElementById('pipelineInput');
      const text = input ? input.value.trim() : '';
      if (!text) return;
      triggerAIPipeline(text);
    });
  }

  // Download full deck as compiled PNG ZIP (with individual download fallback)
  const downloadDeckBtn = document.getElementById('btn_download_deck');
  if (downloadDeckBtn) {
    downloadDeckBtn.addEventListener('click', async () => {
      if (typeof JSZip === 'undefined') {
        showToast('ZIP library is still loading, please wait...', '#ff9800');
        return;
      }
      
      const zip = new JSZip();
      const folderName = `${state.brandName.toLowerCase().replace(/\s+/g, '_')}_carousel_deck`;
      const folder = zip.folder(folderName);

      showToast('Generating PNG ZIP package...', '#1e90ff');

      try {
        const promises = state.slides.map((slide, index) => {
          const canvas = document.getElementById(`canvas_s_${index}`);
          if (!canvas) return Promise.resolve();

          return new Promise((resolve) => {
            canvas.toBlob((blob) => {
              if (blob) {
                folder.file(`slide_${index + 1}.png`, blob);
              }
              resolve();
            }, 'image/png');
          });
        });

        await Promise.all(promises);

        const content = await zip.generateAsync({ type: 'blob' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(content);
        link.download = `${folderName}.zip`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast('ZIP downloaded successfully!', '#00cc88');
      } catch (err) {
        console.error('ZIP generation failed:', err);
        showToast('ZIP failed. Downloading files individually...', '#ff4757');
        // Fallback to individual sequential downloads
        state.slides.forEach((slide, index) => {
          setTimeout(() => {
            downloadCanvas(`canvas_s_${index}`, `${state.brandName.toLowerCase().replace(/\s+/g, '_')}_slide${index + 1}.png`);
          }, index * 350);
        });
      }
    });
  }

  // Download full deck as LinkedIn PDF
  const downloadPdfBtn = document.getElementById('btn_download_pdf');
  if (downloadPdfBtn) {
    downloadPdfBtn.addEventListener('click', () => {
      downloadFullDeckAsPDF();
    });
  }

  // Save current design template draft
  const saveTemplateBtn = document.getElementById('btn_save_template');
  if (saveTemplateBtn) {
    saveTemplateBtn.addEventListener('click', () => {
      exportTemplateJSON();
    });
  }

  // Load design template draft
  const loadTemplateBtn = document.getElementById('btn_load_template');
  if (loadTemplateBtn) {
    loadTemplateBtn.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        importTemplateJSON(file);
        // Reset file input value so same file can be loaded again if desired
        e.target.value = '';
      }
    });
  }

  // Ctrl+Enter to generate from pipeline input
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      const input = document.getElementById('pipelineInput');
      const text = input ? input.value.trim() : '';
      if (text) triggerAIPipeline(text);
    }
  });

  // Reset defaults
  const resetBtn = document.getElementById('btn_reset_defaults');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      const profile = brandProfiles['navigo'];
      state.brandName = profile.brandName;
      state.handle = profile.handle;
      state.channelDesc = profile.channelDesc;
      state.ctaText = profile.ctaText;
      state.theme = 'news';
      const workspaceEl = document.getElementById('brandWorkspace');
      if (workspaceEl) workspaceEl.value = 'navigo';
      syncBrandFormInputs();
      themes.forEach(t => {
        const b = document.getElementById(`theme_${t}`);
        if (b) { b.classList.remove('active'); b.setAttribute('aria-checked', 'false'); }
      });
      const newsBtn = document.getElementById('theme_news');
      if (newsBtn) { newsBtn.classList.add('active'); newsBtn.setAttribute('aria-checked', 'true'); }
      renderAllSlides();
    });
  }

  // Custom theme customizer event bindings
  const bindCustomThemeField = (colorId, textId, stateKey) => {
    const colorEl = document.getElementById(colorId);
    const textEl = document.getElementById(textId);
    if (colorEl && textEl) {
      colorEl.addEventListener('input', (e) => {
        textEl.value = e.target.value;
        state.customTheme[stateKey] = e.target.value;
        saveToLocalStorage();
        renderAllSlides();
        renderSinglePost();
      });
      textEl.addEventListener('input', (e) => {
        let val = e.target.value.trim();
        if (val.match(/^#[0-9A-Fa-f]{6}$/)) {
          colorEl.value = val;
          state.customTheme[stateKey] = val;
          saveToLocalStorage();
          renderAllSlides();
          renderSinglePost();
        }
      });
    }
  };

  bindCustomThemeField('custom_color_bg', 'custom_text_bg', 'colorBg');
  bindCustomThemeField('custom_color_bg2', 'custom_text_bg2', 'colorBg2');
  bindCustomThemeField('custom_color_accent', 'custom_text_accent', 'colorAccent');
  bindCustomThemeField('custom_color_text', 'custom_text_text', 'colorText');
  bindCustomThemeField('custom_color_text2', 'custom_text_text2', 'colorText2');

  const selectBg = document.getElementById('custom_bg_type');
  if (selectBg) {
    selectBg.addEventListener('change', (e) => {
      state.customTheme.bgType = e.target.value;
      saveToLocalStorage();
      renderAllSlides();
      renderSinglePost();
    });
  }

  const selectFont = document.getElementById('custom_font_header');
  if (selectFont) {
    selectFont.addEventListener('change', (e) => {
      state.customTheme.fontHeader = e.target.value;
      saveToLocalStorage();
      renderAllSlides();
      renderSinglePost();
    });
  }

  const selectOverlay = document.getElementById('custom_style_overlay');
  if (selectOverlay) {
    selectOverlay.addEventListener('change', (e) => {
      state.customTheme.styleOverlay = e.target.value;
      saveToLocalStorage();
      renderAllSlides();
      renderSinglePost();
    });
  }
}

// Sync brand form input fields from current state
function syncBrandFormInputs() {
  const el = (id) => document.getElementById(id);
  if (el('brandName')) el('brandName').value = state.brandName;
  if (el('handle')) el('handle').value = state.handle;
  if (el('channelDesc')) el('channelDesc').value = state.channelDesc;
  if (el('ctaText')) el('ctaText').value = state.ctaText;
  syncCustomThemeInputs();
}

// Synchronize all Custom Theme Settings inputs and pickers with current state values
function syncCustomThemeInputs() {
  const ct = state.customTheme;
  const el = (id) => document.getElementById(id);
  if (!el('custom_theme_panel')) return;

  // Toggle customizer visibility based on active theme
  if (state.theme === 'custom') {
    el('custom_theme_panel').style.display = 'block';
  } else {
    el('custom_theme_panel').style.display = 'none';
  }

  // Populate drop-down values
  if (el('custom_bg_type')) el('custom_bg_type').value = ct.bgType;
  if (el('custom_font_header')) el('custom_font_header').value = ct.fontHeader;
  if (el('custom_style_overlay')) el('custom_style_overlay').value = ct.styleOverlay;

  // Sync color pickers and text fields
  if (el('custom_color_bg')) el('custom_color_bg').value = ct.colorBg;
  if (el('custom_text_bg')) el('custom_text_bg').value = ct.colorBg;

  if (el('custom_color_bg2')) el('custom_color_bg2').value = ct.colorBg2;
  if (el('custom_text_bg2')) el('custom_text_bg2').value = ct.colorBg2;

  if (el('custom_color_accent')) el('custom_color_accent').value = ct.colorAccent;
  if (el('custom_text_accent')) el('custom_text_accent').value = ct.colorAccent;

  if (el('custom_color_text')) el('custom_color_text').value = ct.colorText;
  if (el('custom_text_text')) el('custom_text_text').value = ct.colorText;

  if (el('custom_color_text2')) el('custom_color_text2').value = ct.colorText2;
  if (el('custom_text_text2')) el('custom_text_text2').value = ct.colorText2;
}

// ==========================================
// LINKEDIN PDF COMPILER & TEMPLATE ENGINE
// ==========================================

// Compiles and downloads a multi-page LinkedIn-ready PDF from canvas frames
function downloadFullDeckAsPDF() {
  if (!window.jspdf) {
    showToast('Error: jsPDF library is not loaded yet.', '#ff4757');
    return;
  }

  showToast('Compiling LinkedIn PDF deck...', '#1e90ff');

  try {
    const { jsPDF } = window.jspdf;
    
    // Create new PDF: Portrait ('p'), Points ('pt'), size matching slide bounds exactly
    const doc = new jsPDF({
      orientation: 'p',
      unit: 'pt',
      format: [CANVAS_WIDTH, CANVAS_HEIGHT]
    });

    state.slides.forEach((slide, index) => {
      const canvas = document.getElementById(`canvas_s_${index}`);
      if (!canvas) return;

      if (index > 0) {
        doc.addPage([CANVAS_WIDTH, CANVAS_HEIGHT], 'p');
      }

      // Extract high-quality PNG content
      const imgData = canvas.toDataURL('image/png', 1.0);
      
      // Paint exactly to page boundary
      doc.addImage(imgData, 'PNG', 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT, undefined, 'FAST');
    });

    // Save output file matching branding name
    const fileName = `${state.brandName.toLowerCase().replace(/\s+/g, '_')}_carousel_deck.pdf`;
    doc.save(fileName);
    
    showToast('PDF downloaded successfully!', '#00cc88');
  } catch (err) {
    console.error(err);
    showToast(`PDF Export failed: ${err.message || 'unknown error'}`, '#ff4757');
  }
}

// Exports active design properties and slide lists as local JSON schema
function exportTemplateJSON() {
  try {
    const data = {
      version: '1.0.0',
      theme: state.theme,
      customTheme: state.customTheme,
      brandName: state.brandName,
      handle: state.handle,
      channelDesc: state.channelDesc,
      ctaText: state.ctaText,
      slides: state.slides.map(s => {
        const copy = { ...s };
        // Delete loaded HTMLImageElement object to prevent circular serialization failures
        delete copy.customImageObj;
        return copy;
      })
    };

    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `${state.brandName.toLowerCase().replace(/\s+/g, '_')}_template_draft.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast('Design draft template saved!', '#00cc88');
  } catch (err) {
    console.error(err);
    showToast(`Save Draft failed: ${err.message || 'unknown error'}`, '#ff4757');
  }
}

// Imports a serialized draft schema and fully restores canvas drawing pipelines
function importTemplateJSON(file) {
  if (!file) return;
  
  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      const data = JSON.parse(e.target.result);
      
      if (!data.slides || !Array.isArray(data.slides)) {
        throw new Error("Invalid draft template structure: missing slides.");
      }

      showToast('Restoring design draft...', '#1e90ff');

      // Update state settings
      if (data.theme) state.theme = data.theme;
      if (data.customTheme) state.customTheme = data.customTheme;
      if (data.brandName) state.brandName = data.brandName;
      if (data.handle) state.handle = data.handle;
      if (data.channelDesc) state.channelDesc = data.channelDesc;
      if (data.ctaText) state.ctaText = data.ctaText;

      // Map slide content and strip old image references + reset layers for clean start
      state.slides = data.slides.map(s => ({
        ...s,
        customImageObj: null,
        layers: [],
        activeLayerId: null
      }));

      // Synchronize input fields
      syncBrandFormInputs();

      // Synchronize active themes buttons
      const themes = ['editorial', 'tech', 'emerald', 'news', 'custom'];
      themes.forEach(t => {
        const b = document.getElementById(`theme_${t}`);
        if (b) { b.classList.remove('active'); b.setAttribute('aria-checked', 'false'); }
      });
      const activeThemeBtn = document.getElementById(`theme_${state.theme}`);
      if (activeThemeBtn) { activeThemeBtn.classList.add('active'); activeThemeBtn.setAttribute('aria-checked', 'true'); }

      // Rebuild sidebars & canvases DOM interfaces
      rebuildSlideInterfaces();

      // Preload custom images (with automatic fallback on error)
      const loadPromises = state.slides.map((slide, index) => loadSlideImagePromise(slide, index));
      renderAllSlides(); // show shimmers while loading
      await Promise.all(loadPromises);
      renderAllSlides();

      showToast('Design draft loaded successfully!', '#00cc88');
    } catch (err) {
      console.error(err);
      showToast(`Draft load failed: ${err.message || 'invalid JSON'}`, '#ff4757');
    }
  };
  reader.readAsText(file);
}

// Cover slide steam particle animation
function drawSteamParticles(ctx) {
  state.animation.particles.forEach(p => {
    ctx.save();
    ctx.globalAlpha = p.opacity;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

function toggleCoverAnimation() {
  if (state.animation.isAnimating) {
    state.animation.isAnimating = false;
    if (state.animation.frameId) cancelAnimationFrame(state.animation.frameId);
    state.animation.frameId = null;
    const icon = document.getElementById('cover_play_icon');
    if (icon) { icon.className = 'fa-solid fa-play'; }
  } else {
    state.animation.isAnimating = true;
    if (state.animation.particles.length === 0) {
      for (let i = 0; i < 18; i++) {
        state.animation.particles.push({
          x: 200 + Math.random() * 300,
          y: CANVAS_HEIGHT * 0.45 + Math.random() * 80,
          r: 2 + Math.random() * 4,
          vy: -(0.4 + Math.random() * 0.8),
          vx: (Math.random() - 0.5) * 0.4,
          opacity: 0.1 + Math.random() * 0.25
        });
      }
    }
    const icon = document.getElementById('cover_play_icon');
    if (icon) { icon.className = 'fa-solid fa-pause'; }

    const tick = () => {
      state.animation.particles.forEach(p => {
        p.y += p.vy;
        p.x += p.vx;
        p.opacity -= 0.0015;
        if (p.opacity <= 0 || p.y < CANVAS_HEIGHT * 0.25) {
          p.x = 200 + Math.random() * 300;
          p.y = CANVAS_HEIGHT * 0.45 + Math.random() * 80;
          p.opacity = 0.1 + Math.random() * 0.2;
        }
      });
      drawSlide(0);
      if (state.animation.isAnimating) {
        state.animation.frameId = requestAnimationFrame(tick);
      }
    };
    state.animation.frameId = requestAnimationFrame(tick);
  }
}

// Bind to window to allow HTML button trigger
window.loadDraftStory = loadDraftStory;

// ==========================================
// SINGLE POST CREATOR
// ==========================================

const SP_SIZES = {
  portrait: { w: 1080, h: 1350, ar: '4/5',  label: '1080 × 1350 · Portrait' },
  reel:     { w: 1080, h: 1920, ar: '9/16', label: '1080 × 1920 · Reel / Story' },
  square:   { w: 1080, h: 1080, ar: '1/1',  label: '1080 × 1080 · Square' }
};

const SP_STATE = {
  size: 'portrait',
  layout: 'bold',
  imageObj: null,
  imageSrc: '',
  imageMode: 'background',
  layers: [],
  activeLayerId: null,
  activePlatform: 'instagram',
  captionTone: 'viral'
};

// ── Layer factory ──
function createLayer(opts = {}) {
  return Object.assign({
    id: 'l_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    text: 'New Text',
    subtext: '',
    x: 80,           // left edge in canvas coords (0..1080)
    y: 780,          // baseline Y of first line
    maxWidth: 920,
    fontFamily: 'Montserrat',
    fontSize: 64,
    bold: true,
    italic: false,
    color: '#ffffff',
    align: 'center',
    opacity: 1,
    letterSpacing: 0,
    strokeEnabled: false,
    strokeColor: '#000000',
    strokeWidth: 4,
    textBgEnabled: false,
    textBgColor: '#000000',
    textBgOpacity: 0.5,
  }, opts);
}

function getActiveLayer() {
  return SP_STATE.layers.find(l => l.id === SP_STATE.activeLayerId)
    || SP_STATE.layers[0]
    || null;
}

function setActiveLayer(id) {
  SP_STATE.activeLayerId = id;
  syncSidebarToLayer(getActiveLayer());
  renderLayersList();
}

function syncSidebarToLayer(layer) {
  if (!layer) return;

  const ff = document.getElementById('sp_font_family');
  if (ff) ff.value = layer.fontFamily;

  const fs = document.getElementById('sp_font_size');
  const fsv = document.getElementById('sp_font_size_val');
  if (fs) { fs.value = layer.fontSize; if (fsv) fsv.textContent = layer.fontSize + 'px'; }

  const boldBtn   = document.getElementById('sp_btn_bold');
  const italicBtn = document.getElementById('sp_btn_italic');
  if (boldBtn)   boldBtn.classList.toggle('active', layer.bold);
  if (italicBtn) italicBtn.classList.toggle('active', layer.italic);

  const tcEl = document.getElementById('sp_text_color');
  if (tcEl) tcEl.value = layer.color.length === 7 ? layer.color : '#ffffff';

  const opEl = document.getElementById('sp_opacity');
  const opVal = document.getElementById('sp_opacity_val');
  if (opEl) { const pct = Math.round(layer.opacity * 100); opEl.value = pct; if (opVal) opVal.textContent = pct + '%'; }

  const lsEl = document.getElementById('sp_letter_spacing');
  const lsVal = document.getElementById('sp_ls_val');
  if (lsEl) { lsEl.value = layer.letterSpacing; if (lsVal) lsVal.textContent = layer.letterSpacing + 'px'; }

  document.querySelectorAll('#sp_align_picker .sp-align-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.align === layer.align);
  });

  const stEn   = document.getElementById('sp_stroke_enable');
  const stCtrl = document.getElementById('sp_stroke_controls');
  if (stEn) { stEn.checked = layer.strokeEnabled; if (stCtrl) stCtrl.classList.toggle('visible', layer.strokeEnabled); }
  const stCol = document.getElementById('sp_stroke_color');
  if (stCol) stCol.value = layer.strokeColor;
  const stW  = document.getElementById('sp_stroke_width');
  const stWv = document.getElementById('sp_stroke_width_val');
  if (stW) { stW.value = layer.strokeWidth; if (stWv) stWv.textContent = layer.strokeWidth + 'px'; }

  const tbgEn   = document.getElementById('sp_textbg_enable');
  const tbgCtrl = document.getElementById('sp_textbg_controls');
  if (tbgEn) { tbgEn.checked = layer.textBgEnabled; if (tbgCtrl) tbgCtrl.classList.toggle('visible', layer.textBgEnabled); }
  const tbgCol = document.getElementById('sp_textbg_color');
  if (tbgCol) tbgCol.value = layer.textBgColor;
  const tbgOp  = document.getElementById('sp_textbg_opacity');
  const tbgOpv = document.getElementById('sp_textbg_opacity_val');
  if (tbgOp) { const pct = Math.round(layer.textBgOpacity * 100); tbgOp.value = pct; if (tbgOpv) tbgOpv.textContent = pct + '%'; }

  const hlEl = document.getElementById('sp_headline');
  if (hlEl) hlEl.value = layer.text;
  const bdEl = document.getElementById('sp_body');
  if (bdEl) bdEl.value = layer.subtext || '';
}

function renderLayersList() {
  const list = document.getElementById('sp_layers_list');
  if (!list) return;
  list.innerHTML = '';

  SP_STATE.layers.forEach((layer, idx) => {
    const item = document.createElement('div');
    item.className = 'sp-layer-item' + (layer.id === SP_STATE.activeLayerId ? ' active' : '');

    const icon = document.createElement('span');
    icon.className = 'sp-layer-icon';
    icon.textContent = 'T';

    const label = document.createElement('span');
    label.className = 'sp-layer-label';
    const preview = layer.text.replace(/\*\*/g, '').substring(0, 26);
    label.textContent = preview + (layer.text.length > 26 ? '…' : '');

    const delBtn = document.createElement('button');
    delBtn.className = 'sp-layer-del';
    delBtn.innerHTML = '<i class="fa-solid fa-xmark"></i>';
    delBtn.title = 'Delete layer';
    delBtn.addEventListener('click', e => {
      e.stopPropagation();
      if (SP_STATE.layers.length <= 1) { showToast('Need at least one layer', '#ff4757'); return; }
      SP_STATE.layers = SP_STATE.layers.filter(l => l.id !== layer.id);
      if (SP_STATE.activeLayerId === layer.id) {
        SP_STATE.activeLayerId = SP_STATE.layers[0].id;
        syncSidebarToLayer(getActiveLayer());
      }
      renderLayersList();
      renderSinglePost();
    });

    item.appendChild(icon);
    item.appendChild(label);
    item.appendChild(delBtn);
    item.addEventListener('click', () => { setActiveLayer(layer.id); renderSinglePost(); });
    list.appendChild(item);
  });
}

// Measure wrapped line count without drawing (static, usable outside renderSinglePost)
function measureLinesStatic(ctx, text, font, maxWidth) {
  ctx.save();
  ctx.font = font;
  const words = text.replace(/\*\*/g, '').split(' ');
  let lw = 0, count = 1;
  words.forEach(w => {
    const ww = ctx.measureText(w + ' ').width;
    if (lw + ww > maxWidth && lw > 0) { count++; lw = ww; } else { lw += ww; }
  });
  ctx.restore();
  return count;
}

// Draw one text layer onto canvas
function drawTextLayer(ctx, layer, W, H) {
  if (!layer.text) return;
  const accent  = getAccentColor();
  const hlW     = layer.bold   ? '800' : '500';
  const hlI     = layer.italic ? 'italic ' : '';
  const font    = `${hlI}${hlW} ${layer.fontSize}px "${layer.fontFamily}", sans-serif`;
  const lh      = Math.round(layer.fontSize * 1.22);
  const bdSize  = Math.round(layer.fontSize * 0.42);
  const bdFont  = `${hlI}500 ${bdSize}px "${layer.fontFamily}", sans-serif`;
  const blh     = Math.round(bdSize * 1.55);
  const textOpts = {
    stroke: layer.strokeEnabled ? { color: layer.strokeColor, width: layer.strokeWidth } : null,
    letterSpacing: layer.letterSpacing !== 0 ? layer.letterSpacing : null
  };

  // anchor X inside drawHighlightedText depends on align
  const anchorX = layer.align === 'center' ? layer.x + layer.maxWidth / 2
                : layer.align === 'right'  ? layer.x + layer.maxWidth
                : layer.x;

  ctx.save();
  ctx.globalAlpha = layer.opacity;

  // Text background box
  if (layer.textBgEnabled) {
    const hlLines = measureLinesStatic(ctx, layer.text, font, layer.maxWidth);
    const bdLines = layer.subtext ? measureLinesStatic(ctx, layer.subtext, bdFont, layer.maxWidth) : 0;
    const totalH  = hlLines * lh + (bdLines > 0 ? bdLines * blh + 18 : 0);
    const hex = layer.textBgColor;
    const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
    ctx.fillStyle = `rgba(${r},${g},${b},${layer.textBgOpacity})`;
    
    // Dynamic padding and border radius support
    const padX = layer.textBgPaddingX !== undefined ? layer.textBgPaddingX : 18;
    const padY = layer.textBgPaddingY !== undefined ? layer.textBgPaddingY : 14;
    const radius = layer.textBgBorderRadius !== undefined ? layer.textBgBorderRadius : 10;
    
    ctx.beginPath();
    ctx.roundRect(layer.x - padX, layer.y - layer.fontSize + 6 - padY, layer.maxWidth + padX * 2, totalH + padY * 2, radius);
    ctx.fill();
  }

  // Headline
  const lc = drawHighlightedText(ctx, layer.text, anchorX, layer.y, font, layer.color, accent, layer.maxWidth, lh, layer.align, textOpts);

  // Subtext (body)
  if (layer.subtext) {
    ctx.font      = bdFont;
    ctx.textAlign = layer.align;
    ctx.fillStyle = layer.color + 'b0';
    wrapText(ctx, layer.subtext, anchorX, layer.y + lc * lh + 22, layer.maxWidth, blh, textOpts);
  }

  ctx.restore();
}

// ── Interaction state ──
// SP_DRAG.type: 'move' | 'resize'
let SP_DRAG        = null;
let SP_DEL_BTN_POS = null; // { layerId, x, y } canvas coords — updated each render

// Returns canvas-space bounding box for a layer (canvas param optional, defaults to sp_canvas)
function getLayerBounds(layer, canvasEl) {
  const canvas = canvasEl || document.getElementById('sp_canvas');
  if (!canvas) return null;
  const ctx   = canvas.getContext('2d');
  const hlW   = layer.bold   ? '800' : '500';
  const hlI   = layer.italic ? 'italic ' : '';
  const font  = `${hlI}${hlW} ${layer.fontSize}px "${layer.fontFamily}", sans-serif`;
  const bdSz  = Math.round(layer.fontSize * 0.42);
  const bdFnt = `${hlI}500 ${bdSz}px "${layer.fontFamily}", sans-serif`;
  const lh    = Math.round(layer.fontSize * 1.22);
  const blh   = Math.round(bdSz * 1.55);
  const hlL   = measureLinesStatic(ctx, layer.text || ' ', font, layer.maxWidth);
  const bdL   = layer.subtext ? measureLinesStatic(ctx, layer.subtext, bdFnt, layer.maxWidth) : 0;
  const h     = hlL * lh + (bdL > 0 ? bdL * blh + 22 : 0);
  return { x: layer.x, y: layer.y - layer.fontSize, w: layer.maxWidth, h: h + layer.fontSize * 0.25 };
}

// Point-in-bounds hit test (with 12px padding for easier tapping)
function hitTestLayer(layer, cx, cy, canvasEl) {
  const b = getLayerBounds(layer, canvasEl);
  if (!b) return false;
  const P = 12;
  return cx >= b.x - P && cx <= b.x + b.w + P && cy >= b.y - P && cy <= b.y + b.h + P;
}

// Convert a pointer/touch event to canvas coordinates
function eventToCanvasCoords(e, canvas) {
  const rect = canvas.getBoundingClientRect();
  const src  = e.touches ? e.touches[0] : e;
  return {
    x: (src.clientX - rect.left) * (canvas.width  / rect.width),
    y: (src.clientY - rect.top)  * (canvas.height / rect.height),
  };
}

// ── Phase 4: Inline text editing (double-click) ──
function startInlineEdit(layer, canvas) {
  document.getElementById('sp_inline_editor')?.remove();

  const rect  = canvas.getBoundingClientRect();
  const sX    = rect.width  / canvas.width;
  const sY    = rect.height / canvas.height;
  const left  = rect.left + window.scrollX + layer.x * sX;
  const top   = rect.top  + window.scrollY + (layer.y - layer.fontSize) * sY;
  const w     = Math.max(220, layer.maxWidth * sX);
  const fsPx  = Math.max(13, Math.min(36, layer.fontSize * sX));

  const ta = document.createElement('textarea');
  ta.id    = 'sp_inline_editor';
  ta.value = layer.text;
  ta.placeholder = 'Type here… (use **word** for highlight)';
  Object.assign(ta.style, {
    position:       'absolute',
    left:           left + 'px',
    top:            top  + 'px',
    width:          w    + 'px',
    minHeight:      (fsPx * 2.2) + 'px',
    fontSize:       fsPx + 'px',
    fontFamily:     `"${layer.fontFamily}", sans-serif`,
    fontWeight:     layer.bold   ? '800' : '500',
    fontStyle:      layer.italic ? 'italic' : 'normal',
    color:          '#ffffff',
    background:     'rgba(6,16,38,0.96)',
    border:         '2px solid #1e90ff',
    borderRadius:   '10px',
    padding:        '10px 14px',
    resize:         'both',
    zIndex:         '9999',
    outline:        'none',
    lineHeight:     '1.45',
    boxShadow:      '0 8px 32px rgba(0,0,0,0.7), 0 0 0 4px rgba(30,144,255,0.18)',
    backdropFilter: 'blur(14px)',
    caretColor:     '#1e90ff',
  });

  document.body.appendChild(ta);
  ta.focus();
  ta.setSelectionRange(ta.value.length, ta.value.length);

  function commit() {
    ta.removeEventListener('blur', commit);
    layer.text = ta.value;
    if (ta.parentNode) ta.remove();
    const hlEl = document.getElementById('sp_headline');
    if (hlEl) hlEl.value = layer.text;
    renderLayersList();
    renderSinglePost();
  }

  ta.addEventListener('blur',    commit);
  ta.addEventListener('keydown', e => {
    if (e.key === 'Escape')                           { if (ta.parentNode) ta.remove(); renderSinglePost(); }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)){ commit(); }
  });
  ta.addEventListener('input', () => { layer.text = ta.value; renderSinglePost(); });
}

// ── Attach all canvas interactions ──
function initCanvasEvents(canvas) {
  if (canvas._eventsInitialized) return;
  canvas._eventsInitialized = true;

  const SEL_P  = 14;  // selection box padding (canvas px)
  const DEL_R  = 80;  // delete button hit radius (large — canvas displays at ~38% scale so 80 canvas px ≈ 30 screen px)
  const RES_R  = 64;  // resize handle click radius (large — 64 canvas px ≈ 24 screen px)

  function getSelBounds() {
    const al = getActiveLayer();
    if (!al) return null;
    const b = getLayerBounds(al);
    if (!b) return null;
    return { ...b, layerId: al.id };
  }

  function onDown(e) {
    const { x, y } = eventToCanvasCoords(e, canvas);

    // 1 — Delete button (X circle top-right)
    if (SP_DEL_BTN_POS) {
      if (Math.hypot(x - SP_DEL_BTN_POS.x, y - SP_DEL_BTN_POS.y) <= DEL_R + 4) {
        e.preventDefault();
        if (SP_STATE.layers.length <= 1) { showToast('Need at least one layer', '#ff4757'); return; }
        SP_STATE.layers = SP_STATE.layers.filter(l => l.id !== SP_DEL_BTN_POS.layerId);
        SP_STATE.activeLayerId = SP_STATE.layers[0].id;
        SP_DEL_BTN_POS = null;
        syncSidebarToLayer(getActiveLayer());
        renderLayersList();
        renderSinglePost();
        return;
      }
    }

    // 2 — Resize handle (bottom-right corner dot)
    const sb = getSelBounds();
    if (sb) {
      const brx = sb.x + sb.w + SEL_P, bry = sb.y + sb.h + SEL_P;
      if (Math.hypot(x - brx, y - bry) <= RES_R) {
        e.preventDefault();
        const al = getActiveLayer();
        SP_DRAG = { type: 'resize', layerId: al.id, startY: y, startX: x, initialFontSize: al.fontSize };
        canvas.style.cursor = 'nwse-resize';
        return;
      }
    }

    // 3 — Layer drag
    const hit = [...SP_STATE.layers].reverse().find(l => hitTestLayer(l, x, y));
    if (!hit) return;
    e.preventDefault();
    setActiveLayer(hit.id);
    SP_DRAG = { type: 'move', layerId: hit.id, offsetX: x - hit.x, offsetY: y - hit.y };
    canvas.style.cursor = 'grabbing';
  }

  function onMove(e) {
    const { x, y } = eventToCanvasCoords(e, canvas);

    if (SP_DRAG) {
      e.preventDefault();
      const layer = SP_STATE.layers.find(l => l.id === SP_DRAG.layerId);
      if (!layer) return;

      if (SP_DRAG.type === 'move') {
        let targetX = x - SP_DRAG.offsetX;
        let targetY = y - SP_DRAG.offsetY;

        // Smart Snap to Horizontal Center (540)
        const layerCenterX = targetX + layer.maxWidth / 2;
        if (Math.abs(layerCenterX - 540) < 15) {
          targetX = 540 - layer.maxWidth / 2;
          layer._snappedX = true;
        } else {
          layer._snappedX = false;
        }

        // Smart Snap to Vertical Center (675)
        const b = getLayerBounds(layer, canvas);
        if (b) {
          const layerCenterY = (targetY - layer.fontSize) + b.h / 2;
          if (Math.abs(layerCenterY - 675) < 15) {
            targetY = 675 + layer.fontSize - b.h / 2;
            layer._snappedY = true;
          } else {
            layer._snappedY = false;
          }
        }

        layer.x = Math.max(-layer.maxWidth * 0.5, Math.min(canvas.width  - layer.maxWidth * 0.5, targetX));
        layer.y = Math.max(layer.fontSize,         Math.min(canvas.height - 20,                   targetY));
      } else if (SP_DRAG.type === 'resize') {
        const delta    = (y - SP_DRAG.startY) + (x - SP_DRAG.startX);
        const newSize  = Math.max(12, Math.min(200, Math.round(SP_DRAG.initialFontSize + delta * 0.14)));
        layer.fontSize = newSize;
        const fsEl = document.getElementById('sp_font_size');
        const fsVl = document.getElementById('sp_font_size_val');
        if (fsEl) fsEl.value = newSize;
        if (fsVl) fsVl.textContent = newSize + 'px';
      }
      renderSinglePost();
      return;
    }

    // Cursor feedback when hovering
    if (SP_DEL_BTN_POS && Math.hypot(x - SP_DEL_BTN_POS.x, y - SP_DEL_BTN_POS.y) <= DEL_R + 4) {
      canvas.style.cursor = 'pointer'; return;
    }
    const sb2 = getSelBounds();
    if (sb2 && Math.hypot(x - (sb2.x + sb2.w + SEL_P), y - (sb2.y + sb2.h + SEL_P)) <= RES_R) {
      canvas.style.cursor = 'nwse-resize'; return;
    }
    canvas.style.cursor = SP_STATE.layers.some(l => hitTestLayer(l, x, y)) ? 'grab' : 'default';
  }

  function onUp() {
    if (!SP_DRAG) return;
    const layer = SP_STATE.layers.find(l => l.id === SP_DRAG.layerId);
    if (layer) {
      layer._snappedX = false;
      layer._snappedY = false;
    }
    SP_DRAG = null;
    canvas.style.cursor = 'default';
    renderSinglePost();
  }

  function onDblClick(e) {
    const { x, y } = eventToCanvasCoords(e, canvas);
    const hit = [...SP_STATE.layers].reverse().find(l => hitTestLayer(l, x, y));
    if (hit) startInlineEdit(hit, canvas);
  }

  canvas.addEventListener('mousedown',  onDown);
  canvas.addEventListener('mousemove',  onMove);
  canvas.addEventListener('mouseup',    onUp);
  canvas.addEventListener('mouseleave', () => {
    if (SP_DRAG) {
      const layer = SP_STATE.layers.find(l => l.id === SP_DRAG.layerId);
      if (layer) {
        layer._snappedX = false;
        layer._snappedY = false;
      }
    }
    SP_DRAG = null;
    canvas.style.cursor = 'default';
    renderSinglePost();
  });
  canvas.addEventListener('dblclick',   onDblClick);
  canvas.addEventListener('touchstart', onDown, { passive: false });
  canvas.addEventListener('touchmove',  onMove, { passive: false });
  canvas.addEventListener('touchend',   onUp);
}

// ==========================================
// CAROUSEL TEXT LAYER SYSTEM
// ==========================================

let CS_DRAG        = null; // { type:'move'|'resize', layerId, slideIndex, offsetX, offsetY, startY, startX, initialFontSize }
let CS_DEL_BTN_POS = null; // { layerId, slideIndex, x, y }
let CS_ACTIVE_SLIDE = 0;   // which slide's layers are shown in the sidebar panel

function ensureSlideHasLayer(index) {
  const slide = state.slides[index];
  if (!slide) return;
  if (!slide.layers) slide.layers = [];
  removeAutoSeededHeadlineLayers(slide);
  if (!slide.activeLayerId && slide.layers.length) slide.activeLayerId = slide.layers[0].id;
}

function isAutoSeededHeadlineLayer(slide, layer) {
  if (!slide || !layer || !slide.headline) return false;
  
  // Strip all spaces, quotes, asterisks, and convert to lowercase for an extremely robust comparison
  const cleanLayerText = layer.text.replace(/['"\*\*\s]/g, '').toLowerCase();
  const cleanHeadline = slide.headline.replace(/['"\*\*\s]/g, '').toLowerCase();
  
  // Fuzzy match checks to ensure we prune any default headline layer
  const isMatch = (cleanLayerText === cleanHeadline)
    || cleanLayerText.includes(cleanHeadline)
    || cleanHeadline.includes(cleanLayerText)
    || (cleanLayerText.substring(0, 15) === cleanHeadline.substring(0, 15));

  if (!isMatch) return false;
  
  // On CTA slides, we ALWAYS treat any layer matching the headline text as auto-seeded to prevent it from ever double-rendering or overlapping the logo at the top
  if (slide.layout === 'cta') return true;
  
  // It must be a default uncustomized text layer (subtext empty, default Montserrat font, etc.)
  if (layer.subtext !== '' ||
      layer.fontFamily !== 'Montserrat' ||
      layer.fontSize !== 64 ||
      layer.bold !== true ||
      layer.italic !== false ||
      layer.color !== '#ffffff' ||
      layer.opacity !== 1 ||
      layer.letterSpacing !== 0 ||
      layer.strokeEnabled !== false ||
      layer.textBgEnabled !== false ||
      layer.maxWidth !== 920) {
    return false;
  }

  // Other layouts default to left-aligned at x=80, y=900 (or y=960 for cover, y=860 for bullets, or legacy/alternate positions)
  return layer.align === 'left' && layer.x === 80 && (layer.y === 900 || layer.y === 960 || layer.y === 860 || layer.y === 150 || layer.y === 160);
}

function removeAutoSeededHeadlineLayers(slide) {
  if (!slide?.layers?.length) return;
  const before = slide.layers.length;
  slide.layers = slide.layers.filter(layer => !isAutoSeededHeadlineLayer(slide, layer));
  if (slide.layers.length !== before && !slide.layers.some(layer => layer.id === slide.activeLayerId)) {
    slide.activeLayerId = slide.layers[0]?.id || null;
  }
}

function getCSActiveLayer(slideIndex) {
  const slide = state.slides[slideIndex];
  if (!slide || !slide.layers) return null;
  return slide.layers.find(l => l.id === slide.activeLayerId) || slide.layers[0] || null;
}

function setCSActiveLayer(slideIndex, layerId) {
  const slide = state.slides[slideIndex];
  if (!slide) return;
  const prevSlide = CS_ACTIVE_SLIDE;
  slide.activeLayerId = layerId;
  CS_ACTIVE_SLIDE = slideIndex;
  CS_DEL_BTN_POS  = null;
  const ind = document.getElementById('cs_slide_indicator');
  if (ind) ind.textContent = `Slide ${slideIndex + 1}`;
  syncCSToLayer(getCSActiveLayer(slideIndex));
  renderCSLayersList(slideIndex);
  // Redraw previous slide to clear its selection indicator
  if (prevSlide !== slideIndex) drawSlide(prevSlide);
}

function syncCSToLayer(layer) {
  if (!layer) return;
  const g = (id) => document.getElementById(id);
  if (g('cs_font_family'))   g('cs_font_family').value   = layer.fontFamily;
  if (g('cs_font_size'))     { g('cs_font_size').value   = layer.fontSize; if (g('cs_font_size_val')) g('cs_font_size_val').textContent = layer.fontSize + 'px'; }
  if (g('cs_btn_bold'))      g('cs_btn_bold').classList.toggle('active', !!layer.bold);
  if (g('cs_btn_italic'))    g('cs_btn_italic').classList.toggle('active', !!layer.italic);
  document.querySelectorAll('#cs_align_picker .sp-align-btn').forEach(b => b.classList.toggle('active', b.dataset.align === layer.align));
  if (g('cs_text_color'))    g('cs_text_color').value    = layer.color;
  if (g('cs_opacity'))       { g('cs_opacity').value     = Math.round(layer.opacity * 100); if (g('cs_opacity_val')) g('cs_opacity_val').textContent = Math.round(layer.opacity * 100) + '%'; }
  if (g('cs_letter_spacing')){ g('cs_letter_spacing').value = layer.letterSpacing; if (g('cs_ls_val')) g('cs_ls_val').textContent = layer.letterSpacing + 'px'; }
  if (g('cs_textbg_enable')) { g('cs_textbg_enable').checked = !!layer.textBgEnabled; const c = g('cs_textbg_controls'); if (c) c.classList.toggle('visible', !!layer.textBgEnabled); }
  if (g('cs_textbg_color'))  g('cs_textbg_color').value  = layer.textBgColor;
  if (g('cs_textbg_opacity')){ g('cs_textbg_opacity').value = Math.round(layer.textBgOpacity * 100); if (g('cs_textbg_opacity_val')) g('cs_textbg_opacity_val').textContent = Math.round(layer.textBgOpacity * 100) + '%'; }
  if (g('cs_stroke_enable')) { g('cs_stroke_enable').checked = !!layer.strokeEnabled; const c = g('cs_stroke_controls'); if (c) c.classList.toggle('visible', !!layer.strokeEnabled); }
  if (g('cs_stroke_color'))  g('cs_stroke_color').value  = layer.strokeColor;
  if (g('cs_stroke_width'))  { g('cs_stroke_width').value = layer.strokeWidth; if (g('cs_stroke_width_val')) g('cs_stroke_width_val').textContent = layer.strokeWidth + 'px'; }
}

function renderCSLayersList(slideIndex) {
  const list = document.getElementById('cs_layers_list');
  if (!list) return;
  const slide = state.slides[slideIndex];
  if (!slide || !slide.layers) { list.innerHTML = ''; return; }
  removeAutoSeededHeadlineLayers(slide);
  list.innerHTML = '';
  slide.layers.forEach(layer => {
    const item = document.createElement('div');
    item.className = 'sp-layer-item' + (layer.id === slide.activeLayerId ? ' active' : '');
    item.style.cssText = 'display:flex; align-items:center; gap:8px; padding:8px 10px; border-radius:8px; cursor:pointer; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.07); margin-bottom:6px;';
    if (layer.id === slide.activeLayerId) item.style.borderColor = 'rgba(30,144,255,0.4)';

    // Icon
    const icon = document.createElement('span');
    icon.innerHTML = '<i class="fa-solid fa-font" style="color:#1e90ff; font-size:12px;"></i>';
    icon.style.cssText = 'width:24px; height:24px; background:rgba(30,144,255,0.12); border-radius:6px; display:flex; align-items:center; justify-content:center; flex-shrink:0;';

    // Editable text input
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.value = layer.text.replace(/\*\*/g, '');
    inp.placeholder = 'Type your text...';
    inp.style.cssText = 'flex:1; background:rgba(0,0,0,0.25); border:1px solid rgba(255,255,255,0.08); border-radius:6px; color:#fff; font-family:"Inter",sans-serif; font-size:12px; padding:5px 8px; outline:none; min-width:0;';
    inp.addEventListener('focus', () => {
      inp.style.borderColor = 'rgba(30,144,255,0.5)';
      setCSActiveLayer(slideIndex, layer.id);
      drawSlide(slideIndex);
    });
    inp.addEventListener('blur', () => { inp.style.borderColor = 'rgba(255,255,255,0.08)'; });
    inp.addEventListener('input', () => {
      layer.text = inp.value;
      drawSlide(slideIndex);
    });

    // Delete button
    const del = document.createElement('button');
    del.innerHTML = '<i class="fa-solid fa-xmark"></i>';
    del.title = 'Delete layer';
    del.style.cssText = 'background:rgba(255,71,87,0.08); border:1px solid rgba(255,71,87,0.15); color:#ff4757; border-radius:6px; width:24px; height:24px; display:flex; align-items:center; justify-content:center; cursor:pointer; flex-shrink:0; font-size:10px;';
    del.addEventListener('click', (e) => {
      e.stopPropagation();
      if (slide.layers.length <= 1) { showToast('Need at least one layer', '#ff4757'); return; }
      slide.layers = slide.layers.filter(l => l.id !== layer.id);
      if (slide.activeLayerId === layer.id) slide.activeLayerId = slide.layers[0]?.id || null;
      syncCSToLayer(getCSActiveLayer(slideIndex));
      renderCSLayersList(slideIndex);
      drawSlide(slideIndex);
    });

    item.addEventListener('click', (e) => {
      if (e.target.closest('button') || e.target === inp) return;
      setCSActiveLayer(slideIndex, layer.id);
      drawSlide(slideIndex);
    });

    item.appendChild(icon);
    item.appendChild(inp);
    item.appendChild(del);
    list.appendChild(item);
  });
}

function startCarouselInlineEdit(layer, canvas, slideIndex) {
  document.getElementById('cs_inline_editor')?.remove();
  const rect = canvas.getBoundingClientRect();
  const sX   = rect.width  / canvas.width;
  const sY   = rect.height / canvas.height;
  const left = rect.left + window.scrollX + layer.x * sX;
  const top  = rect.top  + window.scrollY + (layer.y - layer.fontSize) * sY;
  const w    = layer.maxWidth * sX;
  const rawSz = layer.fontSize * sY;
  const dispSz = Math.min(36, Math.max(13, rawSz));

  const ta = document.createElement('textarea');
  ta.id    = 'cs_inline_editor';
  ta.value = layer.text;
  ta.placeholder = 'Type here… (use **word** for highlight)';
  Object.assign(ta.style, {
    position: 'fixed',
    left:   `${rect.left + layer.x * sX}px`,
    top:    `${rect.top + (layer.y - layer.fontSize) * sY}px`,
    width:  `${w}px`,
    minHeight: `${dispSz * 1.4}px`,
    fontSize: `${dispSz}px`,
    fontFamily: `"${layer.fontFamily}", sans-serif`,
    fontWeight: layer.bold   ? '800' : '500',
    fontStyle:  layer.italic ? 'italic' : 'normal',
    color:      layer.color,
    background: 'rgba(0,0,0,0.82)',
    border: '2px solid #1e90ff',
    borderRadius: '6px',
    padding: '6px 8px',
    resize: 'none',
    zIndex: '9999',
    outline: 'none',
    lineHeight: '1.25',
    boxSizing: 'border-box',
    caretColor: '#1e90ff',
    backdropFilter: 'blur(4px)',
  });

  function commit() {
    ta.removeEventListener('blur',  commit);
    layer.text = ta.value || 'Text';
    if (ta.parentNode) ta.remove();
    renderCSLayersList(slideIndex);
    drawSlide(slideIndex);
  }

  ta.addEventListener('input', () => { layer.text = ta.value; drawSlide(slideIndex); });
  ta.addEventListener('blur',  commit);
  ta.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (ta.parentNode) ta.remove(); drawSlide(slideIndex); }
    if (e.key === 'Enter' && e.ctrlKey) { e.preventDefault(); commit(); }
  });

  document.body.appendChild(ta);
  ta.focus();
  ta.select();
}

function initCarouselCanvasEvents(canvas, slideIndex) {
  const SEL_P = 14;
  const DEL_R = 80;  // large — canvas displays at ~38% scale so 80 canvas px ≈ 30 screen px (easy to tap/click)
  const RES_R = 64;  // large — 64 canvas px ≈ 24 screen px (easy to grab)

  function getSelBounds() {
    const al = getCSActiveLayer(slideIndex);
    if (!al) return null;
    const b = getLayerBounds(al, canvas);
    if (!b) return null;
    return { ...b, layerId: al.id };
  }

  function onDown(e) {
    if (e.button !== undefined && e.button !== 0) return;
    const { x, y } = eventToCanvasCoords(e, canvas);

    // 1 — Delete button
    if (CS_DEL_BTN_POS && CS_DEL_BTN_POS.slideIndex === slideIndex) {
      if (Math.hypot(x - CS_DEL_BTN_POS.x, y - CS_DEL_BTN_POS.y) <= DEL_R + 4) {
        e.preventDefault();
        const slide = state.slides[slideIndex];
        if (slide.layers.length <= 1) { showToast('Need at least one layer', '#ff4757'); return; }
        slide.layers = slide.layers.filter(l => l.id !== CS_DEL_BTN_POS.layerId);
        slide.activeLayerId = slide.layers[0].id;
        CS_DEL_BTN_POS = null;
        syncCSToLayer(getCSActiveLayer(slideIndex));
        renderCSLayersList(slideIndex);
        drawSlide(slideIndex);
        return;
      }
    }

    // 2 — Resize handle
    const sb = getSelBounds();
    if (sb) {
      const brx = sb.x + sb.w + SEL_P, bry = sb.y + sb.h + SEL_P;
      if (Math.hypot(x - brx, y - bry) <= RES_R) {
        e.preventDefault();
        const al = getCSActiveLayer(slideIndex);
        CS_DRAG = { type: 'resize', layerId: al.id, slideIndex, startY: y, startX: x, initialFontSize: al.fontSize };
        canvas.style.cursor = 'nwse-resize';
        return;
      }
    }

    // 3 — Layer hit test
    const slide = state.slides[slideIndex];
    ensureSlideHasLayer(slideIndex);
    const hit = [...slide.layers].reverse().find(l => hitTestLayer(l, x, y, canvas));
    if (!hit) return;
    e.preventDefault();
    setCSActiveLayer(slideIndex, hit.id);
    const b = getLayerBounds(hit, canvas);
    CS_DRAG = { type: 'move', layerId: hit.id, slideIndex, offsetX: x - hit.x, offsetY: y - (b ? b.y : hit.y - hit.fontSize) };
    canvas.style.cursor = 'grabbing';
    drawSlide(slideIndex);
  }

  function onMove(e) {
    if (!CS_DRAG || CS_DRAG.slideIndex !== slideIndex) {
      const { x, y } = eventToCanvasCoords(e, canvas);
      // Cursor feedback
      if (CS_DEL_BTN_POS && CS_DEL_BTN_POS.slideIndex === slideIndex &&
          Math.hypot(x - CS_DEL_BTN_POS.x, y - CS_DEL_BTN_POS.y) <= DEL_R + 4) {
        canvas.style.cursor = 'pointer'; return;
      }
      const sb2 = getSelBounds();
      if (sb2 && Math.hypot(x - (sb2.x + sb2.w + SEL_P), y - (sb2.y + sb2.h + SEL_P)) <= RES_R) {
        canvas.style.cursor = 'nwse-resize'; return;
      }
      const slide = state.slides[slideIndex];
      if (slide?.layers?.some(l => hitTestLayer(l, x, y, canvas))) { canvas.style.cursor = 'grab'; return; }
      canvas.style.cursor = 'default';
      return;
    }
    e.preventDefault();
    const { x, y } = eventToCanvasCoords(e, canvas);
    const slide = state.slides[slideIndex];
    const layer = slide.layers.find(l => l.id === CS_DRAG.layerId);
    if (!layer) return;

    if (CS_DRAG.type === 'move') {
      const W = canvas.width, H = canvas.height;
      let targetX = x - CS_DRAG.offsetX;
      let targetY = y - CS_DRAG.offsetY + layer.fontSize;

      // Smart Snap to Horizontal Center (540)
      const layerCenterX = targetX + layer.maxWidth / 2;
      if (Math.abs(layerCenterX - 540) < 15) {
        targetX = 540 - layer.maxWidth / 2;
        layer._snappedX = true;
      } else {
        layer._snappedX = false;
      }

      // Smart Snap to Vertical Center (675)
      const b = getLayerBounds(layer, canvas);
      if (b) {
        const layerCenterY = (targetY - layer.fontSize) + b.h / 2;
        if (Math.abs(layerCenterY - 675) < 15) {
          targetY = 675 + layer.fontSize - b.h / 2;
          layer._snappedY = true;
        } else {
          layer._snappedY = false;
        }
      }

      layer.x = Math.max(0, Math.min(W - layer.maxWidth, targetX));
      layer.y = Math.max(layer.fontSize, Math.min(H - 20, targetY));
    } else if (CS_DRAG.type === 'resize') {
      const delta = (y - CS_DRAG.startY + x - CS_DRAG.startX) * 0.14;
      layer.fontSize = Math.max(14, Math.min(180, Math.round(CS_DRAG.initialFontSize + delta)));
      const fsEl = document.getElementById('cs_font_size');
      const fsVal = document.getElementById('cs_font_size_val');
      if (fsEl) fsEl.value = layer.fontSize;
      if (fsVal) fsVal.textContent = layer.fontSize + 'px';
    }
    drawSlide(slideIndex);
  }

  function onUp() {
    if (CS_DRAG?.slideIndex === slideIndex) {
      const slide = state.slides[slideIndex];
      const layer = slide?.layers?.find(l => l.id === CS_DRAG.layerId);
      if (layer) {
        layer._snappedX = false;
        layer._snappedY = false;
      }
      CS_DRAG = null;
    }
    canvas.style.cursor = 'default';
    drawSlide(slideIndex);
  }

  function onDblClick(e) {
    const { x, y } = eventToCanvasCoords(e, canvas);
    const slide = state.slides[slideIndex];
    const hit = [...(slide.layers || [])].reverse().find(l => hitTestLayer(l, x, y, canvas));
    if (hit) startCarouselInlineEdit(hit, canvas, slideIndex);
  }

  canvas.addEventListener('mousedown',  onDown);
  canvas.addEventListener('mousemove',  onMove);
  canvas.addEventListener('mouseup',    onUp);
  canvas.addEventListener('mouseleave', () => {
    if (CS_DRAG?.slideIndex === slideIndex) {
      const slide = state.slides[slideIndex];
      const layer = slide?.layers?.find(l => l.id === CS_DRAG.layerId);
      if (layer) {
        layer._snappedX = false;
        layer._snappedY = false;
      }
      CS_DRAG = null;
    }
    canvas.style.cursor = 'default';
    drawSlide(slideIndex);
  });
  canvas.addEventListener('dblclick',   onDblClick);
  canvas.addEventListener('touchstart', onDown, { passive: false });
  canvas.addEventListener('touchmove',  onMove, { passive: false });
  canvas.addEventListener('touchend',   onUp);

  // Make canvas focusable so clicks register
  canvas.style.cursor = 'default';
  canvas.setAttribute('tabindex', '0');
}

function bindCarouselLayerEvents() {
  const g = (id) => document.getElementById(id);

  // Add layer button
  const addBtn = g('cs_btn_add_layer');
  if (addBtn) {
    addBtn.addEventListener('click', () => {
      const slide = state.slides[CS_ACTIVE_SLIDE];
      if (!slide) return;
      const l = createLayer({ text: 'New Text', x: 80, y: 700, align: 'center' });
      if (!slide.layers) slide.layers = [];
      slide.layers.push(l);
      slide.activeLayerId = l.id;
      syncCSToLayer(l);
      renderCSLayersList(CS_ACTIVE_SLIDE);
      drawSlide(CS_ACTIVE_SLIDE);
      // Auto-focus the new layer's text input
      setTimeout(() => {
        const inputs = document.querySelectorAll('#cs_layers_list input[type="text"]');
        const last = inputs[inputs.length - 1];
        if (last) { last.focus(); last.select(); }
      }, 30);
    });
  }

  // Font family
  if (g('cs_font_family')) g('cs_font_family').addEventListener('change', e => { const l = getCSActiveLayer(CS_ACTIVE_SLIDE); if (l) { l.fontFamily = e.target.value; drawSlide(CS_ACTIVE_SLIDE); } });

  // Font size
  if (g('cs_font_size')) g('cs_font_size').addEventListener('input', e => {
    const l = getCSActiveLayer(CS_ACTIVE_SLIDE); if (!l) return;
    l.fontSize = parseInt(e.target.value, 10);
    if (g('cs_font_size_val')) g('cs_font_size_val').textContent = l.fontSize + 'px';
    drawSlide(CS_ACTIVE_SLIDE);
  });

  // Bold
  if (g('cs_btn_bold')) g('cs_btn_bold').addEventListener('click', () => {
    const l = getCSActiveLayer(CS_ACTIVE_SLIDE); if (!l) return;
    l.bold = !l.bold; g('cs_btn_bold').classList.toggle('active', l.bold); drawSlide(CS_ACTIVE_SLIDE);
  });

  // Italic
  if (g('cs_btn_italic')) g('cs_btn_italic').addEventListener('click', () => {
    const l = getCSActiveLayer(CS_ACTIVE_SLIDE); if (!l) return;
    l.italic = !l.italic; g('cs_btn_italic').classList.toggle('active', l.italic); drawSlide(CS_ACTIVE_SLIDE);
  });

  // Align
  document.querySelectorAll('#cs_align_picker .sp-align-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const l = getCSActiveLayer(CS_ACTIVE_SLIDE); if (!l) return;
      document.querySelectorAll('#cs_align_picker .sp-align-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      l.align = btn.dataset.align;
      drawSlide(CS_ACTIVE_SLIDE);
    });
  });

  // Text color
  if (g('cs_text_color')) g('cs_text_color').addEventListener('input', e => { const l = getCSActiveLayer(CS_ACTIVE_SLIDE); if (l) { l.color = e.target.value; drawSlide(CS_ACTIVE_SLIDE); } });

  // Opacity
  if (g('cs_opacity')) g('cs_opacity').addEventListener('input', e => {
    const l = getCSActiveLayer(CS_ACTIVE_SLIDE); if (!l) return;
    l.opacity = parseInt(e.target.value, 10) / 100;
    if (g('cs_opacity_val')) g('cs_opacity_val').textContent = e.target.value + '%';
    drawSlide(CS_ACTIVE_SLIDE);
  });

  // Letter spacing
  if (g('cs_letter_spacing')) g('cs_letter_spacing').addEventListener('input', e => {
    const l = getCSActiveLayer(CS_ACTIVE_SLIDE); if (!l) return;
    l.letterSpacing = parseInt(e.target.value, 10);
    if (g('cs_ls_val')) g('cs_ls_val').textContent = l.letterSpacing + 'px';
    drawSlide(CS_ACTIVE_SLIDE);
  });

  // Text BG
  if (g('cs_textbg_enable')) g('cs_textbg_enable').addEventListener('change', e => {
    const l = getCSActiveLayer(CS_ACTIVE_SLIDE); if (!l) return;
    l.textBgEnabled = e.target.checked;
    if (g('cs_textbg_controls')) g('cs_textbg_controls').classList.toggle('visible', l.textBgEnabled);
    drawSlide(CS_ACTIVE_SLIDE);
  });
  if (g('cs_textbg_color')) g('cs_textbg_color').addEventListener('input', e => { const l = getCSActiveLayer(CS_ACTIVE_SLIDE); if (l) { l.textBgColor = e.target.value; drawSlide(CS_ACTIVE_SLIDE); } });
  if (g('cs_textbg_opacity')) g('cs_textbg_opacity').addEventListener('input', e => {
    const l = getCSActiveLayer(CS_ACTIVE_SLIDE); if (!l) return;
    l.textBgOpacity = parseInt(e.target.value, 10) / 100;
    if (g('cs_textbg_opacity_val')) g('cs_textbg_opacity_val').textContent = e.target.value + '%';
    drawSlide(CS_ACTIVE_SLIDE);
  });

  // Stroke
  if (g('cs_stroke_enable')) g('cs_stroke_enable').addEventListener('change', e => {
    const l = getCSActiveLayer(CS_ACTIVE_SLIDE); if (!l) return;
    l.strokeEnabled = e.target.checked;
    if (g('cs_stroke_controls')) g('cs_stroke_controls').classList.toggle('visible', l.strokeEnabled);
    drawSlide(CS_ACTIVE_SLIDE);
  });
  if (g('cs_stroke_color')) g('cs_stroke_color').addEventListener('input', e => { const l = getCSActiveLayer(CS_ACTIVE_SLIDE); if (l) { l.strokeColor = e.target.value; drawSlide(CS_ACTIVE_SLIDE); } });
  if (g('cs_stroke_width')) g('cs_stroke_width').addEventListener('input', e => {
    const l = getCSActiveLayer(CS_ACTIVE_SLIDE); if (!l) return;
    l.strokeWidth = parseInt(e.target.value, 10);
    if (g('cs_stroke_width_val')) g('cs_stroke_width_val').textContent = l.strokeWidth + 'px';
    drawSlide(CS_ACTIVE_SLIDE);
  });
}

function initCarouselLayers() {
  state.slides.forEach((_, i) => ensureSlideHasLayer(i));
  CS_ACTIVE_SLIDE = 0;
  const ind = document.getElementById('cs_slide_indicator');
  if (ind) ind.textContent = 'Slide 1';
  syncCSToLayer(getCSActiveLayer(0));
  renderCSLayersList(0);
  bindCarouselLayerEvents();
}

// ==========================================
// END CAROUSEL TEXT LAYER SYSTEM
// ==========================================

function initSinglePost() {
  const canvas = document.getElementById('sp_canvas');
  if (!canvas) return;

  // Seed one default layer on first run
  if (SP_STATE.layers.length === 0) {
    const first = createLayer({
      text: 'Your Brand **Starts Here**',
      subtext: '',
      x: 80, y: 780,
      align: 'center',
    });
    SP_STATE.layers.push(first);
    SP_STATE.activeLayerId = first.id;
  }

  syncSidebarToLayer(getActiveLayer());
  renderLayersList();
  initCanvasEvents(canvas);
  renderSinglePost();
}

function setSinglePostSize(size) {
  const s = SP_SIZES[size];
  if (!s) return;
  SP_STATE.size = size;
  const canvas = document.getElementById('sp_canvas');
  const inner  = document.getElementById('sp_canvas_inner');
  const lbl    = document.getElementById('sp_size_label');
  if (canvas) { canvas.width = s.w; canvas.height = s.h; }
  if (inner)  inner.style.aspectRatio = s.ar;
  if (lbl)    lbl.textContent = s.label;
}

function renderSinglePost(options = {}) {
  const showEditorControls = options.showEditorControls !== false;
  const canvas = document.getElementById('sp_canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  const layout    = SP_STATE.layout;
  const img       = SP_STATE.imageObj;
  const imageMode = SP_STATE.imageMode;
  const accent    = getAccentColor();
  const isDark    = state.theme !== 'editorial' && (state.theme !== 'custom' || isCustomThemeDark());
  const pad       = 80;

  // ----------------------------------------
  // PHASE 1 — Canvas Background
  // ----------------------------------------
  let contentStartY = 185;

  const hasBgImg = img && imageMode === 'background';

  if (hasBgImg) {
    // Full-bleed image
    const ir = img.width / img.height, cr = W / H;
    let dw, dh, dx, dy;
    if (ir > cr) { dh = H; dw = H * ir; dx = (W - dw) / 2; dy = 0; }
    else          { dw = W; dh = W / ir; dx = 0; dy = (H - dh) / 2; }
    ctx.drawImage(img, dx, dy, dw, dh);
    // Vignette overlay
    const vig = ctx.createLinearGradient(0, H * 0.28, 0, H);
    vig.addColorStop(0,    'rgba(0,0,0,0)');
    vig.addColorStop(0.3,  'rgba(0,0,0,0.5)');
    vig.addColorStop(1,    'rgba(0,0,0,0.93)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
  } else {
    // Solid / gradient bg
    if (state.theme === 'custom') {
      const ct = state.customTheme;
      if (ct.bgType === 'solid') {
        ctx.fillStyle = ct.colorBg;
        ctx.fillRect(0, 0, W, H);
      } else if (ct.bgType === 'gradient') {
        const bg = ctx.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, H * 0.8);
        bg.addColorStop(0, ct.colorBg);
        bg.addColorStop(1, ct.colorBg2);
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);
      } else {
        const bg = ctx.createLinearGradient(0, 0, W, H);
        bg.addColorStop(0, ct.colorBg);
        bg.addColorStop(1, ct.colorBg2);
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);
      }
    } else {
      const bg = ctx.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, H * 0.8);
      if (isDark) { bg.addColorStop(0, '#0b1c34'); bg.addColorStop(1, '#020810'); }
      else        { bg.addColorStop(0, '#f5f2ec'); bg.addColorStop(1, '#eceae4'); }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
    }
  }

  // ----------------------------------------
  // PHASE 2 — Image Card (if mode = card)
  // ----------------------------------------
  if (img && imageMode === 'card') {
    const cardW = W - 100;
    const cardH = Math.round(H * 0.38);
    const cx    = 50;
    const cy    = 110;

    // Card shadow + rounded clip
    ctx.save();
    ctx.shadowColor  = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur   = 40;
    ctx.shadowOffsetY = 14;
    ctx.fillStyle    = state.theme === 'custom' ? state.customTheme.colorBg2 : '#0b1626';
    ctx.strokeStyle  = state.theme === 'custom' ? getAccentColorRGBA(0.4) : (isDark ? `${accent}30` : 'rgba(0,0,0,0.06)');
    ctx.lineWidth    = 2;
    ctx.beginPath();
    ctx.roundRect(cx, cy, cardW, cardH, 22);
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    // Clip & draw image
    ctx.beginPath();
    ctx.roundRect(cx, cy, cardW, cardH, 22);
    ctx.clip();
    const ir = img.width / img.height, cr = cardW / cardH;
    let dw, dh, dx, dy;
    if (ir > cr) { dh = cardH; dw = cardH * ir; dx = cx + (cardW - dw) / 2; dy = cy; }
    else          { dw = cardW; dh = cardW / ir; dx = cx; dy = cy + (cardH - dh) / 2; }
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();

    contentStartY = cy + cardH + 44;
  }

  // ----------------------------------------
  // PHASE 3 — Brand Logo
  // ----------------------------------------
  if (img && imageMode === 'card') {
    // Elegant, clean logo above the image card (slightly larger for premium visibility)
    const logoRadius = 38;
    const logoCX = W / 2;
    const logoCY = 50;
    drawNaviGoBrandLogo(ctx, logoCX, logoCY, logoRadius);
  } else {
    // Premium, prominent Centered Branding Emblem for solid/gradient backgrounds
    const logoRadius = 56; // Sized up to radius 56 (diameter 112px) for solid authority presence!
    const logoCX = W / 2;
    const logoCY = 135;
    drawNaviGoBrandLogo(ctx, logoCX, logoCY, logoRadius);

    // Dynamic brand typography underneath the logo to form a complete, logical brand signature block
    ctx.save();
    ctx.fillStyle = isDark ? '#ffffff' : '#0b1c34';
    ctx.font = '700 20px "Montserrat", sans-serif';
    ctx.textAlign = 'center';
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '4px';
    ctx.fillText(state.brandName.toUpperCase(), logoCX, logoCY + logoRadius + 32);
    ctx.restore();
  }

  // ----------------------------------------
  // PHASE 4 — Layout Decoration
  // ----------------------------------------
  if (layout === 'card') {
    const cardTop = hasBgImg ? H * 0.5 : contentStartY + 8;
    const cH = H - cardTop - 110;
    const cW = W - 110;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur  = 48;
    ctx.fillStyle   = state.theme === 'custom' ? state.customTheme.colorBg2 : (isDark ? 'rgba(9,20,40,0.93)' : 'rgba(255,255,255,0.96)');
    ctx.strokeStyle = state.theme === 'custom' ? getAccentColorRGBA(0.4) : (isDark ? `${accent}35` : 'rgba(0,0,0,0.07)');
    ctx.lineWidth   = 2;
    ctx.beginPath();
    ctx.roundRect(55, cardTop, cW, cH, 24);
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    ctx.restore();
  }

  // ----------------------------------------
  // PHASE 5 — Text Layers
  // ----------------------------------------
  const isInlineEditing = !!document.getElementById('sp_inline_editor');
  SP_STATE.layers.forEach(layer => {
    const isEditingThisLayer = isInlineEditing && layer.id === SP_STATE.activeLayerId;
    if (!isEditingThisLayer) {
      drawTextLayer(ctx, layer, W, H);
    }
  });

  // ── Selection indicator (active layer dashed outline) ──
  SP_DEL_BTN_POS = null;
  const selLayer = getActiveLayer();
  if (showEditorControls && selLayer && !isInlineEditing) {
    const b = getLayerBounds(selLayer);
    if (b) {
      const P = 14;
      ctx.save();

      // Dashed selection box
      ctx.strokeStyle = 'rgba(30,144,255,0.85)';
      ctx.lineWidth   = 3;
      ctx.setLineDash([10, 6]);
      ctx.lineDashOffset = 0;
      ctx.shadowColor = 'rgba(30,144,255,0.4)';
      ctx.shadowBlur  = 10;
      ctx.beginPath();
      ctx.roundRect(b.x - P, b.y - P, b.w + P * 2, b.h + P * 2, 8);
      ctx.stroke();
      ctx.setLineDash([]);

      // 3 regular corner dots (top-left, top-right, bottom-left) — blue
      const regularCorners = [
        [b.x - P, b.y - P],
        [b.x + b.w + P, b.y - P],
        [b.x - P, b.y + b.h + P],
      ];
      ctx.fillStyle  = '#1e90ff';
      ctx.shadowBlur = 6;
      regularCorners.forEach(([cx2, cy2]) => {
        ctx.beginPath(); ctx.arc(cx2, cy2, 10, 0, Math.PI * 2); ctx.fill();
      });

      // Bottom-right corner = resize handle — white circle with blue border
      const resX = b.x + b.w + P, resY = b.y + b.h + P;
      ctx.shadowBlur  = 8;
      ctx.shadowColor = 'rgba(30,144,255,0.6)';
      ctx.fillStyle   = '#ffffff';
      ctx.beginPath(); ctx.arc(resX, resY, 12, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#1e90ff';
      ctx.lineWidth   = 3;
      ctx.shadowBlur  = 0;
      ctx.beginPath(); ctx.arc(resX, resY, 12, 0, Math.PI * 2); ctx.stroke();
      // Resize arrows icon (two diagonal arrows)
      ctx.strokeStyle = '#1e90ff';
      ctx.lineWidth   = 2.5;
      ctx.lineCap     = 'round';
      const ar = 5;
      ctx.beginPath();
      ctx.moveTo(resX - ar, resY - ar); ctx.lineTo(resX + ar, resY + ar);
      ctx.moveTo(resX + ar - 3, resY + ar); ctx.lineTo(resX + ar, resY + ar); ctx.lineTo(resX + ar, resY + ar - 3);
      ctx.moveTo(resX - ar + 3, resY - ar); ctx.lineTo(resX - ar, resY - ar); ctx.lineTo(resX - ar, resY - ar + 3);
      ctx.stroke();

      // Delete button — red circle with white X at top-right exterior
      const delX = b.x + b.w + P + 22, delY = b.y - P - 22;
      SP_DEL_BTN_POS = { layerId: selLayer.id, x: delX, y: delY };
      ctx.shadowColor = 'rgba(255,60,60,0.5)';
      ctx.shadowBlur  = 14;
      ctx.fillStyle   = '#ff3c3c';
      ctx.beginPath(); ctx.arc(delX, delY, 26, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur  = 0;
      // White X
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth   = 4;
      ctx.lineCap     = 'round';
      const xs = 10;
      ctx.beginPath();
      ctx.moveTo(delX - xs, delY - xs); ctx.lineTo(delX + xs, delY + xs);
      ctx.moveTo(delX + xs, delY - xs); ctx.lineTo(delX - xs, delY + xs);
      ctx.stroke();

      // Smart snapping guides
      if (selLayer._snappedX) {
        ctx.save();
        ctx.strokeStyle = '#ff33aa'; // Vibrant magenta smart guide
        ctx.lineWidth = 2.5;
        ctx.setLineDash([8, 4]);
        ctx.beginPath();
        ctx.moveTo(540, 0);
        ctx.lineTo(540, canvas.height);
        ctx.stroke();
        ctx.restore();
      }
      if (selLayer._snappedY) {
        ctx.save();
        ctx.strokeStyle = '#ff33aa';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([8, 4]);
        ctx.beginPath();
        ctx.moveTo(0, 675);
        ctx.lineTo(canvas.width, 675);
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
    }
  }

  // ----------------------------------------
  // PHASE 6 — Footer
  // ----------------------------------------
  ctx.save();
  ctx.fillStyle = hasBgImg
    ? 'rgba(255,255,255,0.55)'
    : (isDark ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.35)');
  ctx.font = '700 18px "Montserrat", sans-serif';
  if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '1px';
  ctx.textAlign = 'left';
  ctx.fillText(state.handle, pad, H - 72);
  ctx.textAlign = 'right';
  ctx.fillText(state.brandName.toUpperCase(), W - pad, H - 72);
  ctx.restore();
}

// ==========================================
// CAPTION GENERATOR — Platform Templates
// ==========================================

const CAPTION_TEMPLATES = {
  instagram: {
    viral:      (t, b, h) => `🔥 ${t}\n\n${b}\n\n💬 Drop a "YES" if this resonates!\n👉 Follow ${h} for daily AI & marketing insights.\n\n.\n.\n#AIMarketing #DigitalMarketing #ContentCreator #TechNews #InstagramGrowth #NaviGoTech #GrowthHacking #SocialMediaMarketing #MarketingTips #AIStrategy`,
    editorial:  (t, b, h) => `📰 ${t}\n\n${b}\n\n📌 Save this post — you'll want to come back to it.\n🔔 Follow ${h} for weekly breakdowns.\n\n#AIMarketing #ContentStrategy #TechUpdates #NaviGoTech #MarketingInsights #BusinessGrowth #ContentMarketing #DigitalMarketing #InstaMarketing #SocialMedia`,
    b2b:        (t, b, h) => `💼 ${t}\n\n${b}\n\nThe brands that adapt early will dominate the next decade.\n\n📩 DM us "GROW" for a free strategy session → ${h}\n\n#B2BMarketing #DigitalStrategy #BusinessGrowth #AIMarketing #NaviGoTech #LeadGeneration #MarketingROI #EnterpriseTech #GrowthStrategy #ContentMarketing`,
    empathetic: (t, b, h) => `💡 ${t}\n\n${b}\n\nIf this helped you, share it with someone who needs it.\n❤️ Follow ${h} — we post this every day.\n\n#MindfulMarketing #ContentCreator #NaviGoTech #DigitalGrowth #MarketingCommunity #BrandBuilding #SocialMediaTips #SmallBusiness #CreativeMarketing #AIMarketing`
  },
  twitter: {
    viral:      (t, b, h) => `🔥 ${t}\n\n${b.length > 200 ? b.substring(0, 197) + '...' : b}\n\nFollow ${h} for more 👇\n\n#AI #TechNews`,
    editorial:  (t, b, h) => `📰 ${t}\n\n${b.length > 200 ? b.substring(0, 197) + '...' : b}\n\n→ ${h}\n\n#AINews #TechUpdates`,
    b2b:        (t, b, h) => `💼 ${t}\n\n${b.length > 190 ? b.substring(0, 187) + '...' : b}\n\nMore at ${h}\n\n#BusinessStrategy #AI`,
    empathetic: (t, b, h) => `💡 ${t}\n\n${b.length > 200 ? b.substring(0, 197) + '...' : b}\n\n${h}\n\n#Growth #Marketing`
  },
  linkedin: {
    viral:      (t, b, h) => `${t}\n\nHere's why this matters right now:\n\n${b}\n\nThe businesses that act on this today will lead tomorrow.\n\nWhat's your take? Drop a comment 👇\n\nFollow NaviGo Tech Solutions for weekly AI & marketing insights.\n\n#Innovation #DigitalMarketing #AIStrategy #BusinessGrowth #MarketingLeadership`,
    editorial:  (t, b, h) => `${t}\n\n${b}\n\nThis is a signal worth paying attention to. The companies that move fast on information like this gain a measurable edge.\n\n♻️ Repost if this adds value to your network.\n\n#DigitalTransformation #TechTrends #BusinessIntelligence #MarketingStrategy #Leadership`,
    b2b:        (t, b, h) => `${t}\n\nAfter working with 50+ businesses, here's what we consistently see:\n\n${b}\n\nThe ROI difference is real and measurable.\n\n📩 Interested? Drop a comment or send a DM.\n\n#B2BMarketing #BusinessStrategy #ROI #GrowthStrategy #MarketingLeadership`,
    empathetic: (t, b, h) => `${t}\n\nThis is something many business owners miss:\n\n${b}\n\nIf this was useful, share it with someone in your network who needs to hear it.\n\n#EntrepreneurMindset #BusinessGrowth #Leadership #MarketingStrategy #Innovation`
  },
  facebook: {
    viral:      (t, b, h) => `🔥 ${t}\n\n${b}\n\n👇 What do you think? Share your thoughts in the comments!\n\nFollow our page for daily AI, marketing & digital growth updates.\n\n#AIMarketing #TechNews #NaviGoTech`,
    editorial:  (t, b, h) => `📰 ${t}\n\n${b}\n\n💡 Stay informed. Share this with someone who should know.\n\nLike our page → NaviGo Tech Solutions\n\n#DigitalMarketing #TechUpdates #AINews`,
    b2b:        (t, b, h) => `💼 ${t}\n\n${b}\n\nReady to take your business to the next level? Let's talk.\n\n📩 Message us directly.\n\n#BusinessGrowth #MarketingStrategy #NaviGoTech`,
    empathetic: (t, b, h) => `💡 ${t}\n\n${b}\n\n❤️ Share this if it helped someone today. Follow our page for more.\n\n#ContentMarketing #GrowthMindset #NaviGoTech`
  },
  youtube: {
    viral:      (t, b, h) => `${t}\n\nIn this video we break down everything you need to know.\n\n${b}\n\n📌 TIMESTAMPS:\n00:00 – Introduction\n01:30 – Key Insights\n03:45 – Real-World Impact\n06:00 – What You Should Do Next\n\n🔔 Subscribe for weekly AI & digital marketing breakdowns.\n📲 Follow on Instagram: ${h}\n🌐 NaviGo Tech Solutions\n\n#AIMarketing #DigitalMarketing #TechNews #ContentStrategy #NaviGoTech #BusinessGrowth #MarketingTips #AIStrategy`,
    editorial:  (t, b, h) => `${t} — Full Breakdown\n\n${b}\n\n📌 TIMESTAMPS:\n00:00 – Intro\n01:00 – Background & Context\n03:00 – Analysis\n05:30 – Key Takeaways\n\nLike & Subscribe if this added value!\n📲 ${h}\n\n#TechNews #AIBreakdown #MarketingInsights #NaviGoTech #DigitalMarketing #ContentCreator`,
    b2b:        (t, b, h) => `${t} — What Business Owners Need to Know\n\n${b}\n\n📌 KEY POINTS:\n00:00 – Overview\n02:00 – Business Impact\n04:30 – How to Adapt\n06:00 – Action Steps\n\n📩 DM us on Instagram: ${h}\n🌐 NaviGo Tech Solutions\n\n#B2BMarketing #BusinessGrowth #MarketingROI #NaviGoTech #DigitalStrategy`,
    empathetic: (t, b, h) => `${t}\n\n${b}\n\nI hope this reaches someone who needed to hear it today.\n\n🔔 Subscribe — new videos every week.\n📲 Instagram: ${h}\n\n#GrowthMindset #MarketingCommunity #NaviGoTech #ContentCreator #DigitalMarketing`
  }
};

function generateCaption(platform, tone, headline, body, handle) {
  const topic = headline.replace(/\*\*/g, '').trim();
  const bodyText = body.trim() ||
    `${topic} is reshaping how businesses grow, create, and compete in the digital era. Staying ahead of this curve is a real competitive advantage — and it starts with awareness.`;
  const tpl = (CAPTION_TEMPLATES[platform] || CAPTION_TEMPLATES.instagram);
  const fn  = tpl[tone] || tpl.viral;
  return fn(topic, bodyText, handle || state.handle);
}

// ==========================================
// SINGLE POST — EVENT BINDINGS
// ==========================================

function bindSinglePostEvents() {
  // ── Mode switcher ──
  ['mode_carousel', 'mode_single'].forEach(id => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.addEventListener('click', () => {
      document.getElementById('mode_carousel').classList.remove('active');
      document.getElementById('mode_single').classList.remove('active');
      btn.classList.add('active');
      const isSingle = id === 'mode_single';
      document.getElementById('carousel_section').style.display = isSingle ? 'none' : '';
      document.getElementById('single_post_section').style.display = isSingle ? '' : 'none';
      if (isSingle) initSinglePost();
    });
  });

  // ── Size picker ──
  document.querySelectorAll('.sp-size-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.sp-size-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      setSinglePostSize(btn.dataset.size);
      renderSinglePost();
    });
  });

  // ── Layout tabs ──
  document.querySelectorAll('#sp_layout_tabs .source-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#sp_layout_tabs .source-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      SP_STATE.layout = tab.dataset.layout;
      renderSinglePost();
    });
  });

  // ── Brand workspace ──
  const spWs = document.getElementById('sp_brand_workspace');
  if (spWs) {
    spWs.addEventListener('change', e => {
      const p = brandProfiles[e.target.value];
      if (!p) return;
      state.brandName = p.brandName;
      state.handle    = p.handle;
      state.channelDesc = p.channelDesc;
      state.ctaText   = p.ctaText;
      state.theme     = p.theme;
      renderSinglePost();
    });
  }

  // ── Headline → active layer text ──
  const hlEl = document.getElementById('sp_headline');
  if (hlEl) {
    hlEl.addEventListener('input', e => {
      const l = getActiveLayer(); if (l) { l.text = e.target.value; renderSinglePost(); renderLayersList(); }
    });
  }

  // ── Body → active layer subtext ──
  const bodyEl = document.getElementById('sp_body');
  if (bodyEl) {
    bodyEl.addEventListener('input', e => {
      const l = getActiveLayer(); if (l) { l.subtext = e.target.value; renderSinglePost(); }
    });
  }

  // ── Image URL ──
  const imgUrl = document.getElementById('sp_image_url');
  if (imgUrl) {
    imgUrl.addEventListener('input', e => {
      const url = e.target.value.trim();
      if (!url) { SP_STATE.imageObj = null; renderSinglePost(); return; }
      const img = new Image(); img.crossOrigin = 'anonymous';
      img.onload  = () => { SP_STATE.imageObj = img; renderSinglePost(); };
      img.onerror = () => { SP_STATE.imageObj = null; renderSinglePost(); };
      img.src = url;
    });
  }

  // ── File upload ──
  const fileInput = document.getElementById('sp_file_input');
  const fileLbl   = document.getElementById('sp_file_label');
  if (fileInput) {
    fileInput.addEventListener('change', e => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = ev => {
        const img = new Image();
        img.onload = () => { SP_STATE.imageObj = img; renderSinglePost(); };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
      if (fileLbl) fileLbl.innerHTML = `<i class="fa-solid fa-circle-check" style="color:#00cc88;"></i>&nbsp;${file.name.substring(0, 22)}`;
    });
  }

  // ── Image mode tabs (Background / Card) ──
  document.querySelectorAll('#sp_image_mode_tabs .source-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#sp_image_mode_tabs .source-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      SP_STATE.imageMode = tab.dataset.imgmode;
      renderSinglePost();
    });
  });

  // ── Text align picker → active layer ──
  document.querySelectorAll('#sp_align_picker .sp-align-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const l = getActiveLayer(); if (!l) return;
      document.querySelectorAll('#sp_align_picker .sp-align-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      l.align = btn.dataset.align;
      renderSinglePost();
    });
  });

  // ── Font family → active layer ──
  const fontFamilyEl = document.getElementById('sp_font_family');
  if (fontFamilyEl) fontFamilyEl.addEventListener('change', e => { const l = getActiveLayer(); if (l) { l.fontFamily = e.target.value; renderSinglePost(); } });

  // ── Font size slider → active layer ──
  const fontSizeEl  = document.getElementById('sp_font_size');
  const fontSizeVal = document.getElementById('sp_font_size_val');
  if (fontSizeEl) {
    fontSizeEl.addEventListener('input', e => {
      const l = getActiveLayer(); if (!l) return;
      l.fontSize = parseInt(e.target.value, 10);
      if (fontSizeVal) fontSizeVal.textContent = l.fontSize + 'px';
      renderSinglePost();
    });
  }

  // ── Bold / Italic → active layer ──
  const boldBtn   = document.getElementById('sp_btn_bold');
  const italicBtn = document.getElementById('sp_btn_italic');
  if (boldBtn) boldBtn.addEventListener('click', () => {
    const l = getActiveLayer(); if (!l) return;
    l.bold = !l.bold; boldBtn.classList.toggle('active', l.bold); renderSinglePost();
  });
  if (italicBtn) italicBtn.addEventListener('click', () => {
    const l = getActiveLayer(); if (!l) return;
    l.italic = !l.italic; italicBtn.classList.toggle('active', l.italic); renderSinglePost();
  });

  // ── Text Color → active layer ──
  const textColorEl = document.getElementById('sp_text_color');
  if (textColorEl) textColorEl.addEventListener('input', e => { const l = getActiveLayer(); if (l) { l.color = e.target.value; renderSinglePost(); } });

  // ── Opacity → active layer ──
  const opacityEl  = document.getElementById('sp_opacity');
  const opacityVal = document.getElementById('sp_opacity_val');
  if (opacityEl) {
    opacityEl.addEventListener('input', e => {
      const l = getActiveLayer(); if (!l) return;
      l.opacity = parseInt(e.target.value, 10) / 100;
      if (opacityVal) opacityVal.textContent = e.target.value + '%';
      renderSinglePost();
    });
  }

  // ── Letter Spacing → active layer ──
  const lsEl  = document.getElementById('sp_letter_spacing');
  const lsVal = document.getElementById('sp_ls_val');
  if (lsEl) {
    lsEl.addEventListener('input', e => {
      const l = getActiveLayer(); if (!l) return;
      l.letterSpacing = parseInt(e.target.value, 10);
      if (lsVal) lsVal.textContent = l.letterSpacing + 'px';
      renderSinglePost();
    });
  }

  // ── Text Background Box → active layer ──
  const textBgEnableEl   = document.getElementById('sp_textbg_enable');
  const textBgControls   = document.getElementById('sp_textbg_controls');
  const textBgColorEl    = document.getElementById('sp_textbg_color');
  const textBgOpacityEl  = document.getElementById('sp_textbg_opacity');
  const textBgOpacityVal = document.getElementById('sp_textbg_opacity_val');
  if (textBgEnableEl) textBgEnableEl.addEventListener('change', e => {
    const l = getActiveLayer(); if (!l) return;
    l.textBgEnabled = e.target.checked;
    if (textBgControls) textBgControls.classList.toggle('visible', l.textBgEnabled);
    renderSinglePost();
  });
  if (textBgColorEl) textBgColorEl.addEventListener('input', e => { const l = getActiveLayer(); if (l) { l.textBgColor = e.target.value; renderSinglePost(); } });
  if (textBgOpacityEl) textBgOpacityEl.addEventListener('input', e => {
    const l = getActiveLayer(); if (!l) return;
    l.textBgOpacity = parseInt(e.target.value, 10) / 100;
    if (textBgOpacityVal) textBgOpacityVal.textContent = e.target.value + '%';
    renderSinglePost();
  });

  // ── Stroke → active layer ──
  const strokeEnableEl = document.getElementById('sp_stroke_enable');
  const strokeControls = document.getElementById('sp_stroke_controls');
  const strokeColorEl  = document.getElementById('sp_stroke_color');
  const strokeWidthEl  = document.getElementById('sp_stroke_width');
  const strokeWidthVal = document.getElementById('sp_stroke_width_val');
  if (strokeEnableEl) strokeEnableEl.addEventListener('change', e => {
    const l = getActiveLayer(); if (!l) return;
    l.strokeEnabled = e.target.checked;
    if (strokeControls) strokeControls.classList.toggle('visible', l.strokeEnabled);
    renderSinglePost();
  });
  if (strokeColorEl) strokeColorEl.addEventListener('input', e => { const l = getActiveLayer(); if (l) { l.strokeColor = e.target.value; renderSinglePost(); } });
  if (strokeWidthEl) strokeWidthEl.addEventListener('input', e => {
    const l = getActiveLayer(); if (!l) return;
    l.strokeWidth = parseInt(e.target.value, 10);
    if (strokeWidthVal) strokeWidthVal.textContent = l.strokeWidth + 'px';
    renderSinglePost();
  });

  // ── Add Text Layer button ──
  const addLayerBtn = document.getElementById('sp_btn_add_layer');
  if (addLayerBtn) {
    addLayerBtn.addEventListener('click', () => {
      const newLayer = createLayer({ text: 'New Text', x: 80, y: 900, align: 'center' });
      SP_STATE.layers.push(newLayer);
      setActiveLayer(newLayer.id);
      renderSinglePost();
      showToast('New text layer added', '#00cc88');
    });
  }

  // ── Platform tabs ──
  document.querySelectorAll('#sp_platform_tabs .source-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#sp_platform_tabs .source-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      SP_STATE.activePlatform = tab.dataset.platform;
    });
  });

  // ── Caption tone ──
  const toneEl = document.getElementById('sp_caption_tone');
  if (toneEl) toneEl.addEventListener('change', e => { SP_STATE.captionTone = e.target.value; });

  // ── Generate caption ──
  const genBtn = document.getElementById('sp_btn_generate_caption');
  if (genBtn) {
    genBtn.addEventListener('click', () => {
      const activeL = getActiveLayer();
      const hl = activeL?.text || document.getElementById('sp_headline')?.value || '';
      const bd = activeL?.subtext || document.getElementById('sp_body')?.value || '';
      const caption = generateCaption(SP_STATE.activePlatform, SP_STATE.captionTone, hl, bd, state.handle);
      const out = document.getElementById('sp_caption_output');
      if (out) {
        out.value = caption;
        document.getElementById('sp_char_count').textContent = `${caption.length} characters`;
      }
      const platform = SP_STATE.activePlatform;
      showToast(`Caption ready for ${platform.charAt(0).toUpperCase() + platform.slice(1)}!`, '#00cc88');
    });
  }

  // ── Update char count on manual edit ──
  const outEl = document.getElementById('sp_caption_output');
  if (outEl) {
    outEl.addEventListener('input', e => {
      document.getElementById('sp_char_count').textContent = `${e.target.value.length} characters`;
    });
  }

  // ── Copy caption ──
  const copyBtn = document.getElementById('sp_btn_copy_caption');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const out = document.getElementById('sp_caption_output');
      if (!out || !out.value.trim()) { showToast('Nothing to copy yet', '#ff4757'); return; }
      navigator.clipboard.writeText(out.value).then(() => showToast('Caption copied!', '#00cc88'));
    });
  }

  // ── Download post ──
  const downloadSinglePost = () => {
      const canvas = document.getElementById('sp_canvas');
      if (!canvas) return;
      renderSinglePost({ showEditorControls: false });
      const link = document.createElement('a');
      link.download = `${state.brandName.toLowerCase().replace(/\s+/g, '_')}_post_${SP_STATE.size}.png`;
      link.href = canvas.toDataURL('image/png', 1.0);
      link.click();
      renderSinglePost();
      showToast('Post downloaded!', '#00cc88');
  };

  ['sp_btn_download', 'sp_btn_download_preview'].forEach(id => {
    const dlBtn = document.getElementById(id);
    if (dlBtn) dlBtn.addEventListener('click', downloadSinglePost);
  });

  // ── Zoom single post ──
  const spZoom = document.getElementById('sp_zoom_btn');
  if (spZoom) {
    spZoom.addEventListener('click', () => {
      const src  = document.getElementById('sp_canvas');
      const dest = document.getElementById('zoom_canvas');
      const cap  = document.getElementById('zoom_modal_caption');
      const mc   = document.querySelector('.zoom-modal-content');
      const modal = document.getElementById('zoom_modal');
      if (!src || !dest || !modal) return;
      const s = SP_SIZES[SP_STATE.size];
      dest.width  = s.w;
      dest.height = s.h;
      if (mc) mc.style.aspectRatio = s.ar;
      if (cap) cap.textContent = `Single Post — ${s.label}`;
      const ctx = dest.getContext('2d');
      ctx.clearRect(0, 0, dest.width, dest.height);
      ctx.drawImage(src, 0, 0);
      modal.classList.add('active');
      modal.setAttribute('aria-hidden', 'false');
    });
  }
}

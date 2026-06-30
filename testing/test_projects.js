const puppeteer = require('puppeteer-core');
const os = require('os');
const path = require('path');
const fs = require('fs');

(async () => {
  // Fresh temp profile so there's zero browser cache
  const tmpProfile = path.join(os.tmpdir(), 'navigo_test_' + Date.now());

  const browser = await puppeteer.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: 'new',
    userDataDir: tmpProfile,
    args: ['--no-sandbox', '--disable-application-cache', '--aggressive-cache-discard',
           '--disable-cache', '--disable-offline-load-stale-cache', '--disk-cache-size=0']
  });
  const page = await browser.newPage();
  await page.setCacheEnabled(false);
  await page.setViewport({ width: 1440, height: 1200 });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message.substring(0, 80)));
  page.on('requestfailed', request => {
    console.log('Request failed:', request.url(), request.failure().errorText);
  });
  page.on('response', response => {
    if (response.status() >= 400) {
      console.log('Response error status:', response.status(), response.url());
    }
  });

  await page.goto('http://localhost:8080/', { waitUntil: 'networkidle2', timeout: 25000 });
  await new Promise(r => setTimeout(r, 3000));

  // Verify correct JS version is loaded
  const versionCheck = await page.evaluate(() => ({
    stateDefined: typeof state !== 'undefined',
    saveProjectFn: typeof saveProject,
    renderFn: typeof renderProjectsList,
    formExists: !!document.getElementById('save_project_form')
  }));
  console.log('Version check:', JSON.stringify(versionCheck));
  if (!versionCheck.stateDefined) { console.log('❌ Wrong JS version loaded — abort. Page errors:', errors); await browser.close(); return; }

  // 1. Save Project button
  const btnRect = await page.evaluate(() => {
    const b = document.getElementById('btn_save_project_open');
    if (!b) return null;
    const r = b.getBoundingClientRect();
    return { top: Math.round(r.top), text: b.textContent.trim() };
  });
  console.log('1. Button:', btnRect ? '✅ ' + btnRect.text + ' at y=' + btnRect.top : '❌ missing');

  // 2. Toggle form open
  await page.evaluate(() => document.getElementById('btn_save_project_open').click());
  await new Promise(r => setTimeout(r, 300));
  const formOpen = await page.evaluate(() => document.getElementById('save_project_form').style.display);
  console.log('2. Form opens:', formOpen === 'flex' ? '✅' : '❌ display=' + formOpen);

  // 3. Pre-fill from headline
  const prefill = await page.evaluate(() => document.getElementById('save_project_name').value);
  console.log('3. Pre-filled:', prefill ? '"' + prefill.substring(0,40) + '" ✅' : '(empty)');

  // 4. Set name + notes and save
  await page.evaluate(() => {
    document.getElementById('save_project_name').value = 'GPT-5 AI Launch Campaign';
    document.getElementById('save_project_notes').value = 'Cover story May 29 — 5 slides news theme';
    document.getElementById('btn_save_project_confirm').click();
  });
  await new Promise(r => setTimeout(r, 500));
  const formClosed = await page.evaluate(() => document.getElementById('save_project_form').style.display);
  console.log('4. Form closes after save:', formClosed === 'none' ? '✅' : '❌');

  // 5. Check project list + localStorage
  const listCheck = await page.evaluate(() => {
    const items = document.querySelectorAll('.proj-item');
    const stored = JSON.parse(localStorage.getItem('navigo_projects_v1') || '[]');
    return {
      listCount: items.length,
      firstName: items[0]?.querySelector('.item-title')?.textContent?.trim(),
      notes: items[0]?.querySelector('.proj-notes')?.textContent?.trim(),
      badge: document.getElementById('project_count_badge')?.textContent?.trim(),
      storageCount: stored.length,
      storedName: stored[0]?.name,
      storedSlides: stored[0]?.slideCount,
      storedTheme: stored[0]?.theme,
      hasPayload: !!stored[0]?.payload?.slides?.length
    };
  });
  console.log('5. List item:', listCheck.firstName ? '"' + listCheck.firstName + '" ✅' : '❌ missing');
  console.log('6. Notes:', listCheck.notes || '(none)');
  console.log('7. Badge:', listCheck.badge || '(empty)');
  console.log('8. Storage:', JSON.stringify({ count: listCheck.storageCount, name: listCheck.storedName, slides: listCheck.storedSlides, theme: listCheck.storedTheme, hasPayload: listCheck.hasPayload }), listCheck.hasPayload ? '✅' : '❌');

  // 9. Save 2nd project
  await page.evaluate(() => {
    document.getElementById('btn_save_project_open').click();
    setTimeout(() => {
      document.getElementById('save_project_name').value = 'Meta Privacy Feature';
      document.getElementById('btn_save_project_confirm').click();
    }, 150);
  });
  await new Promise(r => setTimeout(r, 700));
  const count2 = await page.evaluate(() => ({
    storage: JSON.parse(localStorage.getItem('navigo_projects_v1') || '[]').length,
    list: document.querySelectorAll('.proj-item').length
  }));
  console.log('9. 2nd save — storage:', count2.storage, '| list:', count2.list, count2.storage === 2 && count2.list === 2 ? '✅' : '❌');

  // 10. Load first project
  await page.evaluate(() => {
    window.confirm = () => true;
    document.querySelector('.proj-load-btn')?.click();
  });
  await new Promise(r => setTimeout(r, 1200));
  const afterLoad = await page.evaluate(() => ({ slides: state.slides.length, theme: state.theme }));
  console.log('10. Load project — slides:', afterLoad.slides, '| theme:', afterLoad.theme, afterLoad.slides > 0 ? '✅' : '❌');

  // 11. Delete project
  await page.evaluate(() => {
    window.confirm = () => true;
    document.querySelectorAll('.proj-del-btn')[1]?.click();
  });
  await new Promise(r => setTimeout(r, 400));
  const afterDel = await page.evaluate(() => ({
    storage: JSON.parse(localStorage.getItem('navigo_projects_v1') || '[]').length,
    list: document.querySelectorAll('.proj-item').length
  }));
  console.log('11. Delete — storage:', afterDel.storage, '| list:', afterDel.list, afterDel.storage === 1 ? '✅' : '❌');

  await page.screenshot({ path: 'test_projects.png' });
  console.log('\nJS ERRORS:', errors.length ? errors.join(' | ') : 'none ✅');

  await browser.close();
  // Cleanup temp profile
  try { fs.rmSync(tmpProfile, { recursive: true, force: true }); } catch {}
})().catch(e => console.error('FATAL:', e.message));

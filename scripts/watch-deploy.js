const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const root = path.resolve(__dirname, '..');
const filesToWatch = ['index.html', 'styles.css', 'app.js'];
const dirsToWatch = ['img'];

let debounceTimer = null;

function triggerDeploy(filePath) {
  if (debounceTimer) clearTimeout(debounceTimer);
  
  debounceTimer = setTimeout(() => {
    console.log(`\n⚡  Change detected in: ${filePath}`);
    console.log('📡  Triggering automatic deployment...');
    
    exec('npm run deploy', { cwd: root }, (err, stdout, stderr) => {
      if (err) {
        console.error('❌  Automatic deploy failed:', err.message);
        return;
      }
      console.log(stdout);
      console.log('✅  Automatic deploy finished successfully!');
    });
  }, 500); // 500ms debounce
}

console.log('👀  Starting NaviGo Autodeploy File Watcher...');

// Watch files
filesToWatch.forEach(file => {
  const p = path.join(root, file);
  if (fs.existsSync(p)) {
    fs.watch(p, (eventType) => {
      if (eventType === 'change') {
        triggerDeploy(file);
      }
    });
    console.log(`   - Watching file: ${file}`);
  }
});

// Watch directory recursively
dirsToWatch.forEach(dir => {
  const p = path.join(root, dir);
  if (fs.existsSync(p)) {
    fs.watch(p, { recursive: true }, (eventType, filename) => {
      triggerDeploy(path.join(dir, filename || ''));
    });
    console.log(`   - Watching directory: ${dir}`);
  }
});

console.log('\n🚀  File watcher is active! Make any change to auto-deploy live to Hostinger.');

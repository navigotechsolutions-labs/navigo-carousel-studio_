const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const required = ['index.html', 'styles.css', 'app.js', 'img'];
const optional = ['favicon.svg', 'favicon.ico'];

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

for (const file of required) {
  const source = path.join(root, file);
  const target = path.join(dist, file);
  if (!fs.existsSync(source)) throw new Error(`Missing required deploy asset: ${file}`);
  fs.cpSync(source, target, { recursive: true });
}

for (const file of optional) {
  const source = path.join(root, file);
  const target = path.join(dist, file);
  if (fs.existsSync(source)) {
    fs.cpSync(source, target, { recursive: true });
    console.log(`  + included optional: ${file}`);
  } else {
    console.log(`  - skipped missing optional: ${file}`);
  }
}

console.log(`Static deploy bundle created at ${dist}`);

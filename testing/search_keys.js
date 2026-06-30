const fs = require('fs');
const content = fs.readFileSync('app.js', 'utf8');
const lines = content.split('\n');
lines.forEach((line, i) => {
  if (line.includes('UNSPLASH_ACCESS_KEY') || line.includes('DEEPSEEK_API_KEY')) {
    console.log(`${i+1}: ${line.trim()}`);
  }
});

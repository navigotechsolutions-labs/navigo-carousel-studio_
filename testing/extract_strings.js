const fs = require('fs');

const content = fs.readFileSync('app.js', 'utf8');

// Quick regex to extract string literals (single quotes, double quotes, and template literals)
const stringRegex = /(["'])(.*?)\1|(`)([\s\S]*?)\3/g;
let match;
const strings = [];

while ((match = stringRegex.exec(content)) !== null) {
  const str = match[2] || match[4];
  if (str && str.trim().length > 3) {
    strings.push(str.trim());
  }
}

// Filter down to strings containing common English words to check spelling
console.log(`Extracted ${strings.length} string literals. Printing first 50 that contain spaces:`);
let count = 0;
strings.forEach((str) => {
  if (str.includes(' ') && count < 100) {
    console.log(`- ${str.replace(/\n/g, ' ')}`);
    count++;
  }
});

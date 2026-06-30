const fs = require('fs');

const files = ['index.html', 'app.js', 'styles.css'];
const commonTypos = {
  'tets': 'tests',
  'recieve': 'receive',
  'seperator': 'separator',
  'accross': 'across',
  'untill': 'until',
  'exsits': 'exists',
  'succesfully': 'successfully',
  'responsiveness': 'responsiveness',
  'imnprove': 'improve',
  'ouput': 'output'
};

files.forEach((file) => {
  if (!fs.existsSync(file)) return;
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split('\n');
  
  lines.forEach((line, i) => {
    Object.keys(commonTypos).forEach((typo) => {
      // Use regex to match the typo as a whole word or substring
      const regex = new RegExp(`\\b${typo}\\b`, 'gi');
      if (regex.test(line)) {
        console.log(`⚠️ Typo found in [${file}] line ${i + 1}:`);
        console.log(`   └─ Line: "${line.trim()}"`);
        console.log(`   └─ Match: "${typo}" should be "${commonTypos[typo]}"\n`);
      }
    });
  });
});
console.log("Typo search completed.");

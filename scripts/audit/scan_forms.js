const fs = require('fs');
const path = require('path');

function findFiles(dir, filter) {
  let results = [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    if (file === 'node_modules' || file === '.next' || file === '.git') continue;
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      results = results.concat(findFiles(fullPath, filter));
    } else if (filter(fullPath)) {
      results.push(fullPath);
    }
  }
  return results;
}

const projectRoot = path.resolve(__dirname, '..', '..');
const srcFiles = findFiles(path.join(projectRoot, 'src'), f => f.endsWith('.jsx') || f.endsWith('.js'));
const formFiles = [];

for (const file of srcFiles) {
  const content = fs.readFileSync(file, 'utf8');
  if (/<form\b|onSubmit\s*=|useForm\b|handleSubmit\b|FormData\b|<input\b|<textarea\b/i.test(content)) {
    // Check if it has actual interactive forms/inputs (not just purely static displays)
    const rel = path.relative(projectRoot, file);
    formFiles.push(rel);
  }
}

console.log('TOTAL FORM/INPUT FILES FOUND:', formFiles.length);
console.log(JSON.stringify(formFiles, null, 2));

const fs = require('fs');
const path = require('path');

function searchDir(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== 'node_modules' && entry.name !== '.git' && entry.name !== 'build' && entry.name !== '.gradle') {
        searchDir(fullPath);
      }
    } else if (entry.isFile()) {
      if (entry.name.endsWith('.gradle') || entry.name.endsWith('.json') || entry.name.endsWith('.xml') || entry.name.endsWith('.properties')) {
        const text = fs.readFileSync(fullPath, 'utf8');
        if (text.includes('1.0.2') || text.includes('107')) {
          console.log(`Found in: ${fullPath}`);
        }
      }
    }
  }
}

searchDir('android');
searchDir('.');

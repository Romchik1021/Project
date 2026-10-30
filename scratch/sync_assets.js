const fs = require('fs');
const path = require('path');

const indexHtmlPath = path.resolve(__dirname, '..', 'index.html');
const androidPath = path.resolve(__dirname, '..', 'android/app/src/main/assets/index.html');
const tsPath = path.resolve(__dirname, '..', 'src/assets/htmlContent.ts');

const content = fs.readFileSync(indexHtmlPath, 'utf8');

// 1. Write android asset
fs.writeFileSync(androidPath, content, 'utf8');
console.log('✓ Successfully synced to android/app/src/main/assets/index.html (bytes:', Buffer.byteLength(content, 'utf8'), ')');

// 1b. Sync vendor directory to android assets
const rootVendorDir = path.resolve(__dirname, '..', 'vendor');
const androidVendorDir = path.resolve(__dirname, '..', 'android/app/src/main/assets/vendor');
if (fs.existsSync(rootVendorDir)) {
  fs.cpSync(rootVendorDir, androidVendorDir, { recursive: true });
  console.log('✓ Successfully synced vendor assets to android/app/src/main/assets/vendor');
}

// 2. Write src/assets/htmlContent.ts with retry
const tsContent = `export const htmlContent = ${JSON.stringify(content)};\n`;

function writeWithRetry(targetPath, data, attempts = 5) {
  for (let i = 0; i < attempts; i++) {
    try {
      fs.writeFileSync(targetPath, data, 'utf8');
      console.log('✓ Successfully synced to src/assets/htmlContent.ts (bytes:', Buffer.byteLength(data, 'utf8'), ')');
      return;
    } catch (e) {
      if (i === attempts - 1) throw e;
      const wait = 300 * (i + 1);
      const start = Date.now();
      while (Date.now() - start < wait) {}
    }
  }
}

writeWithRetry(tsPath, tsContent);

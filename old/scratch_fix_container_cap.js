const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, '..', 'index.html');
let content = fs.readFileSync(indexPath, 'utf8');

// Update the scaling logic in generateContainerAuctionBatch to use Math.floor and adjust down if needed
const oldScaleLogic = `      const totalBatchSum = batch.reduce((sum, c) => sum + (c.marketValue || c.currentValue || 0), 0);
      if (totalBatchSum > maxAllowedPool) {
        const scaleFactor = maxAllowedPool / totalBatchSum;
        batch.forEach(c => {
          c.currentValue = Math.round((c.currentValue * scaleFactor) / 1000) * 1000;
          c.marketValue = Math.min(4500000, c.currentValue);
          c.govPrice = c.marketValue;
          c.askingPrice = c.marketValue;
          c.agreedPrice = c.marketValue;
          if (c.customSellingPrice) {
            c.customSellingPrice = Math.round((c.customSellingPrice * scaleFactor) / 1000) * 1000;
          }
        });
      }`;

const newScaleLogic = `      const totalBatchSum = batch.reduce((sum, c) => sum + (c.marketValue || c.currentValue || 0), 0);
      if (totalBatchSum > maxAllowedPool) {
        const scaleFactor = (maxAllowedPool * 0.998) / totalBatchSum;
        batch.forEach(c => {
          c.currentValue = Math.floor((c.currentValue * scaleFactor) / 1000) * 1000;
          c.marketValue = Math.min(4500000, c.currentValue);
          c.govPrice = c.marketValue;
          c.askingPrice = c.marketValue;
          c.agreedPrice = c.marketValue;
          if (c.customSellingPrice) {
            c.customSellingPrice = Math.floor((c.customSellingPrice * scaleFactor) / 1000) * 1000;
          }
        });
      }

      // Гарантированная калибровка: суммарный банк 10 авто строго <= 120% от взносов
      let currentSum = batch.reduce((sum, c) => sum + (c.marketValue || 0), 0);
      if (currentSum > maxAllowedPool) {
        const overage = currentSum - maxAllowedPool;
        batch[0].marketValue = Math.max(10000, batch[0].marketValue - overage);
        batch[0].currentValue = batch[0].marketValue;
        batch[0].govPrice = batch[0].marketValue;
        batch[0].askingPrice = batch[0].marketValue;
        batch[0].agreedPrice = batch[0].marketValue;
      }`;

content = content.replace(oldScaleLogic, newScaleLogic);
fs.writeFileSync(indexPath, content, 'utf8');
console.log('✓ Successfully hardened container batch 120% cap calibration');
